import { useEffect, useState, useRef } from "react"
import "./sidepanel.css"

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
    const [view, setView] = useState<"list" | "chat">("list")
    const [messages, setMessages] = useState<Message[]>([])
    const [inputValue, setInputValue] = useState("")
    const [isTyping, setIsTyping] = useState(false)

    const chatEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        // Initial load
        chrome.storage.local.get(["currentHotspots", "currentProduct"], (data) => {
            if (data.currentHotspots) {
                setHotspots(data.currentHotspots)
            }
            if (data.currentProduct) {
                setSelectedProduct(data.currentProduct)
            }
            setLoading(false)
        })

        // Listen for updates from scan
        chrome.storage.onChanged.addListener((changes) => {
            if (changes.currentHotspots) {
                setHotspots(changes.currentHotspots.newValue)
                setView("list") // Switch to list view when new results arrive
                setSelectedProduct(null)
            }
        })
    }, [])

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const handleSelectProduct = (p: Product) => {
        setSelectedProduct(p)
        setView("chat")
        setMessages([
            { role: "assistant", content: `I've found information about the **${p.label}**. How can I help you discover or purchase it?` }
        ])
    }

    const handleSendMessage = async () => {
        if (!inputValue.trim() || !selectedProduct) return

        const userMsg: Message = { role: "user", content: inputValue }
        setMessages(prev => [...prev, userMsg])
        setInputValue("")
        setIsTyping(true)

        try {
            const response = await fetch("http://localhost:8000/api/v1/chat/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    product_name: selectedProduct.label,
                    message: inputValue,
                    history: messages
                })
            })
            const data = await response.json()
            const assistantMsg: Message = { role: "assistant", content: data.reply }
            setMessages(prev => [...prev, assistantMsg])
        } catch (error) {
            console.error("Chat error:", error)
        } finally {
            setIsTyping(false)
        }
    }

    if (loading) return (
        <div className="sp-container sp-loading">
            <div className="sp-spinner" />
        </div>
    )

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
                <div className="results-count">{hotspots.length} items detected in sequence</div>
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
                        <button className="sp-back-btn" onClick={() => setView("list")}>←</button>
                        <span>{selectedProduct?.label}</span>
                    </div>

                    <div className="sp-product-mini-card">
                        <div className="sp-actions-row">
                            <button className="sp-btn-ucp" onClick={() => alert("UCP Checkout initialized...")}>
                                ⚡ Buy Now
                            </button>
                        </div>
                    </div>

                    <div className="sp-messages">
                        {messages.map((msg, i) => (
                            <div key={i} className={`${msg.role}-msg`}>
                                {msg.content}
                            </div>
                        ))}
                        {isTyping && (
                            <div className="assistant-msg typing">
                                Gemini is analyzing the product...
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    <div className="sp-input-area">
                        <input
                            type="text"
                            placeholder="Ask Gemini anything..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        />
                        <button onClick={handleSendMessage}>🚀</button>
                    </div>
                </div>
            )}

            <footer className="low-branding">
                Gemini 3 Vision Engine
            </footer>
        </div>
    )
}

export default SidePanel
