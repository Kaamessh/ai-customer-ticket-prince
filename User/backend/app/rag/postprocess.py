from typing import List
from langchain_core.documents import Document

def format_docs(docs: List[Document]) -> str:
    """
    Combines retrieved documents into a single string.
    """
    return "\n\n".join(doc.page_content for doc in docs)

def validate_response(response: str) -> str:
    """
    Cleans and validates the LLM response.
    """
    cleaned_response = response.strip()
    
    # Validation logic relaxed for conversational flow
    # required_fields = ["Issue:", "Category:", "Priority:", "Suggested Fix:", "Ticket Required:"]
    # missing_fields = [field for field in required_fields if field not in cleaned_response]
    
    # if missing_fields:
    #     cleaned_response += f"\n\n(Note: Some format fields were missing: {', '.join(missing_fields)})"
        
    return cleaned_response
