from langchain_chroma import Chroma
from backend.app.rag.config import CHROMA_DB_DIR, COLLECTION_NAME
from backend.app.rag.embeddings import get_embeddings
from backend.app.rag.data_loader import load_laptop_data
from backend.app.rag.chunking import split_documents
import os

def get_vectorstore() -> Chroma:
    """
    Initializes the Chroma vector store. 
    Checks if data exists, and ingests if empty.
    """
    embeddings = get_embeddings()
    
    vectorstore = Chroma(
        collection_name=COLLECTION_NAME,
        embedding_function=embeddings,
        persist_directory=str(CHROMA_DB_DIR)
    )
    
    # Check if we need to ingest data
    # current_count = vectorstore._collection.count() # This is one way, but let's be safe
    # Depending on chroma version, the collection object might be hidden differently or explicit
    
    try:
        count = vectorstore._collection.count()
    except Exception:
        # Fallback if _collection isn't directly accessible in future versions
        count = len(vectorstore.get()['ids'])

    if count == 0:
        print("Vector store is empty. Ingesting data...")
        raw_docs = load_laptop_data()
        chunks = split_documents(raw_docs)
        vectorstore.add_documents(documents=chunks)
        print(f"Ingested {len(chunks)} documents into ChromaDB.")
    else:
        print(f"Vector store loaded with {count} documents.")

    return vectorstore

# Singleton pattern for the vector store
_vectorstore_instance = None

def get_cached_vectorstore():
    global _vectorstore_instance
    if _vectorstore_instance is None:
        _vectorstore_instance = get_vectorstore()
    return _vectorstore_instance
