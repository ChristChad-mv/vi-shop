import { useEffect, useState, useRef } from "react"
import "./sidepanel.css"
import "./components/A2UIEngine.css"
import { A2UIEngine } from "./components/A2UIEngine"
import { MarkdownMessage } from "./components/MarkdownMessage"
import { useA2A } from "./hooks/useA2A"

interface Product {
    id: string
    label: string
    box_2d: number[]
    confidence: number
}

interface Message {
    role: "user" | "assistant"
    content: string
}

function SidePanel() {
    const [hotspots, setHotspots] = useState<Product[]>([])
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
    const [loading, setLoading] = useState(true)
    const [isScanning, setIsScanning] = useState(false) // NEW: Track scanning state
    const [view, setView] = useState<"list" | "chat">("list")
    const [messages, setMessages] = useState<Message[]>([])
    const [inputValue, setInputValue] = useState("")
    const [isTyping, setIsTyping] = useState(false)

    const chatEndRef = useRef<HTMLDivElement>(null)
    const agent = useA2A()

    useEffect(() => {
        // Initial load
        chrome.storage.local.get(["currentHotspots", "currentProduct", "isScanning"], (data) => {
            if (data.currentHotspots) {
                setHotspots(data.currentHotspots)
            }
            if (data.currentProduct) {
                setSelectedProduct(data.currentProduct)
            }
            if (data.isScanning) {
                setIsScanning(true)
            }
            setLoading(false)
        })

        // Listen for updates from scan
        chrome.storage.onChanged.addListener((changes) => {
            if (changes.isScanning) {
                setIsScanning(changes.isScanning.newValue)
                if (changes.isScanning.newValue) {
                    // Clear old data when starting new scan
                    setHotspots([])
                    setSelectedProduct(null)
                    setMessages([])
                    agent.resetContext()
                }
            }
            if (changes.currentHotspots) {
                setHotspots(changes.currentHotspots.newValue)
                setView("list")
                setSelectedProduct(null)
                setIsScanning(false)
            }
        })
    }, [])

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const handleSelectProduct = (p: Product) => {
        setSelectedProduct(p)
        setView("chat")
        // Clear previous A2UI messages before new request
        agent.resetContext()
        setMessages([])

        // Handover to the Commerce Agent with a descriptive prompt
        agent.sendMessage(`I want to see more details and buy this product: ${p.label}`).then(responseText => {
            if (responseText) {
                setMessages([{ role: "assistant", content: responseText }]);
            }
        });
    }

    const handleSendMessage = async () => {
        if (!inputValue.trim() || !selectedProduct) return

        const userMsg: Message = { role: "user", content: inputValue }
        setMessages(prev => [...prev, userMsg])
        setInputValue("")
        setIsTyping(true)

        const responseText = await agent.sendMessage(inputValue);
        if (responseText) {
            setMessages(prev => [...prev, { role: "assistant", content: responseText }]);
        }
        setIsTyping(false);
    }

    // Loading state
    if (loading) return (
        <div className="sp-container sp-loading">
            <div className="sp-spinner" />
        </div>
    )

    // Scanning state - NEW: Beautiful scanning animation
    if (isScanning) {
        return (
            <div className="sp-container sp-scanning">
                <div className="scanning-animation">
                    <div className="scan-ring"></div>
                    <div className="scan-ring delay-1"></div>
                    <div className="scan-ring delay-2"></div>
                    <div className="scan-icon">🔍</div>
                </div>
                <h2 className="scanning-title">Gemini is Analyzing...</h2>
                <p className="scanning-subtitle">Detecting products in your video scene</p>
                <div className="scanning-dots">
                    <span></span><span></span><span></span>
                </div>
            </div>
        )
    }

    // Empty state
    if (hotspots.length === 0) {
        return (
            <div className="sp-container sp-empty">
                <div className="sp-icon">✨</div>
                <h2>ViShop x Gemini 3</h2>
                <p>Scan any video scene to discover products instantly using multimodal AI.</p>
            </div>
        )
    }

    return (
        <div className="sp-container">
            <header className="sp-header">
                <h1>Discovery Results</h1>
                <div className="results-count">{hotspots.length} items detected</div>
            </header>

            {view === "list" ? (
                <div className="sp-list-view">
                    {hotspots.map((p, index) => (
                        <div
                            key={p.id}
                            className="sp-list-item"
                            style={{ animationDelay: `${index * 0.05}s` }}
                            onClick={() => handleSelectProduct(p)}
                        >
                            <div className="item-icon">
                                {p.label.toLowerCase().includes('shirt') || p.label.toLowerCase().includes('top') ? '👕' :
                                    p.label.toLowerCase().includes('bag') || p.label.toLowerCase().includes('suitcase') ? '💼' :
                                        p.label.toLowerCase().includes('camera') ? '📷' :
                                            p.label.toLowerCase().includes('bottle') || p.label.toLowerCase().includes('juice') ? '🍹' :
                                                p.label.toLowerCase().includes('supplement') || p.label.toLowerCase().includes('vitamin') ? '💊' :
                                                    p.label.toLowerCase().includes('glass') ? '🪟' :
                                                        p.label.toLowerCase().includes('chair') || p.label.toLowerCase().includes('table') ? '🛋️' : '🛍️'}
                            </div>
                            <div className="item-details">
                                <div className="item-name">{p.label}</div>
                                <div className="item-meta">
                                    <span>✨</span> Match: {(p.confidence * 100).toFixed(0)}%
                                </div>
                            </div>
                            <div className="item-arrow">→</div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="sp-chat-container">
                    <div className="sp-chat-header">
                        <button className="sp-back-btn" onClick={() => { setView("list"); agent.resetContext(); }}>←</button>
                        <span>{selectedProduct?.label}</span>
                    </div>

                    {/* SINGLE SCROLLABLE CONTENT AREA - Messages + A2UI together */}
                    <div className="sp-chat-content">
                        {/* Text messages */}
                        <div className="sp-messages-inline">
                            {messages.map((msg, i) => (
                                <div key={i} className={`${msg.role}-msg`}>
                                    {msg.role === 'assistant' ? (
                                        <MarkdownMessage content={msg.content} />
                                    ) : (
                                        msg.content
                                    )}
                                </div>
                            ))}

                            {/* Loading indicator */}
                            {agent.isCommunicating && (
                                <div className="assistant-msg agent-thinking">
                                    <div className="thinking-indicator">
                                        <div className="thinking-dot"></div>
                                        <div className="thinking-dot"></div>
                                        <div className="thinking-dot"></div>
                                    </div>
                                    <span className="thinking-text">
                                        {messages.length === 0
                                            ? "Searching for the best deals online..."
                                            : "Gemini is researching..."}
                                    </span>
                                </div>
                            )}

                            {isTyping && !agent.isCommunicating && (
                                <div className="assistant-msg typing">
                                    <div className="thinking-indicator">
                                        <div className="thinking-dot"></div>
                                        <div className="thinking-dot"></div>
                                        <div className="thinking-dot"></div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* A2UI Components - INSIDE the scrollable area */}
                        {agent.a2uiMessages.length > 0 && (
                            <div className="sp-agent-surface-inline">
                                <A2UIEngine
                                    messages={agent.a2uiMessages}
                                    onAction={agent.dispatchAction}
                                />
                            </div>
                        )}

                        {/* Scroll anchor */}
                        <div ref={chatEndRef} />
                    </div>

                    {/* Fixed input area at bottom */}
                    <div className="sp-input-area">
                        <input
                            type="text"
                            placeholder="Ask about price, alternatives..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                            disabled={agent.isCommunicating}
                        />
                        <button onClick={handleSendMessage} disabled={agent.isCommunicating}>
                            {agent.isCommunicating ? "..." : "🚀"}
                        </button>
                    </div>
                </div>
            )}

            <footer className="low-branding">
                Powered by Gemini 3 & A2UI Protocol
            </footer>
        </div>
    )
}

export default SidePanel
