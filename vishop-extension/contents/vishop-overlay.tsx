import cssText from "data-text:~style.css"
import type { PlasmoCSConfig } from "plasmo"
import { useEffect, useState, useRef } from "react"

export const config: PlasmoCSConfig = {
  matches: ["https://www.youtube.com/*", "https://*.youtube.com/*"],
  all_frames: true
}

// Target the most stable video container for YouTube
export const getInlineAnchor = async () => {
  const findAnchor = (): Element | null => {
    return document.querySelector(".html5-video-player") ||
      document.querySelector("#movie_player") ||
      document.querySelector("video")?.parentElement || null
  }

  return new Promise<Element>((resolve) => {
    const check = () => {
      const el = findAnchor()
      if (el) resolve(el)
      else setTimeout(check, 100)
    }
    check()
  })
}

export const getShadowHostId = () => "vishop-overlay-host"

export const getStyle = () => {
  const style = document.createElement("style")
  style.textContent = cssText
  return style
}

interface Hotspot {
  id: string
  label: string
  box_2d: number[]
  confidence: number
  ucp_id?: string // Integration of Universal Catalog Protocol
}

const ViShopOverlay = () => {
  const [isPaused, setIsPaused] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [hotspots, setHotspots] = useState<Hotspot[]>([])
  const [videoFound, setVideoFound] = useState(false)
  const [overlayStyle, setOverlayStyle] = useState<React.CSSProperties>({
    position: 'absolute',
    pointerEvents: 'none',
    zIndex: 2147483647,
    display: 'none'
  })

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let resizeObserver: ResizeObserver | null = null
    let activeVideo: HTMLVideoElement | null = null

    const updatePosition = () => {
      const video = document.querySelector("video")
      const anchor = document.querySelector(".html5-video-player") ||
        document.querySelector("#movie_player")

      if (video && anchor) {
        const videoRect = video.getBoundingClientRect()
        const anchorRect = anchor.getBoundingClientRect()

        setOverlayStyle({
          position: 'absolute',
          top: `${videoRect.top - anchorRect.top}px`,
          left: `${videoRect.left - anchorRect.left}px`,
          width: `${videoRect.width}px`,
          height: `${videoRect.height}px`,
          pointerEvents: 'none',
          zIndex: 2147483647,
          display: 'block',
          transition: 'all 0.1s ease-out' // Smooth adjustment
        })

        if (!videoFound) setVideoFound(true)
        if (video.paused !== isPaused) setIsPaused(video.paused)
        videoRef.current = video
      }
    }

    const interval = setInterval(() => {
      const video = document.querySelector("video")
      if (video && video !== activeVideo) {
        activeVideo = video

        // Listen to native events for state
        video.onpause = () => { setIsPaused(true); updatePosition(); }
        video.onplay = () => { setIsPaused(false); setHotspots([]); }

        // Resize observer for perfect "Pixel-Perfect" tracking
        resizeObserver = new ResizeObserver(() => updatePosition())
        resizeObserver.observe(video)
        updatePosition()
      }
    }, 1000)

    return () => {
      clearInterval(interval)
      if (resizeObserver) resizeObserver.disconnect()
    }
  }, [videoFound, isPaused])

  const captureFrame = async (): Promise<string | null> => {
    const video = videoRef.current || document.querySelector("video")
    if (!video) return null
    const canvas = document.createElement("canvas")
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext("2d")?.drawImage(video, 0, 0)
    return canvas.toDataURL("image/jpeg", 0.8)
  }

  const handleScan = async () => {
    console.log("ViShop: Starting Temporal Scene Scan with Visual Context (UCP Ready)...")
    setIsScanning(true)
    setHotspots([])

    // 1. IMMEDIATELY open side panel and set scanning state
    chrome.storage.local.set({ isScanning: true, currentHotspots: [] })
    chrome.runtime.sendMessage({ action: "openSidePanel", loading: true })

    try {
      const video = videoRef.current || document.querySelector("video")
      const timestamp = video ? video.currentTime : 0
      const url = window.location.href

      // 2. CAPTURE the actual frame (Eliminate hallucinations)
      const image = await captureFrame()
      console.log(`ViShop: Sequence captured at ${timestamp}s. Sending to Gemini...`)

      const response = await chrome.runtime.sendMessage({
        action: "analyzeImage",
        payload: {
          image: image, // Visual context
          url: url,     // Video context
          timestamp: timestamp,
          range: 10
        }
      })

      if (response?.success && response.data.hotspots) {
        console.log("ViShop: Analysis Success!", response.data.hotspots)
        setHotspots(response.data.hotspots)
      } else {
        console.error("ViShop: Scan failed or returned no data", response)
      }
    } catch (e) {
      console.error("ViShop Scan Error", e)
    } finally {
      setIsScanning(false)
      chrome.storage.local.set({ isScanning: false })
    }
  }

  if (!videoFound) return null

  return (
    <div className="vishop-container" style={overlayStyle} ref={containerRef}>
      {/* 1. Purple Precision Border (Pause Only) */}
      {isPaused && (
        <div style={{
          position: 'absolute',
          inset: 0,
          border: '4px solid #ad66ea',
          backgroundColor: 'rgba(173, 102, 234, 0.1)',
          pointerEvents: 'none',
          boxSizing: 'border-box',
          borderRadius: '4px',
          animation: 'vishop-fade-in 0.3s ease-out'
        }} />
      )}

      {/* 2. Elegant Floating Scan Button (Pause Only) */}
      {isPaused && (
        <div style={{
          position: 'absolute',
          bottom: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          pointerEvents: 'none',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px'
        }}>
          <button
            onClick={(e) => { e.stopPropagation(); handleScan(); }}
            disabled={isScanning}
            style={{
              pointerEvents: 'auto',
              background: isScanning
                ? 'rgba(99, 102, 241, 0.3)'
                : 'rgba(0, 0, 0, 0.75)',
              backdropFilter: 'blur(12px)',
              color: 'white',
              padding: '10px 20px',
              borderRadius: '100px',
              fontSize: '13px',
              fontWeight: 600,
              letterSpacing: '0.3px',
              boxShadow: isScanning
                ? '0 0 30px rgba(99, 102, 241, 0.5)'
                : '0 8px 32px rgba(0, 0, 0, 0.4)',
              border: isScanning
                ? '1px solid rgba(99, 102, 241, 0.5)'
                : '1px solid rgba(255, 255, 255, 0.15)',
              cursor: isScanning ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            }}
            onMouseEnter={(e) => {
              if (!isScanning) {
                e.currentTarget.style.background = 'rgba(99, 102, 241, 0.9)';
                e.currentTarget.style.transform = 'scale(1.05)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isScanning) {
                e.currentTarget.style.background = 'rgba(0, 0, 0, 0.75)';
                e.currentTarget.style.transform = 'scale(1)';
              }
            }}
          >
            {isScanning ? (
              <>
                <span style={{
                  animation: 'spin 1s linear infinite',
                  display: 'inline-block'
                }}>⟳</span>
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <span style={{ fontSize: '14px' }}>✦</span>
                <span>Scan Scene</span>
              </>
            )}
          </button>
          <div style={{
            color: 'rgba(255, 255, 255, 0.6)',
            fontSize: '10px',
            fontWeight: 500,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            textShadow: '0 1px 3px rgba(0,0,0,0.8)'
          }}>
            ViShop • Gemini 3
          </div>
        </div>
      )}

      {/* Shop Now button removed as requested */}
    </div>
  )
}

export default ViShopOverlay
