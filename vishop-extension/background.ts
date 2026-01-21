import { CONFIG, logger } from "./config"

// Listen for extension installation
chrome.runtime.onInstalled.addListener(() => {
    logger.log("Extension installed!")
})

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    // 1. Open Side Panel request
    if (message.action === "openSidePanel") {
        logger.log("Action -> Opening Side Panel")

        if (message.loading) {
            chrome.storage.local.set({ currentProduct: null })
        } else if (message.product) {
            chrome.storage.local.set({
                currentProduct: message.product,
                timestamp: Date.now()
            })
        }

        if (sender.tab?.id) {
            chrome.sidePanel.open({ tabId: sender.tab.id }).catch(err => {
                logger.error("Failed to open side panel", err)
            })
        }
    }

    // 2. Image Analysis Proxy
    if (message.action === "analyzeImage") {
        const analyze = async () => {
            try {
                logger.log("Analyzing image frame...")
                const response = await fetch(CONFIG.BACKEND_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        image_base64: message.payload.image || null,
                        video_url: message.payload.url,
                        timestamp: message.payload.timestamp
                    })
                })

                if (!response.ok) throw new Error(`Backend returned ${response.status}`)

                const data = await response.json()

                // Persistence
                if (data.hotspots && data.hotspots.length > 0) {
                    chrome.storage.local.set({
                        currentHotspots: data.hotspots,
                        currentProduct: data.hotspots[0],
                        lastCapturedImage: message.payload.image, // Store the image!
                        timestamp: Date.now()
                    })
                }

                sendResponse({ success: true, data })
            } catch (error) {
                logger.error("Analysis failed", error)
                chrome.storage.local.set({ isScanning: false })
                sendResponse({ success: false, error: error instanceof Error ? error.message : "Network error" })
            }
        }
        analyze()
        return true // Async response
    }

    return true
})

// Enable side panel only on supported sites
chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
    if (!tab.url) return

    const isSupported = CONFIG.SUPPORTED_SITES.some(site => tab.url?.includes(site))

    await chrome.sidePanel.setOptions({
        tabId,
        path: isSupported ? "sidepanel.html" : undefined,
        enabled: isSupported
    }).catch(() => { /* Silent fail in some Chrome contexts */ })
})
