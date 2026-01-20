from fastapi import FastAPI, HTTPException, Body
from pydantic import BaseModel
import uuid
import redis
import json
import os
from architect.generator import Architect
from architect.blueprint import AgentBlueprint

app = FastAPI(title="AgenticFlow Builder")

# Mock Redis for now if not available, or connect to local
try:
    r = redis.Redis(host='localhost', port=6379, db=0, decode_responses=True)
    r.ping()
except Exception:
    print("Redis not available, using in-memory mock")
    class MockRedis:
        def __init__(self): self.data = {}
        def set(self, k, v, ex=None): self.data[k] = v
        def get(self, k): return self.data.get(k)
        def ping(self): return True
    r = MockRedis()

architect = Architect()

class CreateAgentRequest(BaseModel):
    prompt: str

class AgentSessionResponse(BaseModel):
    session_id: str
    blueprint: AgentBlueprint

@app.get("/")
async def root():
    return {"message": "AgenticFlow Builder is running"}

@app.post("/architect/create", response_model=AgentSessionResponse)
async def create_agent(request: CreateAgentRequest):
    """Step 1: Transform prompt into Blueprint."""
    try:
        blueprint = await architect.generate_blueprint(request.prompt)
        session_id = str(uuid.uuid4())
        
        # Store in Redis with TTL (1 hour as per spec)
        r.set(f"session:{session_id}", blueprint.model_dump_json(), ex=3600)
        
        return AgentSessionResponse(session_id=session_id, blueprint=blueprint)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/session/{session_id}/blueprint")
async def get_blueprint(session_id: str):
    data = r.get(f"session:{session_id}")
    if not data:
        raise HTTPException(status_code=404, detail="Session not found")
    return json.loads(data)

# Next: Add chat endpoints that instantiate ADK and use LangGraph
