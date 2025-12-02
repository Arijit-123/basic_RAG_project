# app.py
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from rag.search import RAGSearch

# Initialize FastAPI
app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["POST"],  # Only need POST
    allow_headers=["*"],
)

# Request model
class QueryRequest(BaseModel):
    query: str

# Response model  
class QueryResponse(BaseModel):
    answer: str

# Initialize RAG system once
rag_system = None

@app.on_event("startup")
async def startup():
    """Initialize RAG system once when server starts"""
    global rag_system
    print("🚀 Starting RAG system...")
    rag_system = RAGSearch()
    print("✅ RAG system ready!")

@app.post("/chat")
async def chat(request: QueryRequest) -> QueryResponse:
    """
    SINGLE ENDPOINT for frontend to send queries
    Frontend sends: {"query": "your question here"}
    Returns: {"answer": "RAG-generated answer"}
    """
    if not rag_system:
        raise HTTPException(status_code=503, detail="System starting up, try again in 10 seconds")
    
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")
    
    try:
        # Get answer from RAG
        answer = rag_system.search_and_summarize(request.query)
        return QueryResponse(answer=answer)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@app.get("/")
async def root():
    return {"status": "running", "endpoint": "POST /chat"}



# rembedding code starts here 
# from rag.data_loader import load_all_documents
# from rag.vectorstore import FaissVectorStore
# from rag.search import RAGSearch

# # Example usage
# if __name__ == "__main__":
    
#     docs = load_all_documents("data")
#     store = FaissVectorStore("faiss_store")
#     store.build_from_documents(docs)
#     store.load()
#     #print(store.query("What is attention mechanism?", top_k=3))
#     rag_search = RAGSearch()
#     query = "who is arijit karan"
#     summary = rag_search.search_and_summarize(query, top_k=3)
#     print("Summary:", summary)