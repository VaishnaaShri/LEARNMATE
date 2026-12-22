from fastapi import FastAPI

from documents import router as documents_router

app = FastAPI(title="LearnMate API")
app.include_router(documents_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
