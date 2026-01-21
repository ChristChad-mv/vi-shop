// Background service worker for ViShop extension

export { }

// Listen for extension installation
chrome.runtime.onInstalled.addListener(() => {
    console.log("ViShop extension installed!")
})

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "openSidePanel") {
        console.log("Background: Action -> Opening Side Panel")

        // If it's a new scan, show loading in the panel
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
                console.error("Background: Failed to open side panel", err)
            })
        }
    }

    if (message.action === "productFound") {
        // Store product data for side panel
        chrome.storage.local.set({
            currentProduct: message.product,
            timestamp: Date.now()
        })
    }

    if (message.action === "analyzeImage") {
        // Proxy the API call through background script to avoid CSP issues
        const analyze = async () => {
            try {
                console.log("Background: Analyzing image...")
                const response = await fetch("http://localhost:8000/api/v1/scan/", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        image_base64: message.payload.image || null,
                        video_url: message.payload.url,
                        timestamp: message.payload.timestamp
                    })
                })
                const data = await response.json()
                // Store first product if found
                if (data.hotspots && data.hotspots.length > 0) {
                    chrome.storage.local.set({
                        currentHotspots: data.hotspots,
                        currentProduct: data.hotspots[0], // Set first one as default selected
                        timestamp: Date.now()
                    })
                }
                sendResponse({ success: true, data })
            } catch (error) {
                console.error("Background: Analysis failed", error)
                sendResponse({ success: false, error: error.toString() })
            }
        }
        analyze()
        return true // Keep channel open for async response
    }

    return true
})

// Enable side panel on supported pages
chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
    if (!tab.url) return

    const supportedSites = [
        "youtube.com",
        "netflix.com",
        "tiktok.com"
    ]

    const isSupported = supportedSites.some(site => tab.url?.includes(site))

    await chrome.sidePanel.setOptions({
        tabId,
        path: isSupported ? "sidepanel.html" : undefined,
        enabled: isSupported
    })
})
