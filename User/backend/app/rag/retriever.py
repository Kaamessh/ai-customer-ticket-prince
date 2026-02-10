from builtins import Exception
from langchain_chroma import Chroma
from langchain_core.retrievers import BaseRetriever
from backend.app.rag.config import RETRIEVER_K

def get_retriever(vectorstore: Chroma) -> BaseRetriever:
    """
    Creates a retriever from the vector store.
    """
    return vectorstore.as_retriever(
        search_type="similarity",
        search_kwargs={"k": RETRIEVER_K}
    )
