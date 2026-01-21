import { useState } from "react"
import "./popup.css"

function IndexPopup() {
  const [status, setStatus] = useState<"idle" | "scanning" | "success">("idle")

  const handleQuickScan = async () => {
    setStatus("scanning")

    // Send message to content script to trigger scan
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (tab.id) {
      chrome.tabs.sendMessage(tab.id, { action: "triggerScan" })
    }

    setTimeout(() => setStatus("success"), 1500)
  }

  return (
    <div className="popup-container">
      <header className="popup-header">
        <div className="popup-logo">🛍️</div>
        <h1 className="popup-title">ViShop</h1>
        <p className="popup-subtitle">The Shazam of Video Shopping</p>
      </header>

      <main className="popup-content">
        <button
          className="popup-scan-btn"
          onClick={handleQuickScan}
          disabled={status === "scanning"}
        >
          {status === "idle" && "🎯 Scan Current Frame"}
          {status === "scanning" && "🔄 Scanning..."}
          {status === "success" && "✅ Products Found!"}
        </button>

        <div className="popup-features">
          <div className="popup-feature">
            <span className="popup-feature-icon">👁️</span>
            <span>Detect products in videos</span>
          </div>
          <div className="popup-feature">
            <span className="popup-feature-icon">💰</span>
            <span>Find Original & Dupes</span>
          </div>
          <div className="popup-feature">
            <span className="popup-feature-icon">💬</span>
            <span>AI Style Assistant</span>
          </div>
        </div>
      </main>

      <footer className="popup-footer">
        <a href="https://vishop.ai" target="_blank" rel="noreferrer">
          vishop.ai
        </a>
      </footer>
    </div>
  )
}

export default IndexPopup
