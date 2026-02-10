from langchain_ollama import OllamaEmbeddings
from backend.app.rag.config import EMBEDDING_MODEL

def get_embeddings() -> OllamaEmbeddings:
    """
    Initializes and returns the Ollama embedding model.
    """
    return OllamaEmbeddings(model=EMBEDDING_MODEL)
