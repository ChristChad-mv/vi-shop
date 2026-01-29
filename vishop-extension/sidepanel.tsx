import { useEffect, useState, useRef } from "react"
import { A2UIEngine } from "./components/A2UIEngine"
import { MarkdownMessage } from "./components/MarkdownMessage"
import { Checkout } from "./components/Checkout"
import { PaymentSelector } from "./components/PaymentSelector"
import { CheckoutForm } from "./components/CheckoutForm"
import { useA2A } from "./hooks/useA2A"
import { logger } from "./config"
import "./sidepanel.css"
import "./components/A2UIEngine.css"
import "./components/Checkout.css"
import "./components/PaymentSelector.css"
import "./components/CheckoutForm.css"

interface Product {
    id: string
    label: string
    box_2d: number[]
    confidence: number
}

interface Message {
    role: "user" | "assistant"
    content: string
    a2ui?: any[]       // Optional A2UI messages snapshot
    checkout?: any     // Optional Checkout data snapshot
}

const ProductIcon: React.FC<{ label: string }> = ({ label }) => {
    const l = label.toLowerCase();
    if (l.includes('shirt') || l.includes('top') || l.includes('dress')) return <span>👕</span>;
    if (l.includes('bag') || l.includes('case')) return <span>💼</span>;
    if (l.includes('camera') || l.includes('tech')) return <span>📷</span>;
    if (l.includes('bottle') || l.includes('drink')) return <span>🍹</span>;
    if (l.includes('vitamin') || l.includes('pill')) return <span>💊</span>;
    if (l.includes('chair') || l.includes('couch')) return <span>🛋️</span>;
    if (l.includes('shoe') || l.includes('sneaker')) return <span>👟</span>;
    if (l.includes('watch') || l.includes('jewelry')) return <span>⌚</span>;
    return <span>🛍️</span>;
};

