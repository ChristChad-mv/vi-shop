import os
from dotenv import load_dotenv

# Load environment variables at the very beginning
_env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
load_dotenv(_env_path)

from google.adk.agents import Agent
from google.adk.apps import App
from google.adk.models import Gemini
from app.app_utils.typing import Feedback
from google.adk.tools import google_search
from google.genai import types

from app.prompt_builder import COMMERCE_AGENT_INSTRUCTION, PRODUCT_DETAIL_EXAMPLE



# Combine instruction and examples for a super-powered prompt
instruction = COMMERCE_AGENT_INSTRUCTION + "\n\n### DISCOVERY EXAMPLE:\n" + PRODUCT_DETAIL_EXAMPLE

root_agent = Agent(
    name="vishop_shopping_scout",
    model=Gemini(
        model="gemini-3-pro-preview", # High-level reasoning for product matching
        retry_options=types.HttpRetryOptions(attempts=3),
    ),
    description="I am a Shopping Scout. I find products online using Google Search.",
    instruction=instruction + "\n\nCRITICAL: If a user asks for a product, use `google_search` IMMEDIATELY to find the official link and price. Always respond with both text and A2UI.",

    tools=[google_search] # Enabling web search capabilities
)

app = App(root_agent=root_agent, name="vishop_agent")



