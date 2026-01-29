"""
ViShop Agent FastAPI Application

This module sets up the FastAPI server with A2A protocol support for the ViShop agent.
"""

import os
import uuid
import json
import logging
from typing import Optional
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables at the very beginning
_env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
load_dotenv(_env_path)

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

import google.auth
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

# A2A SDK imports
from a2a.server.apps import A2AFastAPIApplication
from a2a.server.request_handlers import DefaultRequestHandler
from a2a.server.tasks import InMemoryTaskStore
from a2a.types import AgentCapabilities, AgentCard, Message, Part, TaskState
from a2a.utils.constants import (
    AGENT_CARD_WELL_KNOWN_PATH,
    EXTENDED_AGENT_CARD_PATH,
)

# ADK imports
from google.adk.a2a.executor.a2a_agent_executor import A2aAgentExecutor
from google.adk.a2a.utils.agent_card_builder import AgentCardBuilder
from google.adk.artifacts import GcsArtifactService, InMemoryArtifactService
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.adk.memory.in_memory_memory_service import InMemoryMemoryService
from google.genai import types as genai_types

from app.agent import app as adk_app, root_agent
from app.app_utils.typing import Feedback

# ============================================================================
#  Logging Setup
# ============================================================================

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============================================================================
#  Project Configuration
# ============================================================================

try:
    _, project_id = google.auth.default()
except Exception:
    project_id = "local-dev"

# Artifact bucket for ADK (created by Terraform, passed via env var)
logs_bucket_name = os.environ.get("LOGS_BUCKET_NAME")
artifact_service = (
    GcsArtifactService(bucket_name=logs_bucket_name)
    if logs_bucket_name
    else InMemoryArtifactService()
)

# ============================================================================
#  Session Service - Shared instance for conversation continuity
# ============================================================================

session_service = InMemorySessionService()

# ============================================================================
#  Runner Setup - The core ADK orchestrator
# ============================================================================

runner = Runner(
    app_name=adk_app.name,
    agent=root_agent,  # Use agent directly instead of app
    artifact_service=artifact_service,
    session_service=session_service,
    memory_service=InMemoryMemoryService(),
)

# ============================================================================
#  A2A Executor & Handler
# ============================================================================

agent_executor = A2aAgentExecutor(runner=runner)
task_store = InMemoryTaskStore()
request_handler = DefaultRequestHandler(
    agent_executor=agent_executor, 
    task_store=task_store
)

# ============================================================================
#  A2A URL Paths
# ============================================================================

A2A_BASE_PATH = f"/a2a/{adk_app.name}"
A2A_RPC_PATH = f"{A2A_BASE_PATH}/rpc"

# ============================================================================
#  Agent Card Builder
# ============================================================================

async def build_dynamic_agent_card() -> AgentCard:
    """Builds the Agent Card dynamically from the root_agent."""
    app_url = os.getenv('APP_URL', 'http://localhost:10004')
    
    agent_card_builder = AgentCardBuilder(
        agent=root_agent,
        capabilities=AgentCapabilities(streaming=False),  # Disable streaming for simpler handling
        rpc_url=f"{app_url}{A2A_RPC_PATH}",
        agent_version=os.getenv("AGENT_VERSION", "0.1.0"),
    )
    agent_card = await agent_card_builder.build()
    logger.info(f"Built agent card with RPC URL: {app_url}{A2A_RPC_PATH}")
    return agent_card

# ============================================================================
#  FastAPI Application Lifespan
# ============================================================================

@asynccontextmanager
async def lifespan(app_instance: FastAPI) -> AsyncIterator[None]:
    """Configure A2A routes during application startup."""
    agent_card = await build_dynamic_agent_card()
    a2a_app = A2AFastAPIApplication(agent_card=agent_card, http_handler=request_handler)
    a2a_app.add_routes_to_app(
        app_instance,
        agent_card_url=f"{A2A_BASE_PATH}{AGENT_CARD_WELL_KNOWN_PATH}",
        rpc_url=A2A_RPC_PATH,
        extended_agent_card_url=f"{A2A_BASE_PATH}{EXTENDED_AGENT_CARD_PATH}",
    )
    logger.info(f"A2A routes registered:")
    logger.info(f"  - Agent Card: {A2A_BASE_PATH}{AGENT_CARD_WELL_KNOWN_PATH}")
    logger.info(f"  - RPC Endpoint: {A2A_RPC_PATH}")
    
    yield

# ============================================================================
#  FastAPI App Instance
# ============================================================================

