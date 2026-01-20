from google.adk.agents.llm_agent import LlmAgent
from google.adk.models.lite_llm import LiteLlm
from google.adk.types import AgentCard, AgentCapabilities
from typing import List, Optional
import os

from architect.blueprint import AgentBlueprint

class MerchantAgent:
    """The base class for all commercial agents on AgenticFlow, built with google-adk."""
    
    def __init__(self, blueprint: AgentBlueprint):
        self.blueprint = blueprint
        self.model_name = os.getenv("RUNTIME_LLM_MODEL", "gemini/gemini-1.5-flash")
        
        # Tools will be added here in the next step
        self.tools = []
        
        self.agent = LlmAgent(
            model=LiteLlm(model=self.model_name),
            name=self.blueprint.name,
            description=self.blueprint.description,
            instruction=self._build_instruction(),
            tools=self.tools
        )

    def _build_instruction(self) -> str:
        """Constructs the system instruction from the blueprint."""
        rules_text = "\n".join([f"- {r}" for r in self.blueprint.rules])
        return (
            f"You are {self.blueprint.name}, {self.blueprint.tagline}.\n"
            f"Your personality: {self.blueprint.tone}.\n"
            f"Context: {self.blueprint.description}\n"
            f"IMPORTANT RULES:\n{rules_text}\n"
            "You help users with shopping. Use tools to search products or manage checkout."
        )

    def get_agent_card(self, url: str) -> AgentCard:
        """Returns the A2A AgentCard for this merchant."""
        return AgentCard(
            name=self.blueprint.name,
            description=self.blueprint.description,
            url=url,
            version="1.0.0",
            capabilities=AgentCapabilities(
                streaming=True,
                # A2UI and UCP extensions will be added here
            )
        )

    async def chat(self, user_message: str):
        """Standard chat entry point."""
        return await self.agent.run(user_message)
