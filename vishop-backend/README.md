# 🔍 ViShop Backend - Product Detection API

> **Fast multimodal product detection powered by Gemini 3 Flash**

[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org/)
[![Gemini](https://img.shields.io/badge/Gemini%203-Flash-4285F4?style=flat-square&logo=google)](https://deepmind.google/technologies/gemini/)

## 📋 Overview

The ViShop Backend is a FastAPI service that provides real-time product detection from video frames using **Google Gemini 3 Flash**. It analyzes images and video context to identify commercial products, returning structured data with bounding boxes and confidence scores.

## 🏗️ Architecture

```
vishop-backend/
├── app/
│   ├── api/
│   │   └── v1/
│   │       ├── endpoints/
│   │       │   ├── scan.py      # Product detection endpoint
│   │       │   └── chat.py      # Legacy chat endpoint
│   │       └── api.py           # Router configuration
│   ├── core/
│   │   └── config.py            # Settings management
│   ├── schemas/
│   │   └── scan.py              # Pydantic models
│   ├── services/
│   │   └── gemini.py            # Gemini integration
│   └── main.py                  # FastAPI app entry
├── .env.example                 # Environment template
├── requirements.txt             # Python dependencies
└── README.md                    # This file
```

## 🚀 Quick Start

### Prerequisites

- Python 3.10+
- Google API Key with Gemini access

### Installation

```bash
# Clone the repository
cd vishop-backend

# Create environment file
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
# or: .venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Run the server
python3 main.py
```

The server starts at `http://localhost:8000`

## 📡 API Endpoints

### Health Check

```http
GET /health
```

**Response:**

```json
{
  "status": "healthy"
}
```

### Scan Frame for Products

```http
POST /api/v1/scan/
Content-Type: application/json
```

**Request Body:**

```json
{
  "image_base64": "data:image/jpeg;base64,/9j/4AAQ...",
  "video_url": "https://www.youtube.com/watch?v=...",
  "timestamp": 125.5
}
```

**Response:**

```json
{
  "status": "success",
  "hotspots": [
    {
      "id": "product_1",
      "label": "Apple MacBook Pro 14-inch",
      "box_2d": [120, 80, 450, 320],
      "confidence": 0.95
    },
    {
      "id": "product_2",
      "label": "Sony WH-1000XM5 Headphones",
      "box_2d": [500, 200, 650, 350],
      "confidence": 0.88
    }
  ],
  "raw_analysis": "..."
}
```

### Hotspot Schema

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique identifier for the detected product |
| `label` | string | Human-readable product description |
| `box_2d` | array[int] | Bounding box `[ymin, xmin, ymax, xmax]` |
| `confidence` | float | Detection confidence (0-1) |

## ⚙️ Configuration

Environment variables (`.env`):

```bash
# Required
GOOGLE_API_KEY=your_gemini_api_key_here

# Optional
PORT=8000
```

## 🧠 How Detection Works

1. **Frame Capture**: The extension captures a video frame as base64 JPEG
2. **Context Enrichment**: Video URL and timestamp provide additional context
3. **Gemini Analysis**: The image is sent to Gemini 3 Flash with a structured prompt
4. **JSON Extraction**: Response is parsed into structured hotspot data
5. **Return**: Detected products are returned with bounding boxes

### Detection Prompt

```python
f"""
ACTION: Analyze the provided image and video context.
SEGMENT: Video timestamp around {timestamp}s

TASK: Identify all prominent commercial products, fashion items,
or decor visible in the frame.

FORMAT: Return a JSON list with:
- "id": unique_string
- "label": descriptive name
- "box_2d": [ymin, xmin, ymax, xmax]
- "confidence": float (0-1)
"""
```

## 🔧 Development

### Running Tests

```bash
pytest tests/
```

### Code Formatting

```bash
# Using black
black app/

# Using isort
isort app/
```

### Type Checking

```bash
mypy app/
```

## 📊 Performance

| Metric | Value |
|--------|-------|
| Average Response Time | < 2 seconds |
| Max Products per Frame | 10+ |
| Supported Image Formats | JPEG, PNG, WebP |

## 🔒 Security Notes

- API key is loaded from environment variables
- CORS is configured for development (adjust for production)
- No user data is stored permanently
- Images are processed in memory only

## 📚 Dependencies

- **FastAPI** - Modern async web framework
- **Pydantic** - Data validation and settings
- **google-generativeai** - Gemini API client
- **Pillow** - Image processing
- **uvicorn** - ASGI server

---

<p align="center">
  Part of the <a href="../README.md">ViShop</a> project
</p>