function SidePanel() {
    const [hotspots, setHotspots] = useState<Product[]>([])
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
    const [loading, setLoading] = useState(true)
    const [isScanning, setIsScanning] = useState(false)
    const [view, setView] = useState<"list" | "chat">("list")
    const [messages, setMessages] = useState<Message[]>([])
    const [inputValue, setInputValue] = useState("")
    const [lastImage, setLastImage] = useState<string | null>(null)

    const chatEndRef = useRef<HTMLDivElement>(null)
    const agent = useA2A()

    useEffect(() => {
        // Init State
        chrome.storage.local.get(["currentHotspots", "currentProduct", "isScanning", "lastCapturedImage"], (data) => {
            if (data.currentHotspots) setHotspots(data.currentHotspots);
            if (data.currentProduct) setSelectedProduct(data.currentProduct);
            if (data.isScanning) setIsScanning(true);
            if (data.lastCapturedImage) setLastImage(data.lastCapturedImage);
            setLoading(false);
        });

        // Listen for store updates
        const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
            if (changes.isScanning) {
                setIsScanning(changes.isScanning.newValue);
                if (changes.isScanning.newValue) {
                    setHotspots([]);
                    setSelectedProduct(null);
                    setMessages([]);
                    setLastImage(null);
                    agent.resetContext();
                }
            }
            if (changes.currentHotspots) {
                setHotspots(changes.currentHotspots.newValue);
                setView("list");
                setIsScanning(false);
            }
            if (changes.lastCapturedImage) {
                setLastImage(changes.lastCapturedImage.newValue);
            }
        };

        chrome.storage.onChanged.addListener(handleStorageChange);
        return () => chrome.storage.onChanged.removeListener(handleStorageChange);
    }, []);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, agent.isCommunicating]);

    const handleSelectProduct = async (p: Product) => {
        setSelectedProduct(p);
        setView("chat");
        agent.resetContext();
        setMessages([]);

        const response = await agent.sendMessage(`Analyze this product in detail: ${p.label}`, lastImage);
        if (response) {
            setMessages([{
                role: "assistant",
                content: response.text,
                a2ui: response.a2ui,
                checkout: response.checkout
            }]);
        }
    }

    const handleSendMessage = async (textOverride?: string) => {
        const text = textOverride || inputValue.trim();
        if (!text || !selectedProduct || agent.isCommunicating) return;

        setMessages(prev => [...prev, { role: "user", content: text }]);
        setInputValue("");

        const response = await agent.sendMessage(text, lastImage);
        if (response) {
            setMessages(prev => [...prev, {
                role: "assistant",
                content: response.text,
                a2ui: response.a2ui,
                checkout: response.checkout
            }]);
        }
    }

    if (loading) return <div className="sp-container sp-loading"><div className="sp-spinner" /></div>;

    if (isScanning) return (
        <div className="sp-container sp-scanning">
            <div className="scanning-animation">
                <div className="scan-ring"></div>
                <div className="scan-ring delay-1"></div>
                <div className="scan-ring delay-2"></div>
                <div className="scan-icon">🔍</div>
            </div>
            <h2 className="scanning-title">Gemini is Analyzing...</h2>
            <p className="scanning-subtitle">Detecting products in your video scene</p>
            <div className="scanning-dots"><span></span><span></span><span></span></div>
        </div>
    );

    if (hotspots.length === 0) return (
        <div className="sp-container sp-empty">
            <img src={require("url:./assets/logo.jpeg")} alt="ViShop Logo" style={{ width: '120px', marginBottom: '24px', borderRadius: '12px' }} />
            <h2>ViShop x Gemini 3</h2>
            <p>Scan any video scene to discover products instantly using multimodal AI.</p>
        </div>
    );

    return (
        <div className="sp-container">
            <header className="sp-header">
                <div className="sp-logo-area">
                    <img src={require("url:./assets/logo.jpeg")} alt="Logo" className="sp-header-logo" />
                    <h1>Discovery Results</h1>
                </div>
                <div className="results-count">{hotspots.length} items detected</div>
            </header>

            {view === "list" ? (
                <div className="sp-list-layout">
                    {lastImage && (
                        <div className="sp-hero-container">
                            <img src={lastImage} alt="Scanned Scene" className="sp-hero-img" />
                            <div className="sp-hero-overlay"></div>
                        </div>
                    )}

                    <div className="sp-list-view">
                        {hotspots.map((p, index) => (
                            <div key={p.id} className="sp-list-item" style={{ animationDelay: `${index * 0.05}s` }} onClick={() => handleSelectProduct(p)}>
                                <div className="item-icon"><ProductIcon label={p.label} /></div>
                                <div className="item-details">
                                    <div className="item-name">{p.label}</div>
                                    <div className="item-meta"><span>✨</span> Match: {(p.confidence * 100).toFixed(0)}%</div>
                                </div>
                                <div className="item-arrow">→</div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="sp-chat-container">
                    <div className="sp-chat-header">
                        <button className="sp-back-btn" onClick={() => { setView("list"); agent.resetContext(); }}>←</button>
                        <span className="truncate">{selectedProduct?.label}</span>
                    </div>

                    <div className="sp-chat-content">
                        {messages.map((msg, i) => (
                            <div key={i} className={`${msg.role}-msg-container`}>
                                <div className={`${msg.role}-msg`}>
                                    {msg.role === 'assistant' ? <MarkdownMessage content={msg.content} /> : msg.content}
                                </div>

                                {msg.role === 'assistant' && msg.a2ui && msg.a2ui.length > 0 && (
                                    <div className="sp-agent-surface-inline thread-card">
                                        <A2UIEngine messages={msg.a2ui} onAction={agent.dispatchAction} />
                                    </div>
                                )}

                                {msg.role === 'assistant' && msg.checkout && (() => {
                                    const text = msg.content.toLowerCase();
                                    // Detect if agent is EXPLICITLY asking for shipping/email info
                                    const isAskingForInfo = (text.includes('email') || text.includes('shipping') || text.includes('address') || text.includes('details')) && msg.checkout.status === 'incomplete';

                                    // Detect if agent is EXPLICITLY asking for payment choice
                                    const isAskingForPayment = (text.includes('payment') || text.includes('card') || text.includes('method')) && msg.checkout.status === 'ready_for_complete';

                                    const hasCardSelected = !!msg.checkout.payment?.selected_instrument_id;

                                    return (
                                        <div className="thread-card">
                                            <Checkout
                                                checkout={msg.checkout}
                                                // Only hide buttons if the form or card list is ACTIVELY being shown
                                                hideActions={isAskingForInfo || (isAskingForPayment && !hasCardSelected)}
                                                onProceedToPayment={() => handleSendMessage("I want to proceed to checkout")}
                                                onConfirmPayment={() => handleSendMessage("Confirm my purchase")}
                                            />

                                            {/* Step 2: Show Integrated Form ONLY if agent is asking for details */}
                                            {isAskingForInfo && (
                                                <CheckoutForm
                                                    onSubmit={(data) => handleSendMessage(`My shipping details are: ${data.first_name} ${data.last_name}, ${data.email}, ${data.street_address}, ${data.city}, ${data.region}, ${data.postal_code}`)}
                                                />
                                            )}

                                            {/* Step 3: Show Payment Selector ONLY if agent is asking for payment and none selected */}
                                            {isAskingForPayment && !hasCardSelected && msg.checkout.payment?.instruments && (
                                                <PaymentSelector
                                                    instruments={msg.checkout.payment.instruments}
                                                    onSelect={(id) => handleSendMessage(`I select payment method ${id}`)}
                                                />
                                            )}
                                        </div>
                                    );
                                })()}
                            </div>
                        ))}

                        {agent.isCommunicating && (
                            <div className="assistant-msg agent-thinking">
                                <div className="thinking-indicator">
                                    <div className="thinking-dot"></div><div className="thinking-dot"></div><div className="thinking-dot"></div>
                                </div>
                                <span className="thinking-text">Gemini is researching...</span>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    <div className="sp-input-area">
                        <input
                            type="text"
                            placeholder="Ask about price, alternatives..."
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                            disabled={agent.isCommunicating}
                        />
                        <button
                            onClick={() => handleSendMessage()}
                            disabled={agent.isCommunicating}
                        >
                            {agent.isCommunicating ? "⌛" : "🚀"}
                        </button>
                    </div>
                </div>
            )}
            <footer className="low-branding">
                <a href="http://localhost:5173" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
                    Powered by Gemini 3 & A2UI Protocol • <span style={{ color: '#00D1FF', fontWeight: 600 }}>Explore Website</span>
                </a>
            </footer>
        </div>
    )
}

export default SidePanel

