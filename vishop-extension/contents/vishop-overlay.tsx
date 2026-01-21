import cssText from "data-text:~style.css"
import type { PlasmoCSConfig } from "plasmo"
import { useEffect, useState, useRef } from "react"
import { CONFIG, logger } from "../config"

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
}

const ViShopOverlay = () => {
  const [isPaused, setIsPaused] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [videoFound, setVideoFound] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [overlayStyle, setOverlayStyle] = useState<React.CSSProperties>({
    position: 'absolute',
    pointerEvents: 'none',
    zIndex: 2147483647,
    display: 'none'
  })

  const videoRef = useRef<HTMLVideoElement | null>(null)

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
          transition: 'all 0.15s ease-out'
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
        video.onpause = () => { setIsPaused(true); updatePosition(); }
        video.onplay = () => { setIsPaused(false); setError(null); }
        resizeObserver = new ResizeObserver(() => updatePosition())
        resizeObserver.observe(video)
        updatePosition()
        logger.log("Video player detected and attached")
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
    const ctx = canvas.getContext("2d")
    if (!ctx) return null
    ctx.drawImage(video, 0, 0)
    return canvas.toDataURL("image/jpeg", 0.8)
  }

  const handleScan = async () => {
    if (isScanning) return
    logger.log("Starting Scene Scan...")
    setIsScanning(true)
    setError(null)

    // 1. Storage Sync
    chrome.storage.local.set({ isScanning: true, currentHotspots: [] })
    chrome.runtime.sendMessage({ action: "openSidePanel", loading: true })

    try {
      const video = videoRef.current || document.querySelector("video")
      const timestamp = video ? video.currentTime : 0

      // 2. Capture Visual Context
      const image = await captureFrame()
      if (!image) throw new Error("Frame capture failed")

      // 3. Request Analysis via Background Proxy
      const response = await chrome.runtime.sendMessage({
        action: "analyzeImage",
        payload: {
          image: image,
          url: window.location.href,
          timestamp: timestamp
        }
      })

      if (!response?.success) throw new Error(response?.error || "Analysis failed")
      logger.log("Analysis success")

    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error"
      logger.error("Scan Error:", msg)
      setError(`Error: ${msg}`)
      chrome.storage.local.set({ isScanning: false })
    } finally {
      setIsScanning(false)
    }
  }

  if (!videoFound) return null

  return (
    <div className="vishop-container" style={overlayStyle}>
      {/* 1. Brand Overlay Border */}
      {isPaused && (
        <div style={{
          position: 'absolute',
          inset: 0,
          border: isScanning ? '4px solid #00D1FF' : '2px solid rgba(189, 0, 255, 0.4)',
          backgroundColor: isScanning ? 'rgba(0, 209, 255, 0.05)' : 'rgba(189, 0, 255, 0.05)',
          pointerEvents: 'none',
          boxSizing: 'border-box',
          borderRadius: '4px',
          transition: 'all 0.4s ease'
        }} />
      )}

      {/* 2. Floating Action Controls */}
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
          gap: '12px'
        }}>
          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.9)',
              color: 'white',
              fontSize: '11px',
              padding: '4px 12px',
              borderRadius: '6px',
              backdropFilter: 'blur(10px)'
            }}>
              {error}
            </div>
          )}

          <button
            onClick={(e) => { e.stopPropagation(); handleScan(); }}
            disabled={isScanning}
            style={{
              pointerEvents: 'auto',
              background: isScanning
                ? 'linear-gradient(135deg, rgba(0, 209, 255, 0.4), rgba(189, 0, 255, 0.4))'
                : 'rgba(0, 0, 0, 0.8)',
              backdropFilter: 'blur(12px)',
              color: 'white',
              padding: '12px 32px',
              borderRadius: '100px',
              fontSize: '14px',
              fontWeight: 800,
              letterSpacing: '0.8px',
              boxShadow: isScanning
                ? '0 0 30px rgba(0, 209, 255, 0.5)'
                : '0 10px 40px rgba(0, 0, 0, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              cursor: isScanning ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              textTransform: 'uppercase'
            }}
            onMouseEnter={(e) => {
              if (!isScanning) {
                e.currentTarget.style.background = 'linear-gradient(135deg, #00D1FF, #BD00FF)';
                e.currentTarget.style.transform = 'scale(1.08) translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 15px 30px rgba(0, 209, 255, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isScanning) {
                e.currentTarget.style.background = 'rgba(0, 0, 0, 0.8)';
                e.currentTarget.style.transform = 'scale(1) translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 40px rgba(0, 0, 0, 0.6)';
              }
            }}
          >
            {isScanning ? (
              <>
                <div style={{
                  width: '14px', height: '14px',
                  border: '2px solid #00D1FF', borderTopColor: 'transparent',
                  borderRadius: '50%', animation: 'spin 0.8s linear infinite'
                }}></div>
                <span>Gemini analyzing...</span>
              </>
            ) : (
              <>
                <span style={{ fontSize: '18px', color: '#00D1FF' }}>✦</span>
                <span>Scan with ViShop</span>
              </>
            )}
          </button>

          <div style={{
            color: 'rgba(255, 255, 255, 0.6)',
            fontSize: '10px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Powered by Gemini 3.0 & A2A
          </div>
        </div>
      )}
    </div>
  )
}

export default ViShopOverlay
