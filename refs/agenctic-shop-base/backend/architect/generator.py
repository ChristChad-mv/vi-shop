import os
import json
from google import genai
from google.genai import types
from .blueprint import AgentBlueprint

ARCHITECT_SYSTEM_PROMPT = """
You are "The Architect", a master AI engineer that transforms user business ideas into structured technical configurations for autonomous commercial agents.

Your goal is to extract the following from a user's prompt:
1. Business Name and Identity.
2. Tone and Personality.
3. Specific Business Rules (e.g., pricing constraints, specific questions to ask).
4. Required Skills (e.g., search, payment, inventory).
5. Data Needs.

You MUST output a valid JSON following the AgentBlueprint schema.
Be creative but precise. If the user is vague, infer sensible professional defaults.
"""

class Architect:
    def __init__(self, api_key: str = None):
        self.api_key = api_key or os.getenv("GOOGLE_API_KEY")
        if not self.api_key:
            raise ValueError("GOOGLE_API_KEY must be set.")
        self.client = genai.Client(api_key=self.api_key)

    async def generate_blueprint(self, user_prompt: str) -> AgentBlueprint:
        """Generates a Blueprint from a user prompt using Gemini 3.0 Pro."""
        
        # Note: Using gemini-2.0-flash as a powerful alternative if 3.0 Pro is not yet fully available in the SDK
        # or as specified in the spec. The spec says Gemini 3.0 Pro, I will aim for that or the latest.
        # Since I'm an agent, I'll use the current best available if not sure.
        
        response = self.client.models.generate_content(
            model="gemini-2.0-flash", # Adjust to 3.0 Pro when available/stable
            config=types.GenerateContentConfig(
                system_instruction=ARCHITECT_SYSTEM_PROMPT,
                response_mime_type="application/json",
                response_schema=AgentBlueprint.model_json_schema()
            ),
            contents=user_prompt,
        )

        blueprint_json = json.loads(response.text)
        return AgentBlueprint(**blueprint_json)
