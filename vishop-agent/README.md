# 🤖 ViShop Agent - Commerce Intelligence Engine

> **AI-powered shopping assistant built with Google ADK and A2A Protocol**

[![Google ADK](https://img.shields.io/badge/Google%20ADK-1.16+-4285F4?style=flat-square&logo=google)](https://github.com/google/adk-python)
[![A2A Protocol](https://img.shields.io/badge/Protocol-A2A-blueviolet?style=flat-square)](https://github.com/google/A2A)
[![Gemini 3 Pro](https://img.shields.io/badge/Gemini%203-Pro-EA4335?style=flat-square&logo=google)](https://deepmind.google/technologies/gemini/)

## 📋 Overview

The ViShop Agent is an intelligent commerce assistant powered by **Google Gemini 3 Pro**. It uses the **Agent Development Kit (ADK)** and **A2A Protocol** to provide:

- Real-time product search via Google Search
- Price comparison across retailers
- Alternative product recommendations
- Dynamic UI generation with A2UI

## 🏗️ Architecture

```
vishop-agent/
├── app/
│   ├── agent.py              # ADK agent definition
│   ├── fast_api_app.py       # FastAPI server with A2A
│   ├── prompt_builder.py     # Agent instructions & A2UI schema
│   ├── a2ui_schema.py        # A2UI component definitions
│   └── app_utils/
│       ├── telemetry.py      # Logging & monitoring
│       └── typing.py         # Type definitions
├── deployment/               # Terraform & Cloud Run configs
├── .env.example             # Environment template
├── pyproject.toml           # Project configuration
└── README.md                # This file
```

## 🚀 Quick Start

### Prerequisites

- Python 3.10+
- [uv](https://github.com/astral-sh/uv) package manager
- Google API Key with Gemini access

### Installation

```bash
# Navigate to agent directory
cd vishop-agent

# Create environment file
cp .env.example .env
# Edit .env with your credentials:
# GOOGLE_API_KEY=your_key_here

# Install dependencies with uv
uv sync

# Activate virtual environment
source .venv/bin/activate

# Start the server
python -m uvicorn app.fast_api_app:app --host 0.0.0.0 --port 10004
```

The agent runs at `http://localhost:10004`

## 📡 API Endpoints

### Health Check

```http
GET /health
```

**Response:**

```json
{
  "status": "healthy",
  "agent": "vishop_agent",
  "a2a_rpc": "/a2a/vishop_agent/rpc"
}
```

### Simple Chat (Recommended for UI clients)

```http
POST /chat
Content-Type: application/json
```

**Request:**

```json
{
  "text": "Find me the Apple AirPods Max in Space Gray",
  "context_id": "optional-session-id"
}
```

**Response:**

```json
{
  "text": "I've found the **Apple AirPods Max** in Space Gray...",
  "context_id": "abc123-session-id",
  "parts": []
}
```

### A2A RPC Endpoint (Full Protocol)

```http
POST /a2a/vishop_agent/rpc
Content-Type: application/json
```

**Request (JSON-RPC 2.0):**

```json
{
  "jsonrpc": "2.0",
  "method": "message/send",
  "params": {
    "message": {
      "messageId": "uuid",
      "role": "user",
      "parts": [{ "kind": "text", "text": "Find this product..." }],
      "kind": "message"
    }
  },
  "id": "request-uuid"
}
```

### Agent Card

```http
GET /a2a/vishop_agent/.well-known/agent-card.json
```

Returns agent capabilities and metadata for A2A discovery.

## 🧠 Agent Configuration

### Model Setup

```python
from google.adk.agents import Agent
from google.adk.models import Gemini
from google.adk.tools import google_search

root_agent = Agent(
    name="vishop_shopping_scout",
    model=Gemini(model="gemini-3-pro-preview"),
    description="I am a Shopping Scout. I find products online.",
    instruction="...",
    tools=[google_search]
)
```

### Key Features

| Feature | Description |
|---------|-------------|
| **Google Search Tool** | Real-time web search for products |
| **Session Memory** | Maintains conversation context |
| **A2UI Generation** | Returns rich UI components |
| **Markdown Responses** | Formatted text with links |

## 🎨 A2UI Protocol

The agent generates dynamic UI using the A2UI protocol:

### Example A2UI Response

```json
{
  "beginRendering": {
    "surfaceId": "product-card-1",
    "root": "card-root"
  },
  "surfaceUpdate": {
    "surfaceId": "product-card-1",
    "components": [
      {
        "id": "card-root",
        "component": {
          "Card": {
            "child": "content-column"
          }
        }
      },
      {
        "id": "product-title",
        "component": {
          "Text": {
            "text": { "literalString": "Apple AirPods Max" },
            "usageHint": "h2"
          }
        }
      },
      {
        "id": "buy-button",
        "component": {
          "Button": {
            "child": "button-text",
            "primary": true,
            "action": {
              "name": "open_url",
              "context": [{ "key": "url", "value": { "literalString": "https://..." }}]
            }
          }
        }
      }
    ]
  }
}
```

## ⚙️ Environment Variables

```bash
# Required
GOOGLE_API_KEY=your_gemini_api_key

# Optional
GOOGLE_CLOUD_PROJECT=your_gcp_project
GOOGLE_GENAI_USE_VERTEXAI=False
GOOGLE_CLOUD_LOCATION=us-central1
PORT=10004
APP_URL=http://localhost:10004
```

## 🔧 Development

### Running Locally

```bash
# Development mode with auto-reload
uvicorn app.fast_api_app:app --reload --port 10004
```

### Running Tests

```bash
pytest tests/
```

### Linting

```bash
# Using ruff
ruff check app/
ruff format app/
```

## 🚢 Deployment

### Cloud Run

```bash
# Deploy to Google Cloud Run
cd deployment
terraform init
terraform apply
```

### Docker

```bash
docker build -t vishop-agent .
docker run -p 10004:10004 -e GOOGLE_API_KEY=xxx vishop-agent
```

## 📊 Agent Capabilities

| Capability | Status |
|------------|--------|
| Product Search | ✅ Active |
| Price Lookup | ✅ Active |
| Alternative Finding | ✅ Active |
| A2UI Generation | ✅ Active |
| Streaming | ❌ Disabled |
| Multi-turn Conversation | ✅ Active |

## 🔒 Security

- API keys loaded from environment
- No persistent storage of user queries
- Session data in-memory only
- CORS configured for allowed origins

## 📚 Dependencies

- **google-adk** - Agent Development Kit
- **a2a-sdk** - Agent-to-Agent Protocol SDK
- **FastAPI** - Web framework
- **google-generativeai** - Gemini API client
- **uvicorn** - ASGI server

---

<p align="center">
  Part of the <a href="../README.md">ViShop</a> project
</p>
