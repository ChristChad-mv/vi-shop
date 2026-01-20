# Agent Development Kit (ADK) Integration

This directory houses the logic for our commercial agents, powered by the `google-adk` library.

## Overview

The ADK is the "heart" of the AgenticFlow runner. It bridges the gap between the Large Language Model (Gemini) and the commercial protocols (UCP/A2UI).

## Key Components

### 1. `MerchantAgent` (agent.py)

The base class for all generated agents. It translates our `AgentBlueprint` into a `google.adk.agents.llm_agent.LlmAgent`.

- **System Instructions**: Dynamically built from the blueprint's tone and rules.
- **Capabilities**: Configured for streaming and A2UI support.

### 2. `Tools` (tools/)

We implement specialized tools for the shopping journey:

- `search_products`: Queries the inventory (CSV/Pinecone).
- `checkout_manager`: Handles UCP checkout sessions.
- `payment_gateway`: Generates signed payment intents.

## Protocol Implementation

### A2UI Integration

The agent uses the `A2UIMetadataInterceptor` (from `google-adk`) to ensure it only generates UI components compatible with the current client (Web vs. WhatsApp).

### UCP Integration

The agent acts as a UCP Negotiator, intersecting its capabilities with the buyer's platform to ensure a secure transaction flow.
