from fastapi import APIRouter, HTTPException
from app.schemas.scan import ScanRequest, ScanResponse
from app.services.gemini import gemini_service

router = APIRouter()

@router.post("/", response_model=ScanResponse)
async def scan_image(request: ScanRequest):
    """
    Scan a video frame for product hotspots.
    """
    try:
        hotspots, raw_response = await gemini_service.scan_frame(
            image_base64=request.image_base64,
            video_url=request.video_url,
            timestamp=request.timestamp
        )
        return ScanResponse(
            status="success",
            hotspots=hotspots,
            raw_analysis=raw_response
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
