from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI(title="ViShop Orchestrator API")

class ScanRequest(BaseModel):
    image_base64: str
    video_url: Optional[str] = None
    timestamp: Optional[float] = None

class Hotspot(BaseModel):
    id: str
    label: str
    box_2d: List[int] # [ymin, xmin, ymax, xmax]
    confidence: float

@app.get("/")
async def root():
    return {"message": "ViShop Backend is running"}

@app.post("/scan")
async def scan_frame(request: ScanRequest):
    """
    Endpoint for initial radar scan using Gemini 3 Flash.
    Returns detected objects with bounding boxes.
    """
    # TODO: Integrate with Gemini 3 Flash API
    return {"status": "success", "hotspots": []}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
