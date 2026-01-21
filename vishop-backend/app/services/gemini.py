import base64
import io
import google.generativeai as genai
from PIL import Image
from app.core.config import settings
from app.schemas.scan import Hotspot
import json
from typing import Optional

class GeminiService:
    def __init__(self):
        genai.configure(api_key=settings.GOOGLE_API_KEY)
        # Using the latest experimental flash model
        self.model_flash = genai.GenerativeModel('gemini-3-flash-preview')

    async def scan_frame(self, image_base64: Optional[str] = None, video_url: Optional[str] = None, timestamp: Optional[float] = None):
        inputs = []
        
        if video_url and timestamp:
            start_m, start_s = divmod(int(max(0, timestamp - 5)), 60)
            end_m, end_s = divmod(int(timestamp + 5), 60)
            range_str = f"{start_m:02d}:{start_s:02d} to {end_m:02d}:{end_s:02d}"
            
            # AUTHORITATIVE VIDEO ANALYSIS PROMPT
            prompt = f"""
            ACTION: Access and analyze the YouTube video at {video_url}.
            SEGMENT: Watch exactly from {range_str} (around the {int(timestamp)}s mark).
            
            TASK: Identify all prominent commercial products, fashion items, or decor visible in this 10-second sequence.
            FORMAT: Return a JSON list. Each object must have:
            - "id": unique_string
            - "label": descriptive name (ex: "Large silver coffee machine")
            - "box_2d": [ymin, xmin, ymax, xmax] (coordinates for the item at {int(timestamp)}s)
            - "confidence": float (0-1)
            
            Return ONLY valid JSON.
            """
            inputs.append(prompt)
        
        if image_base64:
            header, encoded = image_base64.split(",", 1) if "," in image_base64 else (None, image_base64)
            image_data = base64.b64decode(encoded)
            image = Image.open(io.BytesIO(image_data))
            if not inputs: # If no URL prompt, add basic image prompt
                inputs.append("Detect products in this image. Format as JSON list with id, label, box_2d [ymin, xmin, ymax, xmax], and confidence.")
            inputs.append(image)

        response = self.model_flash.generate_content(
            inputs, 
            generation_config={"response_mime_type": "application/json"}
        )
        
        try:
            data = json.loads(response.text)
            hotspots = [Hotspot(**item) for item in data]
            return hotspots, response.text
        except Exception as e:
            print(f"Error parsing Gemini response: {e}")
            return [], response.text

gemini_service = GeminiService()
