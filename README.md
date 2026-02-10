# <img src="logo.jpeg" alt="ViShop Logo" width="40"/> ViShop - The Shazam of Video Shopping 

> **Transform any video into an instant shopping experience powered by Google Gemini 3**

[![Built with Gemini 3](https://img.shields.io/badge/Built%20with-Gemini%203-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![A2A Protocol](https://img.shields.io/badge/Protocol-A2A-blueviolet?style=for-the-badge)](https://github.com/google/A2A)
[![Hackathon Edition](https://img.shields.io/badge/Project-Hackathon%20PoC-orange?style=for-the-badge)](https://deepmind.google/technologies/gemini/)

> **⚠️ Technical Proof of Concept**: This project was developed specifically for the **Google DeepMind Gemini 3 Hackathon (2026)**. It is an experimental demonstration of multimodal AI applied to temporal content.

<p align="center">
  <img src="logo.jpeg" alt="ViShop Main Display" width="800"/>
</p>

## 🎯 What is ViShop?

**ViShop** is a revolutionary ecosystem that brings the power of **visual product search** directly into your video watching experience. See something you like in a YouTube video? Simply pause and scan — ViShop's AI instantly identifies products and helps you find where to buy them.

### Project Showcase

We have built a high-fidelity **Landing Page** to showcase the ViShop experience. Check out [vishop-web](./vishop-web) for the full presentation.

---

### 📽️ The "Next-Gen Google Lens" for Video

ViShop isn't just a shopping tool; it's a technical demonstration of how **Google Lens** horizontally scales into the video ecosystem.

By leveraging **Gemini 3's native multimodal capabilities**, we bridge the gap between static image search and dynamic video content:

- **Temporal Context**: Unlike static Lens, ViShop understands where in the video a product appears.
- **Multimodal Reasoning**: Uses Gemini 3 Pro to not just find a "matching image", but to reason about style, durability, and alternatives.
- **Frictionless Action**: Integration with UCP (Universal Commerce Protocol) allows for a direct transition from "seeing" to "buying".

---

## 🏗️ Architecture

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                           ViShop Architecture                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌────────────────────────┐         ┌─────────────────────────────────┐     │
│  │      vishop-web        │         │ vishop-extension (Chrome Ext)   │     │
│  │    (Landing Page)      │         │  ┌──────────┐   ┌───────────┐   │     │
│  │   [React + Tailwind]   │         │  │ Overlay  │   │ SidePanel │   │     │
│  └──────────┬─────────────┘         │  └────┬─────┘   └─────┬─────┘   │     │
│             │                       └───────┼───────────────┼─────────┘     │
│             │                               │               │               │
│             ▼                               ▼               ▼               │
│  ┌─────────────────────┐    ┌─────────────────────────────────────────┐     │
│  │   vishop-backend    │    │              vishop-agent               │     │
│  │   (FastAPI:8000)    │    │             (FastAPI:10004)             │     │
│  │                     │    │                                         │     │
│  │  • Product Detection│◄───┤  • Commerce Expert (Gemini 3 Pro)       │     │
│  │  • Gemini 3 Flash   │    │  • A2A Protocol / A2UI Rendering        │     │
│  │  • Hotspot API      │    │  • Google Search Tool                   │     │
│  └──────────┬──────────┘    └───────────────┬─────────────────────────┘     │
│             │                               │                               │
│             │                               │                               │
│             ▼                               ▼               ▼               │
│  ┌─────────────────────────────────────────────────────────────────────┐     │
│  │                       Google Gemini 3 API                            │     │
│  │                (Multimodal AI / Vision / Reasoning)                  │     │
│  └─────────────────────────────────────────────────────────────────────┘     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Project Structure

```text
vishop/
├── vishop-extension/     # Chrome browser extension (Plasmo/React)
├── vishop-web/           # High-fidelity Landing Page (React/Vite/Tailwind)
├── vishop-backend/       # Product detection API (FastAPI + Gemini Flash)
├── vishop-agent/         # Commerce intelligence agent (ADK + A2A)
├── docs/                 # Documentation and architecture diagrams
├── logo.jpeg             # Official ViShop Logo
└── README.md            # Main entry point
```

---

## 🚀 Quick Start

The easiest way to run the entire stack (Agent, Backend, Web Demo) is using **Docker Compose**.

### 🐳 Docker Quick Start (Recommended for Judges)

1. Ensure you have your `GOOGLE_API_KEY` in `vishop-agent/.env` and `vishop-backend/.env`.
2. Run from the root directory:

   ```bash
   docker-compose up --build
   ```

3. Follow the [Docker Instructions](./DOCKER_INSTRUCTIONS.md) to load the extension.

---

### 🛠️ Manual Development Setup

#### Prerequisites

cd vishop

```

### 2. Start the Backend (Product Detection)

```bash
cd vishop-backend
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY

python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python3 main.py
```

Backend runs on `http://localhost:8000`

### 3. Start the Agent (Commerce Expert)

```bash
cd vishop-agent
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY

uv sync
source .venv/bin/activate
python -m uvicorn app.fast_api_app:app --port 10004
```

Agent runs on `http://localhost:10004`

### 4. Start the Extension

```bash
cd vishop-extension
yarn install
yarn dev
```

Then load the extension in Chrome:

1. Go to `chrome://extensions`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select `vishop-extension/build/chrome-mv3-dev`

---

## 💡 How It Works

### Step 1: Scan a Video Scene

When you pause a YouTube video, ViShop's overlay appears with a **"Scan Scene"** button. Click it to capture the current frame.

### Step 2: AI Product Detection

The frame is sent to `vishop-backend`, which uses **Gemini 3 Flash** for ultra-fast multimodal analysis. Products are detected with bounding boxes and confidence scores.

### Step 3: Commerce Expert Consultation

Select a detected product to engage with the **Commerce Agent**. Using **Gemini 3 Pro** and real-time Google Search, the agent finds:

- Official product links
- Current prices
- Alternative options

### Step 4: Dynamic UI with A2UI

The agent responds with rich, interactive UI components using the **A2UI protocol**, rendered directly in the side panel.

---

## 🔧 Technology Stack

| Layer | Technology |
|-------|------------|
| **Extension** | [Plasmo](https://plasmo.com/), React 18, TypeScript |
| **Backend** | FastAPI, Python 3.10+, Pydantic |
| **Agent** | [Google ADK](https://github.com/google/adk-python), A2A Protocol |
| **AI Models** | Gemini 3 Flash (detection), Gemini 3 Pro (reasoning) |
| **Protocols** | A2A (Agent-to-Agent), A2UI (Agent-to-UI) |

---

## 📊 Key Features

- ✅ **Real-time Product Detection** - Gemini 3 Flash for instant results
- ✅ **Intelligent Shopping Assistant** - Conversational commerce with Gemini 3 Pro
- ✅ **Dynamic UI Generation** - A2UI protocol for rich product cards
- ✅ **Multi-product Detection** - Identify multiple items in a single frame
- ✅ **Price Comparison** - Find best deals across retailers
- ✅ **Alternative Suggestions** - Discover similar products ("dupes")

---

## 🎥 Supported Platforms

Currently optimized for:

- ✅ YouTube
- 🔜 Netflix (coming soon)
- 🔜 TikTok (coming soon)

---

## 📖 Documentation

- [Web README](./vishop-web/README.md) - Landing page documentation
- [Backend README](./vishop-backend/README.md) - Detection API documentation
- [Agent README](./vishop-agent/README.md) - Commerce agent documentation  
- [Extension README](./vishop-extension/README.md) - Browser extension documentation
- [Architecture](./docs/ARCHITECTURE.md) - Detailed system design
- [API Reference](./docs/API.md) - Endpoint specifications

---

## 📄 License

MIT License - see [LICENSE](./LICENSE) for details.

---

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](./CONTRIBUTING.md) for details.

---

<p align="center">
  <b>Made with ❤️ and Gemini 3</b>
</p>
