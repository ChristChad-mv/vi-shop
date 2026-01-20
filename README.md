# ViShop 🛍️✨

**The "Shazam" of Video Shopping.**

ViShop is an AI-powered browser extension that transforms any video into an interactive storefront. By leveraging Gemini 3.0 multimodal intelligence and the A2UI protocol, it detects products in real-time, finds the exact match (Original), and suggests affordable alternatives (Dupes).

## 🚀 Key Features

- **Real-time Radar**: One-click detection of items in any video (YouTube, Netflix, TikTok).
- **Original vs. Dupe**: AI-driven comparison engine to save money without sacrificing style.
- **Actionable Chat**: An agentic side panel that updates the UI based on your requests.
- **A2UI Protocol**: Dynamic, AI-generated interfaces for a seamless shopping experience.

## 🏗️ Architecture

The project is split into four main components:

1.  **[vishop-extension](./vishop-extension)**: A Plasmo-based Chrome extension (React/TS).
2.  **[vishop-backend](./vishop-backend)**: FastAPI orchestrator for frame analysis and agent routing.
3.  **[vishop-agent](./vishop-agent)**: The core intelligence powered by Gemini 3.0 and ADK.
4.  **[vishop-web](./vishop-web)**: User dashboard for managing saved items and affiliate tracking.

## 🛤️ Roadmap

See our detailed [Task List](file:///home/audrey/.gemini/antigravity/brain/c6f7bfe6-09ec-41df-9ba7-4e6c2201febf/task.md) for more info on current progress.

---
*Built with ❤️ for the future of Shoppable Media.*
