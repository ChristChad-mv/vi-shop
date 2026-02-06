# 🌐 Unified Commerce & Interaction Protocols

ViShop is built on a cutting-edge architecture that leverages two primary industry-standard protocols to bridge the gap between AI reasoning and user action.

---

## 🎨 A2UI (Agent-to-User Interface)

**A2UI** is the protocol we use to allow our Gemini 3 powered agent to "drive" the user interface. Traditional bots send text; ViShop's agent sends dynamic UI components.

### How it works in ViShop

1. **Discovery Request**: When the agent performs a `google_search`, it doesn't just list links.
2. **UI Generation**: It wraps the results in an `a2ui_JSON` block.
3. **Engine Rendering**: Our frontend `A2UIEngine` parses this JSON and renders rich, interactive "Product Cards".
4. **Action Dispatch**: Every interaction (like clicking "View Details") is dispatched as an `action` back to the agent, maintaining a seamless loop of interaction.

> **Why A2UI?** It transforms the chat from a static log into a dynamic application surface, where the AI controls the layout based on the context of the video.

---

## 🛒 UCP (Universal Commerce Protocol)

**UCP** is the backbone of our checkout and payment system. It provides a standardized way for the AI agent to interact with commerce capabilities (cart, shipping, payment instruments) regardless of the merchant.

### Implementation in ViShop

We have implemented a full UCP-compatible state machine in `vishop-agent/app/checkout_store.py`.

#### Standardized Steps

1. **`dev.ucp.shopping.checkout`**: Initiates the checkout state, handling line items and taxes.
2. **Customer Identity**: Standardized fields for email and shipping details, mapped from our integrated form.
3. **Payment Instrument Selection**: Uses the UCP `payment.instruments` structure to present mock AMEX, Visa, and Mastercard options.
4. **`fulfillment`**: Finalizes the state from `ready_for_complete` to `completed`.

#### Capability Discovery

Our merchant profile is exposed at `/.well-known/ucp` (defined in `vishop-agent/app/data/ucp.json`), allowing any UCP-compliant client to understand that ViShop supports both **Checkout** and **Fulfillment**.

---

## 🔗 The Synergy

The true magic of ViShop happens when these protocols work together:

1. **A2UI** is used for the **Discovery Phase** (Product exploration/Rich UI).
2. **UCP** is used for the **Transaction Phase** (Structured data/State machine).

By following these protocols, ViShop isn't just a hackathon demo—it's a blueprint for a truly open, AI-driven commerce ecosystem.
