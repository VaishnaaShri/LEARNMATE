import logging
import os
from collections.abc import AsyncIterator
from pathlib import Path, PurePosixPath
from typing import Annotated, Literal
from urllib.parse import quote
from uuid import UUID, uuid4

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from pdf_questions import PdfQuestion, PdfQuestionResult, answer_pdf_question

load_dotenv(Path(__file__).with_name(".env"))

router = APIRouter(prefix="/api/v1/documents", tags=["documents"])
bearer = HTTPBearer(auto_error=False)
logger = logging.getLogger(__name__)

BUCKET = "/storage/v1/object/course-pdfs"
DOCUMENTS = "/rest/v1/study_documents"
DOCUMENT_FIELDS = "id,title,file_name,topic_id,size_bytes,storage_path,uploaded_at"
MAX_PDF_BYTES = 15 * 1024 * 1024
Topic = Literal["ohms-law", "series-circuits", "parallel-circuits"]


async def supabase_client(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> AsyncIterator[httpx.AsyncClient]:
    if credentials is None:
        raise HTTPException(401, "Sign in to access your private materials.")

    url = os.getenv("SUPABASE_URL", "").strip()
    key = os.getenv("SUPABASE_PUBLISHABLE_KEY", "").strip()
    if not url or not key:
        raise HTTPException(503, "Supabase is not configured on the backend.")

    async with httpx.AsyncClient(
        base_url=url.rstrip("/"),
        headers={"apikey": key, "Authorization": f"Bearer {credentials.credentials}"},
        timeout=20,
    ) as client:
        yield client


Supabase = Annotated[httpx.AsyncClient, Depends(supabase_client)]


def require_success(response: httpx.Response) -> None:
    if response.status_code == 401:
        raise HTTPException(401, "Your session has expired. Sign in again.")
    if response.status_code == 403:
        raise HTTPException(403, "You do not have access to that material.")
    if not response.is_success:
        logger.warning("Supabase request failed with status %s", response.status_code)
        raise HTTPException(502, "Private storage could not complete the request. Try again.")


async def request(client: httpx.AsyncClient, method: str, path: str, **options) -> httpx.Response:
    try:
        return await client.request(method, path, **options)
    except httpx.RequestError as error:
        logger.warning("Supabase %s request failed: %s", method, type(error).__name__)
        raise HTTPException(502, "Unable to reach private storage. Try again.") from error


async def student_id(client: httpx.AsyncClient) -> UUID:
    response = await request(client, "GET", "/auth/v1/user")
    require_success(response)
    return UUID(response.json()["id"])


def public_document(row: dict) -> dict:
    return {
        "id": row["id"],
        "title": row["title"],
        "fileName": row["file_name"],
        "kind": "pdf",
        "mimeType": "application/pdf",
        "sizeBytes": row["size_bytes"],
        "topicId": row["topic_id"],
        "uploadedAt": row["uploaded_at"][:10],
        "status": "ready",
        "sourceSummary": {
            "en": "Saved in your private library.",
            "ta": "உங்கள் தனிப்பட்ட நூலகத்தில் சேமிக்கப்பட்டது.",
        },
        "isDemoRecord": False,
    }


def owned_documents(owner: UUID, document_id: UUID | None = None) -> dict[str, str]:
    query = {"owner_id": f"eq.{owner}"}
    if document_id is not None:
        query["id"] = f"eq.{document_id}"
    return query


async def find_document(client: Supabase, owner: UUID, document_id: UUID) -> dict | None:
    query = {"select": DOCUMENT_FIELDS, **owned_documents(owner, document_id)}
    response = await request(client, "GET", DOCUMENTS, params=query)
    require_success(response)
    rows = response.json()
    return rows[0] if rows else None


async def remove_pdf(client: Supabase, storage_path: str) -> None:
    response = await request(client, "DELETE", BUCKET, json={"prefixes": [storage_path]})
    require_success(response)


@router.get("")
async def list_documents(client: Supabase, response: Response) -> list[dict]:
    owner = await student_id(client)
    query = {"select": DOCUMENT_FIELDS, "order": "uploaded_at.desc", **owned_documents(owner)}
    result = await request(client, "GET", DOCUMENTS, params=query)
    require_success(result)
    response.headers["Cache-Control"] = "private, no-store"
    return [public_document(row) for row in result.json()]


@router.post("", status_code=201)
async def upload_document(
    client: Supabase,
    file: Annotated[UploadFile, File()],
    title: Annotated[str, Form(max_length=200)],
    topic_id: Annotated[Topic, Form()],
    kind: Annotated[Literal["pdf"], Form()],
) -> dict:
    owner = await student_id(client)
    try:
        content = await file.read(MAX_PDF_BYTES + 1)
    finally:
        await file.close()
    if len(content) > MAX_PDF_BYTES:
        raise HTTPException(413, "Choose a PDF that is 15 MB or smaller.")
    if file.content_type != "application/pdf" or not content.startswith(b"%PDF-"):
        raise HTTPException(415, "Choose a valid PDF document.")

    filename = PurePosixPath((file.filename or "document.pdf").replace("\\", "/")).name
    title = title.strip()
    if not title or not filename or len(filename) > 255:
        raise HTTPException(422, "Enter a title and choose a PDF with a valid filename.")
    document_id = uuid4()
    storage_path = f"{owner}/{document_id}.pdf"
    stored = await request(
        client, "POST", f"{BUCKET}/{storage_path}", content=content,
        headers={"Content-Type": "application/pdf", "x-upsert": "false"},
    )
    require_success(stored)

    payload = {
        "id": str(document_id), "owner_id": str(owner), "title": title,
        "file_name": filename, "topic_id": topic_id, "size_bytes": len(content),
    }
    try:
        saved = await request(
            client, "POST", DOCUMENTS, params={"select": DOCUMENT_FIELDS},
            json=payload, headers={"Prefer": "return=representation"},
        )
        require_success(saved)
    except HTTPException:
        # A timed-out write may have committed. Keep the object if we cannot verify the row.
        try:
            existing = await find_document(client, owner, document_id)
            if existing is not None:
                return public_document(existing)
            await remove_pdf(client, storage_path)
        except HTTPException:
            logger.warning("Could not verify or clean up an incomplete PDF upload.")
        raise

    return public_document(saved.json()[0])


async def read_private_pdf(document_id: UUID, client: Supabase) -> tuple[dict, bytes]:
    row = await find_document(client, await student_id(client), document_id)
    if row is None:
        raise HTTPException(404, "Material not found.")
    stored = await request(client, "GET", f"{BUCKET}/{row['storage_path']}")
    require_success(stored)
    return row, stored.content


@router.post("/{document_id}/ask", response_model=PdfQuestionResult)
async def ask_document(document_id: UUID, question: PdfQuestion, client: Supabase) -> PdfQuestionResult:
    _, content = await read_private_pdf(document_id, client)
    return await run_in_threadpool(answer_pdf_question, content, question.question)


@router.get("/{document_id}/download")
async def download_document(document_id: UUID, client: Supabase) -> Response:
    row, content = await read_private_pdf(document_id, client)
    return Response(
        content=content,
        media_type="application/pdf",
        headers={
            "Cache-Control": "private, no-store",
            "Content-Disposition": f"attachment; filename*=UTF-8''{quote(row['file_name'], safe='')}",
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.delete("/{document_id}", status_code=204)
async def delete_document(document_id: UUID, client: Supabase) -> Response:
    owner = await student_id(client)
    row = await find_document(client, owner, document_id)
    if row is None:
        return Response(status_code=204)
    await remove_pdf(client, row["storage_path"])
    deleted = await request(client, "DELETE", DOCUMENTS, params=owned_documents(owner, document_id))
    require_success(deleted)
    return Response(status_code=204)
