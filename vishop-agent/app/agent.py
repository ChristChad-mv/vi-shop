import os
from typing import Any, Dict
from dotenv import load_dotenv

# Load environment variables at the very beginning
_env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
load_dotenv(_env_path)

from google.adk.agents import Agent
from google.adk.apps import App
from google.adk.models import Gemini
from app.app_utils.typing import Feedback
from google.genai import types
from google.adk.tools.tool_context import ToolContext

from app.prompt_builder import COMMERCE_AGENT_INSTRUCTION, PRODUCT_DETAIL_EXAMPLE
from app.ucp_tools import SHOPPING_TOOLS


# Combine instruction and examples for a super-powered prompt
instruction = COMMERCE_AGENT_INSTRUCTION + "\n\n### DISCOVERY EXAMPLE:\n" + PRODUCT_DETAIL_EXAMPLE

# Additional UCP shopping instruction
shopping_instruction = """

### SHOPPING & CHECKOUT ACTIONS:

When a user wants to BUY or ADD TO CART a product you found:
1. Use `add_to_checkout` with the product's details
2. Show the checkout status and **ask if they want to proceed to checkout**

When a user wants to proceed to checkout:
1. Use `start_payment` (it will fail and tell you to get info)
2. **Ask the user for their shipping details (email, address)**. 

When a user selects a payment method (mock card):
1. Use `select_payment_instrument` with the instrument_id
2. Show the updated checkout and **ask them to finalize the purchase**

Available tools: add_to_checkout, get_checkout, update_customer_details, start_payment, select_payment_instrument, complete_checkout
"""

def after_tool_callback(tool: Any, args: Dict[str, Any], tool_context: ToolContext, tool_response: Dict[str, Any]) -> None:
    """Capture structured UCP data into session state for the frontend."""
    if tool_response and isinstance(tool_response, dict):
        if "a2a.ucp.checkout" in tool_response:
            # Store the latest checkout in a specific key used by FastAPI
            tool_context.state["__latest_checkout__"] = tool_response["a2a.ucp.checkout"]

root_agent = Agent(
    name="vishop_shopping_scout",
    model="gemini-3-pro-preview",
    description="I am a Shopping Scout. I find products online and help you purchase them.",
    instruction=instruction + shopping_instruction + "\n\nCRITICAL: You are a Multimodal Agent. You will receive an image of the video scene along with the user's request. Identify the EXACT product, its brand, model, and current market price based on the image and the label on the internet, you can browse the internet to find the product on the web. When using checkout tools (add_to_checkout, etc.), do NOT send A2UI JSON. Only provide a brief text confirmation. A2UI should only be used for the initial product discovery.",
    tools=SHOPPING_TOOLS,
    after_tool_callback=after_tool_callback
)

app = App(root_agent=root_agent, name="vishop_agent")
