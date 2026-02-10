import asyncio
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain_core.messages import HumanMessage, AIMessage 

from backend.app.rag.vector_store import get_cached_vectorstore
from backend.app.rag.retriever import get_retriever
from backend.app.rag.prompt import get_rag_prompt
from backend.app.rag.generator import get_llm
from backend.app.rag.postprocess import format_docs, validate_response

async def run_rag_query(user_input: str, history: list[dict] = []) -> str:
    """
    Executes the full RAG pipeline for a given user query.
    
    Args:
        user_input (str): The user's question or issue description.
        history (list[dict]): Conversation history.
        
    Returns:
        str: The structured response from the LLM.
    """
    try:
        # 1. Component Initialization
        vectorstore = get_cached_vectorstore()
        retriever = get_retriever(vectorstore)
        prompt = get_rag_prompt()
        llm = get_llm()
        
        # Convert history
        formatted_history = []
        for msg in history:
            role = msg.get("role")
            content = msg.get("content", "")
            if role == "user":
                formatted_history.append(HumanMessage(content=content))
            elif role == "assistant" or role == "ai":
                formatted_history.append(AIMessage(content=content))

        # 2. Build Chain
        rag_chain = (
            {
                "context": retriever | format_docs, 
                "question": RunnablePassthrough(),
                "history": lambda _: formatted_history
            }
            | prompt
            | llm
            | StrOutputParser()
        )
        
        # 3. Execution
        response = await rag_chain.ainvoke(user_input)
        
        # 4. Post-processing
        return validate_response(response)
        
    except Exception as e:
        return f"Error processing request: {str(e)}"

if __name__ == "__main__":
    # Test block
    async def main():
        print("Initializing Modular RAG Pipeline...")
        try:
            query = "My Lenovo V15 is running very slow."
            print(f"\nQuery: {query}")
            result = await run_rag_query(query)
            print("\nResponse:")
            print(result)
        except Exception as e:
            print(f"An error occurred: {e}")

    asyncio.run(main())
