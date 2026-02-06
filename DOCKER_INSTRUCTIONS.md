# 🐳 Running ViShop with Docker

This project is fully dockerized to allow judges to start all services (Agent, Backend, Web Demo) with a single command.

## 🚀 Getting Started

### 1. Prerequisites

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)

### 2. Configuration

Ensure you have your global variables set in the `.env` files within each directory:

- `vishop-agent/.env`: Should contain `GOOGLE_API_KEY`.
- `vishop-backend/.env`: Should contain `GOOGLE_API_KEY`.

### 3. Start Everything

Run the following command in the root directory:

```bash
docker-compose up --build
```

This will:

- 🤖 Start the **ViShop Agent** on `http://localhost:10004`
- ⚙️ Start the **ViShop Backend** on `http://localhost:8000`
- 🌐 Start the **Web Demo** on `http://localhost:5173`
- 🧩 Build the **Chrome Extension** (the artifact will be in `vishop-extension/build`)

---

## 🧩 Loading the Extension in Chrome

Once the Docker services are running:

1. Open Chrome and go to `chrome://extensions/`
2. Enable **"Developer mode"** (top right corner).
3. Click **"Load unpacked"**.
4. Select the `vishop-extension/build/chrome-mv3-dev` folder (or `chrome-mv3-prod` if you ran a production build).

## 🛍️ Testing the Flow

1. Go to `http://localhost:5173` to see the ViShop Web landing page.
2. Open a video (e.g., on YouTube) and use the extension.
3. The extension will communicate with the Agent and Backend running in your Docker containers.
