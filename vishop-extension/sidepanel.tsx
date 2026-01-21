import { useEffect, useState, useRef } from "react"
import "./sidepanel.css"
import "./components/A2UIEngine.css"
import { A2UIEngine } from "./components/A2UIEngine"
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
    const [view, setView] = useState<"list" | "chat">("list")
    const [messages, setMessages] = useState<Message[]>([])
    const [inputValue, setInputValue] = useState("")
    const [isTyping, setIsTyping] = useState(false)

    const chatEndRef = useRef<HTMLDivElement>(null)
    const agent = useA2A()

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
            { role: "assistant", content: `I'm consulting the **ViShop Commerce Expert** for the ${p.label}...` }
        ])

        // Handover to the Commerce Agent with a descriptive prompt
        agent.sendMessage(`I want to see more details and buy this product: ${p.label}`).then(responseText => {
            if (responseText) {
                setMessages(prev => [...prev, { role: "assistant", content: responseText }]);
            }
        });

    }

    const handleSendMessage = async () => {
        if (!inputValue.trim() || !selectedProduct) return

        const userMsg: Message = { role: "user", content: inputValue }
        setMessages(prev => [...prev, userMsg])
        setInputValue("")
        setIsTyping(true)

        // Redirect to agent
        const responseText = await agent.sendMessage(inputValue);
        if (responseText) {
            setMessages(prev => [...prev, { role: "assistant", content: responseText }]);
        }
        setIsTyping(false);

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

                    <div className="sp-agent-surface">
                        <A2UIEngine
                            messages={agent.a2uiMessages}
                            onAction={agent.dispatchAction}
                        />
                    </div>

                    <div className="sp-messages">
                        {messages.map((msg, i) => (
                            <div key={i} className={`${msg.role}-msg`}>
                                {msg.content}
                            </div>
                        ))}
                        {(isTyping || agent.isCommunicating) && (
                            <div className="assistant-msg typing">
                                {agent.isCommunicating ? "Connecting to Commerce Expert..." : "Gemini is thinking..."}
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    <div className="sp-input-area">
                        <input
                            type="text"
                            placeholder="Ask the expert..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        />
                        <button onClick={handleSendMessage}>🚀</button>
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

