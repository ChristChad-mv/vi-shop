# AgenticFlow: The "Prompt-to-Economy" Platform

AgenticFlow is a next-generation platform designed to generate **Autonomous, Transactional, and Omnichannel Commercial Agents** from a single user prompt. By bridging the gap between natural language intention and decentralized commerce, AgenticFlow enables anyone to deploy a high-performance sales agent in minutes.

---

## 🌌 The Vision

Traditional e-commerce requires complex setups—Product Information Systems (PIM), payment gateways, and rigid chat interfaces. AgenticFlow collapses this stack:

1. **Prompt**: "I am Jean, I sell luxury carbon road bikes at VeloLuxe."
2. **Architect**: Gemini 3.0 Pro analyzes the prompt and builds a structured "Blueprint".
3. **Economy**: An autonomous agent is born with native support for dynamic UI (A2UI) and decentralized payments (UCP).

---

## 🛠 Project Architecture

The system is optimized for speed, modularity, and serverless scalability.

### 1. The Architect (The Creator)

* **Role**: Transforms raw text/files into a technical configuration JSON.
* **Engine**: Gemini 3.0 Pro.
* **Output**: `AgentBlueprint` (Identity, Tone, Rules, Skills, Data Schemas).

### 2. The Builder (The Development Lab)

* **Role**: Provides a real-time environment to preview and iterate on the agent.
* **Stack**: FastAPI & Redis.
* **Feature**: **Hot-Reload**. Changes to the prompt regenerate the agent instance in < 1 second.

### 3. The Runner (The Production Engine)

* **Role**: Hosts the final agents in isolated Docker containers.
* **Infra**: Google Cloud Run (Serverless).
* **Cost**: $0 at rest, scaling automatically with traffic.

---

## ⚙️ The Core Protocols

AgenticFlow agents are built on the **Agent Development Kit (ADK)** and natively implement two critical open-source protocols:

### [A2UI](https://a2ui.org/) (Agent-to-UI)

Instead of returning flat text, agents return structured components.

* **Omnichannel Rendering**: The same agent response renders a beautiful React card on the web and a native Interactive List on WhatsApp.
* **Secure**: Declarative UI means no code injection risks.

### [UCP](https://ucp.dev/) (Universal Commerce Protocol)

Enables decentralized, cryptographically signed transactions.

* **Signed Mandats**: Agents generate payment intents signed with their private keys.
* **Decoupled Payments**: Supports Apple Pay, Google Pay, Crypto, or Stripe seamlessly.

---

## 🚀 Getting Started (Backend)

### Prerequisites

* Python 3.12+
* Google Gemini API Key
* Redis (optional, mock provided)

### Setup

1. Install dependencies:

    ```bash
    pip install -r backend/requirements.txt
    ```

2. Set your API Key:

    ```bash
    export GOOGLE_API_KEY="your-key-here"
    ```

3. Run the Architect test:

    ```bash
    python backend/test_architect.py
    ```

---

## 📂 Repository Structure

```text
├── backend/
│   ├── adk/            # The Agent Development Kit integration
│   ├── architect/      # LLM logic for blueprint generation
│   ├── builder/        # FastAPI server & session management
│   └── shared/         # Common models and schemas
├── docs/               # Technical specifications
└── refs/               # Protocol reference samples (UCP, A2UI)
```

---

© 2026 AgenticFlow Authors. Built with ⚡ by Antigravity.
