# Technical Specification: AgenticFlow

## 1. System Architecture overview

The system follows a modular, serverless-first architecture designed for high availability and low operational costs.

```mermaid
graph LR
    subgraph "The Architect"
        A[Gemini 3.0 Pro] --> B[Blueprint JSON]
    end
    subgraph "The Builder"
        B --> C[FastAPI + Redis]
        C --> D[ADK Instance]
    end
    subgraph "The Runner"
        D --> E[Cloud Run Containers]
    end
    E --> F[Web/WhatsApp SDKs]
```

## 2. Core Components

### 2.1. Agent Development Kit (ADK)

The "software heart" of every agent.

- **Language**: Python.
- **Framework**: `google-adk`.
- **Logic**: Stateless processing with state managed via External Storage (Redis/User DB).
- **Tools**: Atomic functions for catalog search, cart management, and payment processing.

### 2.2. The Architect Engine

- **Model**: Gemini 3.0 Pro.
- **Schema**: Enforced via Pydantic (`AgentBlueprint`).
- **Data Ingestion**: Support for Vectorizing unstructured files (PDF/CSV) into a Pinecone store.

### 2.3. The Builder (Simulator)

- **State Management**: Redis stores active testing sessions with a 1-hour TTL.
- **Hot-Reload Mechanism**: Agent instances are re-instantiated from a refreshed Blueprint JSON stored in RAM.

## 3. Protocols & Standards

### 3.1. A2UI (Agent-to-UI)

- **Payload**: JSON-declarative UI.
- **Adaptation**:
  - **React**: Renders custom Styled Components.
  - **Meta API**: Maps A2UI `ProductCard` to WhatsApp `Catalog` or `Interactive Button` messages.

### 3.2. UCP (Universal Commerce Protocol)

- **Security**: Each agent generates an Ed25519 key pair on deployment.
- **Flow**:
    1. Agent signs a `PaymentIntent`.
    2. Client validates the signature.
    3. Payment is processed via a decentralized orchestrator or a Stripe/LNC adapter.

## 4. Infrastructure (The Runner)

- **Deployment Platform**: Google Cloud Run.
- **Container Strategy**: "Container-per-Agent" (using a base image injected with environment variables).
- **Autoscaling**: 0 to N. Zero cost when no customers are chatting.

## 5. Data & Storage

- **Relational**: PostgreSQL for User data and persistent agent logs.
- **NoSQL**: Redis for transient session data and Builder cache.
- **Vector**: Pinecone/ChromaDB for product embeddings used in search tools.
