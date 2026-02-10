import pandas as pd
from typing import List
from langchain_core.documents import Document
from backend.app.rag.config import DATA_PATH

def load_laptop_data() -> List[Document]:
    """
    Loads laptop data from the CSV file and converts each row into a Document.
    """
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Data file not found at {DATA_PATH}")

    # Load CSV
    df = pd.read_csv(DATA_PATH)
    
    # Create a list of Document objects
    documents = []
    for _, row in df.iterrows():
        # Context Assembly for each row
        # Using .get for robustness, though assuming columns exist based on previous checks
        content = (
            f"Model: {row.get('model_name', 'Unknown')}\n"
            f"Brand: {row.get('brand', 'Unknown')}\n"
            f"Processor: {row.get('processor_name', 'Unknown')} ({row.get('no_of_cores', '?')} Cores, {row.get('no_of_threads', '?')} Threads)\n"
            f"RAM: {row.get('ram(GB)', '?')} GB\n"
            f"Storage: {row.get('ssd(GB)', '?')} GB SSD\n"
            f"OS: {row.get('Operating System', 'Unknown')}\n"
            f"Graphics: {row.get('graphics', 'Unknown')}\n"
            f"Display: {row.get('screen_size(inches)', '?')} inches, {row.get('resolution (pixels)', 'Unknown')}\n"
            f"Spec Score: {row.get('spec_score', '?')}\n"
            f"Price: {row.get('price', '?')}\n"
        )
        
        # Add metadata
        metadata = {
            "source": str(DATA_PATH),
            "model_name": str(row.get('model_name', 'Unknown')),
            "brand": str(row.get('brand', 'Unknown')),
            "price": float(row['price']) if pd.notna(row.get('price')) else 0.0
        }
        
        documents.append(Document(page_content=content, metadata=metadata))
    
    return documents
