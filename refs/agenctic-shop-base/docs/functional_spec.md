# Functional Specification: AgenticFlow

## 1. Executive Summary

AgenticFlow is the world's first **Prompt-to-Economy** platform. It enables business owners to generate, test, and deploy autonomous commercial agents that can not only talk to customers but also handle full transactional checkouts across multiple channels (Web, WhatsApp) using decentralized protocols.

## 2. Target Audience

- **Small Business Owners**: Who need a 24/7 sales agent without hiring staff.
- **E-commerce Managers**: Looking to expand their reach to conversational channels like WhatsApp.
- **Developers**: Who want to build complex shopping agents using a standardized, secure framework.

## 3. The Three Pillars

AgenticFlow is built around three distinct phases, known as **The Architect**, **The Builder**, and **The Runner**.

### 3.1. Phase 1: Creation (The Architect)

The user provides a simple description of their business and, optionally, uploads inventory files (CSV, PDF).

- **Goal**: Transform a vague idea into a precise technical "Blueprint".
- **Key Features**:
  - Natural Language processing of business goals.
  - Automated extraction of brand identity, tone of voice, and business rules.
  - Generation of a JSON configuration that defines the agent's brain.

### 3.2. Phase 2: Preview & Iteration (The Builder)

Before going live, the user tests the agent in a simulated "Split-Screen" environment.

- **Left Side (Chat)**: A real-time conversation with the generated agent.
- **Right Side (Simulateur Caméléon)**: Visual rendering of the agent's actions (Product cards, cart status) in either Web or WhatsApp styles.
- **Hot-Reload**: If the user tells the Architect to "make the tone more formal," the agent re-deploys in under a second for immediate re-testing.

### 3.3. Phase 3: Deployment (The Launchpad)

Once satisfied, the user deploys the agent to production.

- **Web Integration**: Generates a JavaScript snippet for embedding on any website.
- **WhatsApp Integration**: Official Meta Business API connection.
- **Transactional Ready**: The agent is live, with its own cryptographic keys to sign payments.

## 4. User Journey (Step-by-Step)

1. **Prompting**: User enters: "I sell hand-crafted soaps from Provence, names ProvenceScent."
2. **Analysis**: The system suggests rules: "Mention organic origins," "Offer free shipping over 50€."
3. **Simulation**: User chats: "Show me your best soaps." The agent renders a product list via A2UI.
4. **Checkout**: User clicks "Buy." The agent generates a UCP Payment Intent.
5. **Launch**: User clicks "Deploy" and connects their WhatsApp account.

## 5. Success Metrics

- **Time to Deployment**: Under 10 minutes from prompt to live agent.
- **Zero-Config Commerce**: No payment gateway setup required for the initial test phase (using UCP).
- **Omnichannel Consistency**: Identical agent behavior on both Web and WhatsApp.