app = FastAPI(
    title="vishop-agent",
    description="A2A-enabled Commerce Intelligence Agent for ViShop",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
#  UCP Profile Endpoint (Universal Commerce Protocol)
# ============================================================================

@app.get("/.well-known/ucp")
async def get_ucp_profile():
    """Serve the UCP merchant profile for capability negotiation."""
    ucp_path = Path(__file__).parent / "data" / "ucp.json"
    try:
        with ucp_path.open() as f:
            return JSONResponse(content=json.load(f))
    except FileNotFoundError:
        return JSONResponse(
            content={"error": "UCP profile not found"},
            status_code=404
        )

# ============================================================================
#  Simplified Chat Endpoint (for direct React/Extension clients)
# ============================================================================


class SimpleChatRequest(BaseModel):
    """Simple chat request for clients that don't want to use full A2A protocol."""
    text: str
    context_id: Optional[str] = None
    image: Optional[str] = None  # Base64 encoded image


class SimpleChatResponse(BaseModel):
    """Simple chat response with conversation context and optional UCP checkout."""
    text: str
    context_id: str
    parts: list = []
    checkout: Optional[dict] = None  # UCP Checkout data if available


@app.post("/chat", response_model=SimpleChatResponse)
async def simple_chat(request: SimpleChatRequest):
    """
    Simplified chat endpoint that wraps A2A protocol.
    
    This endpoint is easier for React/Plasmo clients to use directly
    without implementing full JSON-RPC.
    """
    logger.info(f"[/chat] Received message: {request.text[:100]}...")
    
    # Use or create context ID for session continuity
    context_id = request.context_id or str(uuid.uuid4())
    user_id = "vishop-user"  # Fixed user for now
    
    try:
        # Get or create session
        session = await session_service.get_session(
            app_name=adk_app.name,
            user_id=user_id,
            session_id=context_id
        )
        
        if not session:
            session = await session_service.create_session(
                app_name=adk_app.name,
                user_id=user_id,
                session_id=context_id
            )
            logger.info(f"Created new session: {context_id}")
        
        # Create parts for user content
        parts = [genai_types.Part(text=request.text)]
        
        # If image is provided, add it as an inline_data part
        if request.image:
            try:
                import base64
                if "," in request.image:
                    header, encoded = request.image.split(",", 1)
                    mime_type = header.split(";")[0].split(":")[1]
                else:
                    encoded = request.image
                    mime_type = "image/jpeg" # Default
                
                parts.append(genai_types.Part(
                    inline_data=genai_types.Blob(
                        data=base64.b64decode(encoded),
                        mime_type=mime_type
                    )
                ))
                logger.info(f"Added image part to request (mime: {mime_type})")
            except Exception as e:
                logger.warning(f"Could not parse image: {e}")

        user_content = genai_types.Content(
            role="user",
            parts=parts
        )
        
        # Run the agent
        response_text = ""
        response_parts = []
        
        async for event in runner.run_async(
            user_id=user_id,
            session_id=context_id,
            new_message=user_content
        ):
            # Collect text content from agent responses
            if event.content and event.content.parts:
                for part in event.content.parts:
                    if hasattr(part, 'text') and part.text:
                        response_text += part.text
                    # Collect any A2UI parts or other data
                    response_parts.append(str(part))
            
            logger.debug(f"Event from agent: author={event.author}, content_length={len(str(event.content)) if event.content else 0}")
        
        if not response_text:
            response_text = "I'm processing your request. Please try again."
        
        logger.info(f"[/chat] Response: {response_text[:200]}...")
        
        # Extract checkout data from session state if available
        checkout_data = None
        try:
            # Get the session to check for checkout state
            updated_session = await session_service.get_session(
                app_name=adk_app.name,
                user_id=user_id,
                session_id=context_id
            )
            if updated_session and updated_session.state:
                # 1. Try the captured UCP metadata from after_tool_callback
                checkout_data = updated_session.state.get("__latest_checkout__")
                
                # 2. Fallback to direct store lookup if needed
                if not checkout_data:
                    checkout_id = updated_session.state.get("user:checkout_id")
                    if checkout_id:
                        from app.checkout_store import checkout_store
                        checkout = checkout_store.get_checkout(checkout_id)
                        if checkout:
                            checkout_data = checkout.to_dict()
                
                if checkout_data:
                    logger.info(f"[/chat] Including checkout data in response")
        except Exception as e:
            logger.warning(f"Could not extract checkout data: {e}")
        
        return SimpleChatResponse(
            text=response_text,
            context_id=context_id,
            parts=response_parts[:5],  # Limit parts for response size
            checkout=checkout_data
        )
        
    except Exception as e:
        logger.exception(f"Error in /chat endpoint: {e}")
        return SimpleChatResponse(
            text=f"I encountered an error: {str(e)}",
            context_id=context_id,
            parts=[]
        )


# ============================================================================
#  Feedback Endpoint
# ============================================================================

@app.post("/feedback")
def collect_feedback(feedback: Feedback) -> dict[str, str]:
    """Collect and log feedback."""
    logger.info(f"Feedback received: {feedback.model_dump()}")
    return {"status": "success"}


# ============================================================================
#  Health Check
# ============================================================================

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "agent": adk_app.name,
        "a2a_rpc": A2A_RPC_PATH
    }


# ============================================================================
#  Debug Endpoint - List all routes
# ============================================================================

@app.get("/debug/routes")
async def list_routes():
    """List all registered routes for debugging."""
    routes = []
    for route in app.routes:
        if hasattr(route, 'path'):
            routes.append({
                "path": route.path,
                "methods": list(route.methods) if hasattr(route, 'methods') else ["N/A"],
                "name": route.name
            })
    return {"routes": routes}


# ============================================================================
#  Main Entry Point
# ============================================================================

if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", 10004))
    logger.info(f"Starting ViShop Agent on port {port}")
    uvicorn.run(app, host="0.0.0.0", port=port)
