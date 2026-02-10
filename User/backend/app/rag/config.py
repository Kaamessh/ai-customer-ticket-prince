from pathlib import Path

# Path Configuration
# This file is in backend/app/rag/config.py
CURRENT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = CURRENT_DIR.parent.parent.parent # c:\HackPrince
DATA_PATH = PROJECT_ROOT / "backend" / "app" / "data" / "laptop.csv"
CHROMA_DB_DIR = PROJECT_ROOT / "chroma_db"

# Model Configuration
LLM_MODEL = "llama3.1:8b"
EMBEDDING_MODEL = "nomic-embed-text"
COLLECTION_NAME = "laptop_specs"

# Retrieval Configuration
RETRIEVER_K = 3

# Chunking Configuration
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 200
