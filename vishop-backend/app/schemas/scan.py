from pydantic import BaseModel
from typing import List, Optional

class ScanRequest(BaseModel):
    image_base64: Optional[str] = None
    video_url: str
    timestamp: Optional[float] = None

class Hotspot(BaseModel):
    id: str
    label: str
    box_2d: List[int]  # [ymin, xmin, ymax, xmax]
    confidence: float

class ScanResponse(BaseModel):
    status: str
    hotspots: List[Hotspot]
    raw_analysis: Optional[str] = None
