from google.adk.tools.tool_context import ToolContext
import logging

def search_products(tool_context: ToolContext, query: str) -> dict:
    """Searches the agent's product catalog.
    
    Args:
        query (str): The search term.
    """
    # In a real implementation, this would query Pinecone or a CSV via the blueprint's data sources
    logging.info(f"Searching products for: {query}")
    
    # Mocking for now - will be connected to store.py later
    return {
        "status": "success",
        "results": [
            {"id": "p1", "name": "Velo Carbone X1", "price": 2500},
            {"id": "p2", "name": "Casque Aero", "price": 150}
        ]
    }
