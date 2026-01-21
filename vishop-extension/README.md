# 🌐 ViShop Extension - Chrome Browser Extension

> **Discover and shop products directly from any video**

[![Plasmo](https://img.shields.io/badge/Built%20with-Plasmo-FF6B6B?style=flat-square)](https://plasmo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Chrome MV3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?style=flat-square&logo=googlechrome)](https://developer.chrome.com/docs/extensions/mv3/)

## 📋 Overview

The ViShop Extension is a Chrome browser extension that transforms video watching into an interactive shopping experience. Built with **Plasmo Framework** and **React**, it provides:

- 🔍 **Video Overlay** - Scan button appears when you pause videos
- 📱 **Side Panel** - Browse detected products in a beautiful UI
- 🤖 **AI Chat** - Converse with the Commerce Expert agent
- 🎨 **A2UI Rendering** - Dynamic product cards from AI responses

## 🏗️ Architecture

```
vishop-extension/
├── contents/
│   └── vishop-overlay.tsx    # Video overlay content script
├── components/
│   ├── A2UIEngine.tsx        # A2UI protocol renderer
│   ├── A2UIEngine.css        # A2UI styles
│   └── MarkdownMessage.tsx   # Markdown text renderer
├── hooks/
│   └── useA2A.ts             # A2A communication hook
├── assets/                   # Icons and images
├── background.ts             # Service worker
├── sidepanel.tsx             # Main side panel UI
├── sidepanel.css             # Side panel styles
├── popup.tsx                 # Extension popup
├── popup.css                 # Popup styles
├── style.css                 # Content script styles
├── package.json              # Dependencies
└── README.md                 # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Yarn or npm
- Chrome browser

### Installation

```bash
# Navigate to extension directory
cd vishop-extension

# Install dependencies
yarn install
# or: npm install

# Start development server
yarn dev
# or: npm run dev
```

### Load in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select the `build/chrome-mv3-dev` folder

## 📁 Key Files

### Content Script: `vishop-overlay.tsx`

Injects the scan overlay onto YouTube video players:

```tsx
// Attaches to YouTube video player
export const config: PlasmoCSConfig = {
  matches: ["https://www.youtube.com/*"],
  all_frames: true
}

// Renders scan button on video pause
const ViShopOverlay = () => {
  const [isPaused, setIsPaused] = useState(false)
  // ...
}
```

### Side Panel: `sidepanel.tsx`

Main UI for product discovery and chat:

```tsx
function SidePanel() {
  const [hotspots, setHotspots] = useState<Product[]>([])
  const agent = useA2A()
  
  // Handle product selection
  const handleSelectProduct = (p: Product) => {
    agent.sendMessage(`Find this product: ${p.label}`)
  }
}
```

### A2A Hook: `hooks/useA2A.ts`

Manages communication with the Commerce Agent:

```tsx
export function useA2A() {
  const sendMessage = async (text: string) => {
    const response = await fetch('http://localhost:10004/chat', {
      method: 'POST',
      body: JSON.stringify({ text, context_id })
    })
    // Process response...
  }
  
  return { sendMessage, isCommunicating, a2uiMessages }
}
```

### A2UI Engine: `components/A2UIEngine.tsx`

Renders dynamic UI from agent responses:

```tsx
export const A2UIEngine: React.FC<A2UIEngineProps> = ({ messages }) => {
  // Process A2UI messages
  // Render Card, Column, Row, Text, Button, Image components
}
```

## 🎨 UI Components

### Video Overlay

| State | Appearance |
|-------|------------|
| Playing | Hidden |
| Paused | "Scan Scene" button + purple border |
| Scanning | "Analyzing..." with animation |

### Side Panel Views

| View | Description |
|------|-------------|
| Empty | Welcome message, waiting for scan |
| Scanning | Animated loading state |
| List | Grid of detected products |
| Chat | Conversation with product cards |

### A2UI Components

| Component | Usage |
|-----------|-------|
| `Card` | Product information container |
| `Column` | Vertical layout |
| `Row` | Horizontal layout |
| `Text` | Headings and body text |
| `Button` | Action buttons (Buy, View) |
| `Image` | Product images |

## ⚙️ Configuration

### Manifest Permissions

```json
{
  "permissions": [
    "activeTab",
    "storage",
    "sidePanel"
  ],
  "host_permissions": [
    "https://*/*",
    "http://localhost:8000/*",
    "http://localhost:10004/*"
  ]
}
```

### Backend URLs

Edit `hooks/useA2A.ts` to change agent URL:

```typescript
const AGENT_BASE_URL = "http://localhost:10004"
```

Edit `background.ts` for detection API:

```typescript
const BACKEND_URL = "http://localhost:8000/api/v1/scan/"
```

## 🔧 Development

### Build Commands

```bash
# Development with hot reload
yarn dev

# Production build
yarn build

# Package for distribution
yarn package
```

### Project Structure

```
├── .plasmo/           # Plasmo build cache
├── build/             # Build output
│   └── chrome-mv3-dev/  # Development build
├── node_modules/      # Dependencies
└── src files...       # Source code
```

### Debugging

1. Open `chrome://extensions`
2. Click "Inspect views: service worker" for background logs
3. Right-click side panel → Inspect for panel logs
4. Use Console tab for content script logs

## 🎯 Supported Platforms

| Platform | Status | Notes |
|----------|--------|-------|
| YouTube | ✅ Full | Primary target |
| Netflix | 🔜 Planned | Content restrictions |
| TikTok | 🔜 Planned | Short-form video |

## 📊 State Flow

```
User pauses video
       │
       ▼
┌──────────────┐
│ Overlay shows│
│ "Scan Scene" │
└──────┬───────┘
       │ Click
       ▼
┌──────────────┐      ┌──────────────┐
│ Capture frame│─────►│ Send to      │
│ + video URL  │      │ Backend API  │
└──────────────┘      └──────┬───────┘
                             │
       ┌─────────────────────┘
       ▼
┌──────────────┐
│ Receive      │
│ hotspots[]   │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Side Panel   │
│ shows list   │
└──────┬───────┘
       │ Select product
       ▼
┌──────────────┐      ┌──────────────┐
│ Send to      │─────►│ Receive chat │
│ Agent API    │      │ + A2UI cards │
└──────────────┘      └──────────────┘
```

## 🔒 Privacy & Security

- **No data storage** - All processing is ephemeral
- **Local only** - Data stays between your browser and local servers
- **No tracking** - No analytics or user tracking
- **Open source** - Fully auditable code

## 📚 Dependencies

| Package | Purpose |
|---------|---------|
| `plasmo` | Extension framework |
| `react` | UI library |
| `typescript` | Type safety |

## 🐛 Troubleshooting

### Extension not loading?

1. Check Developer mode is enabled
2. Rebuild with `yarn build`
3. Reload extension in chrome://extensions

### Scan button not appearing?

1. Make sure video is paused
2. Check if on supported site (YouTube)
3. Check console for errors

### Agent not responding?

1. Verify agent is running on port 10004
2. Check CORS settings
3. Look at Network tab for failed requests

---

<p align="center">
  Part of the <a href="../README.md">ViShop</a> project
</p>
