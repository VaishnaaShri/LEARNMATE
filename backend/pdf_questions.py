import math
import logging
import os
import re
import unicodedata
from dataclasses import dataclass
from pathlib import Path
from threading import Lock
from typing import Literal

import pymupdf
from fastapi import HTTPException
from pydantic import BaseModel, Field

MAX_PAGES = 150
MAX_PAGE_CHARACTERS = 64_000
WINDOW_WORDS = 90
WINDOW_STEP = 65
MAX_PASSAGES = 3
MAX_OCR_PAGES = 8
MAX_OCR_PIXELS = 6_000_000
OCR_LANGUAGES = ("eng", "tam")
FALLBACK_TESSDATA = Path(__file__).with_name("tessdata")
PDF_ENGINE_LOCK = Lock()
logger = logging.getLogger(__name__)

WORD_PATTERN = re.compile(r"[\w\u0b80-\u0bff]+")
STOP_WORDS = frozenset(
    "a about an and are as at be by can could did do does explain for from how i in is it me "
    "my of on or please should that the their this to was were what when where which who why "
    "will with would you your pdf document answer என்ன எப்படி ஏன் எது பற்றி இது அந்த ஒரு என்பதை".split()
)


class PdfQuestion(BaseModel):
    question: str = Field(min_length=3, max_length=300)


class PdfPassage(BaseModel):
    page: int
    text: str
    source: Literal["text", "ocr"]


class PdfQuestionResult(BaseModel):
    status: Literal["found", "no_text", "no_match"]
    passages: list[PdfPassage] = Field(default_factory=list)
    ocr_notice: Literal["not_configured", "partial"] | None = None


@dataclass(frozen=True)
class PageText:
    text: str
    source: Literal["text", "ocr"] = "text"


def words(text: str) -> set[str]:
    normalized = unicodedata.normalize("NFKC", text).casefold()
    return {
        word for word in WORD_PATTERN.findall(normalized)
        if len(word) > 1 and word not in STOP_WORDS
    }


def ocr_model_directory() -> tuple[Path, str]:
    model_directory = Path(os.getenv("LEARNMATE_TESSDATA_DIR") or FALLBACK_TESSDATA)
    languages = "+".join(
        language for language in OCR_LANGUAGES
        if (model_directory / f"{language}.traineddata").is_file()
    )
    return model_directory, languages


def read_scanned_page(page: pymupdf.Page, directory: Path, languages: str) -> str:
    bounds = page.rect
    area = bounds.width * bounds.height
    max_dpi = int(72 * math.sqrt(MAX_OCR_PIXELS / max(area, 1)))
    if max_dpi < 72:
        raise ValueError("Scanned page is too large to OCR.")
    text_page = page.get_textpage_ocr(
        language=languages,
        dpi=min(180, max_dpi),
        full=True,
        tessdata=str(directory),
    )
    return page.get_text("text", sort=True, textpage=text_page)


def extract_page_text(pdf: bytes) -> tuple[list[PageText], Literal["not_configured", "partial"] | None]:
    model_directory, languages = ocr_model_directory()
    ocr_attempted = 0
    notice: Literal["not_configured", "partial"] | None = None
    try:
        # PyMuPDF operations must not run concurrently in this process.
        with PDF_ENGINE_LOCK, pymupdf.open(stream=pdf, filetype="pdf") as document:
            if document.needs_pass:
                raise HTTPException(422, "This PDF is password-protected.")
            if document.page_count > MAX_PAGES:
                raise HTTPException(422, f"PDF questions currently support up to {MAX_PAGES} pages.")
            pages = []
            for page in document:
                text = page.get_text("text", sort=True)
                source: Literal["text", "ocr"] = "text"
                if not text.strip() and page.get_image_info():
                    if not languages:
                        notice = "not_configured"
                    elif ocr_attempted >= MAX_OCR_PAGES:
                        notice = "partial"
                    else:
                        ocr_attempted += 1
                        try:
                            text = read_scanned_page(page, model_directory, languages)
                            source = "ocr"
                        except (RuntimeError, ValueError) as error:
                            logger.warning("Skipped one OCR page: %s", type(error).__name__)
                            notice = "partial"
                if len(text) > MAX_PAGE_CHARACTERS:
                    raise HTTPException(422, "A page contains too much text to search.")
                pages.append(PageText(text=text, source=source))
            return pages, notice
    except (RuntimeError, ValueError) as error:
        raise HTTPException(422, "This PDF could not be read.") from error


def answer_pdf_question(pdf: bytes, question: str) -> PdfQuestionResult:
    terms = words(question)
    if not terms:
        return PdfQuestionResult(status="no_match")

    pages, ocr_notice = extract_page_text(pdf)
    if not any(page.text.strip() for page in pages):
        return PdfQuestionResult(status="no_text", ocr_notice=ocr_notice)

    required_matches = math.ceil(len(terms) / 2)
    results: list[tuple[int, PdfPassage]] = []
    for page_number, page in enumerate(pages, start=1):
        page_words = page.text.split()
        for start in range(0, len(page_words), WINDOW_STEP):
            excerpt = " ".join(page_words[start:start + WINDOW_WORDS])
            hits = len(terms.intersection(words(excerpt)))
            if hits >= required_matches:
                results.append((hits, PdfPassage(page=page_number, text=excerpt, source=page.source)))
            if start + WINDOW_WORDS >= len(page_words):
                break

    results.sort(key=lambda match: -match[0])
    top_passages = []
    seen_pages = set()
    for _, passage in results:
        if passage.page in seen_pages:
            continue
        top_passages.append(passage)
        seen_pages.add(passage.page)
        if len(top_passages) == MAX_PASSAGES:
            break

    return PdfQuestionResult(
        status="found" if top_passages else "no_match",
        passages=top_passages,
        ocr_notice=ocr_notice,
    )
