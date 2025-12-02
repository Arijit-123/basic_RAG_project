# app/routes/rag_routes.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os

from rag.embeddings import EmbeddingManager
from rag.vectorstore import VectorStore
from rag.retriever import RAGRetriever
from rag.pipeline import rag_simple

router = APIRouter()

# initialize shared components (one instance)
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")
PDF_DIR = os.getenv("PDF_DIR", "../data/pdf")
VECTOR_DIR = os.getenv("VECTOR_DIR", "../data/vector_store")

embedding_manager = EmbeddingManager(model_name=EMBEDDING_MODEL)
vector_store = VectorStore(persist_directory=VECTOR_DIR)
retriever = RAGRetriever(vector_store, embedding_manager)

class QueryRequest(BaseModel):
    query: str

@router.post("/query")
async def query_rag(payload: QueryRequest):
    try:
        answer = rag_simple(payload.query, retriever, llm=None)  # llm can be supplied later
        return answer
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
