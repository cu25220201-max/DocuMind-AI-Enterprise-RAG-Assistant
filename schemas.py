from pydantic import BaseModel, Field

class ChatRequest(BaseModel):
    question: str = Field(min_length=2, max_length=2000)

class SourceItem(BaseModel):
    filename: str
    page: int | None = None
    excerpt: str

class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceItem]

class UploadResponse(BaseModel):
    message: str
    filename: str
    pages_indexed: int
