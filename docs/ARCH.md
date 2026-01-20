# ViShop Architecture Overview

## Data Flow

1. **Capture**: Extension captures video frame -> Send to Backend.
2. **Radar (Fast)**: Backend sends frame to Gemini 3 Flash -> Get Bounding Boxes (Hotspots).
3. **Display**: Extension renders hotspots via Shadow DOM overlay.
4. **Deep Dive (Smart)**: User clicks hotspot -> Chat opens -> Backend sends request to Agent (Gemini 3 Pro).
5. **Reasoning**: Agent uses Tools (Search/Shopping) to find products.
6. **Response**: Agent sends A2UI JSON payload -> Extension renders product cards.

## Tech Stack

- **Frontend**: React, Plasmo, Tailwind CSS.
- **UI Protocol**: A2UI.
- **Backend**: FastAPI (Python), Redis (Session Memory).
- **Intelligence**: Google Gemini 3 (Flash & Pro), ADK.
