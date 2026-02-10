from langchain_ollama import ChatOllama
from backend.app.rag.config import LLM_MODEL

def get_llm():
    """
    Initializes the ChatOllama LLM.
    """
    return ChatOllama(model=LLM_MODEL, temperature=0)
