import React, { useState, useRef, useEffect } from 'react';
import { IconSend, IconSparkles, IconSearch, IconZap, IconCheck, IconShoppingBag } from './Icons';
import { ChatMessage, Product } from '../types';
import { CONFIG } from '../config';

const SearchingIndicator = () => {
  const [step, setStep] = useState(0);
  const steps = [
    "Analyzing visual attributes...",
    "Scanning color palette 'Emerald'...",
    "Checking inventory across 500+ stores...",
    "Found the perfect match!"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-2xl rounded-bl-none animate-pulse max-w-[80%]">
      <div className="relative w-8 h-8 flex items-center justify-center flex-shrink-0">
        <div className="absolute inset-0 rounded-full border-2 border-t-cyber-cyan border-r-transparent border-b-cyber-purple border-l-transparent animate-spin" />
        <IconZap className="w-4 h-4 text-white" />
      </div>
      <div className="flex flex-col">
        <span className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyber-cyan to-cyber-purple">
          ViShop AI
        </span>
        <span className="text-xs text-gray-400">{steps[step]}</span>
      </div>
    </div>
  );
};


const StyleChat: React.FC = () => {
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [contextId, setContextId] = useState<string | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  const initialProduct: Product = {
    id: 'floral-dress',
    name: CONFIG.DEMO_CONTEXT.productName,
    price: 2450.00,
    image: CONFIG.DEMO_CONTEXT.imageUrl,
    type: 'Original',
    store: CONFIG.DEMO_CONTEXT.designer,
    matchScore: 100
  };

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: `I detected this look (the ${CONFIG.DEMO_CONTEXT.productName}) in the current frame. How can I help you with this style today?`,
      products: [initialProduct]
    }
  ]);

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    // Skip auto-scroll on initial mount
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (textOverride?: string) => {
    const text = textOverride || inputValue;
    if (!text.trim() || isTyping) return;

    // Add User Message
    const userMsg: ChatMessage = { id: Date.now().toString(), sender: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      // If first message, we inject visual context
      let finalPrompt = text;
      if (!contextId) {
        finalPrompt = `CONTEXT: I am looking at an image of a woman wearing a ${CONFIG.DEMO_CONTEXT.productName} by ${CONFIG.DEMO_CONTEXT.designer}. ${CONFIG.DEMO_CONTEXT.description}. My first question is: ${text}`;
      }

      const response = await fetch(`${CONFIG.AGENT_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: finalPrompt,
          context_id: contextId
        })
      });

      if (!response.ok) throw new Error("Agent busy");

      const data = await response.json();

      // Save context ID for continuity
      if (data.context_id) setContextId(data.context_id);

      let aiText = data.text || "I'm having trouble connecting to Gemini.";

      // Basic A2UI extraction
      if (aiText.includes("---a2ui_JSON---")) {
        aiText = aiText.split("---a2ui_JSON---")[0].trim();
      }

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: aiText,
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'ai',
        text: "Assistant offline. Make sure the AI Agent is running."
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <section id="style-chat" className="py-24 bg-[#08080a] relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute right-0 top-0 w-1/3 h-1/2 bg-gradient-to-bl from-cyber-cyan/5 to-transparent blur-[100px]" />
      <div className="absolute left-0 bottom-0 w-1/3 h-1/2 bg-gradient-to-tr from-cyber-purple/10 to-transparent blur-[100px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left Column: Text & Prompts */}
          <div className="order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyber-purple/10 border border-cyber-purple/20 mb-6">
              <IconSparkles className="w-4 h-4 text-cyber-purple" />
              <span className="text-xs font-bold text-cyber-purple uppercase tracking-widest">Interactive AI Stylist</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Ask for what <br /> you <span className="text-gradient">really want.</span>
            </h2>
            <p className="text-lg text-gray-400 mb-8">
              Don't just shop what's there. Use the Style Chat to refine your search.
              Change colors, find cheaper alternatives, or ask for sizing advice instantly.
            </p>

            <div className="space-y-4">
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">Try these prompts:</p>

              <button
                onClick={() => handleSend("Find it please in Emerald Green.. This clothe is great...")}
                className="w-full text-left flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-cyber-cyan/30 transition-all group"
              >
                <div className="w-10 h-10 rounded-full bg-green-900/50 flex items-center justify-center border border-green-500/30 group-hover:scale-110 transition-transform">
                  <div className="w-4 h-4 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                </div>
                <div>
                  <h4 className="font-bold text-white group-hover:text-cyber-cyan transition-colors">"Find it please in Emerald Green..."</h4>
                  <p className="text-xs text-gray-500">Find this clothe in a different color</p>
                </div>
                <IconSend className="w-4 h-4 text-gray-600 group-hover:text-cyber-cyan ml-auto transform group-hover:translate-x-1 transition-all" />
              </button>

              <button
                onClick={() => handleSend("Show me options under $50")}
                className="w-full text-left flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-cyber-cyan/30 transition-all group"
              >
                <div className="w-10 h-10 rounded-full bg-yellow-900/50 flex items-center justify-center border border-yellow-500/30 group-hover:scale-110 transition-transform">
                  <span className="text-yellow-500 font-bold">$</span>
                </div>
                <div>
                  <h4 className="font-bold text-white group-hover:text-cyber-cyan transition-colors">"Show me options under $50"</h4>
                  <p className="text-xs text-gray-500">Find the best dupes instantly</p>
                </div>
                <IconSend className="w-4 h-4 text-gray-600 group-hover:text-cyber-cyan ml-auto transform group-hover:translate-x-1 transition-all" />
              </button>
            </div>
          </div>

          {/* Right Column: Chat Interface */}
          <div className="order-1 lg:order-2 relative mx-auto w-full max-w-md bg-cyber-gray border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[700px] animate-float">
            {/* Chat Header */}
            <div className="p-4 border-b border-white/10 bg-[#151518]/95 backdrop-blur flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <div className="absolute inset-0 w-2 h-2 rounded-full bg-green-500 blur-sm animate-pulse" />
                </div>
                <span className="font-bold text-sm tracking-wide">ViShop Assistant</span>
              </div>
              <div className="flex gap-2">
                <div className="w-2 h-2 rounded-full bg-white/10" />
                <div className="w-2 h-2 rounded-full bg-white/10" />
              </div>
            </div>

            {/* Messages Area */}
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-5 space-y-6 bg-gradient-to-b from-[#0e0e10] to-[#050507]">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl p-4 shadow-lg ${msg.sender === 'user'
                    ? 'bg-gradient-to-br from-cyber-cyan/20 to-cyber-purple/20 border border-cyber-cyan/30 text-white rounded-br-none'
                    : 'bg-white/5 border border-white/10 text-gray-200 rounded-bl-none'
                    }`}>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                  </div>

                  {/* Product Card Attachment (Vertical Design) */}
                  {msg.products && (
                    <div className="mt-3 w-[70%] bg-[#1A1A1E] rounded-xl border border-white/10 hover:border-cyber-cyan/40 transition-all cursor-pointer group shadow-2xl overflow-hidden">
                      {/* Product Image */}
                      <div className="relative aspect-[3/4] w-full overflow-hidden">
                        <img
                          src={msg.products[0].image}
                          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                          alt="Product"
                        />
                        {/* Visual Match Badge for Dupes */}
                        {msg.products[0].type === 'Dupe' && (
                          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-2 py-1 rounded-full border border-white/10 flex items-center gap-1.5">
                            <IconCheck className="w-3 h-3 text-green-400" />
                            <span className="text-[10px] text-green-400 font-bold uppercase tracking-wide">94% Match</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1E] via-transparent to-transparent opacity-60" />
                      </div>

                      {/* Product Details */}
                      <div className="p-4 relative">
                        <div className="absolute -top-6 right-3 bg-white/10 hover:bg-cyber-cyan hover:text-black text-white p-2 rounded-full backdrop-blur-md border border-white/10 transition-all shadow-lg">
                          <IconSearch className="w-4 h-4" />
                        </div>

                        <div className="mb-1">
                          <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">
                            by {msg.products[0].store}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-white mb-2 leading-tight">
                          {msg.products[0].name}
                        </h4>

                        <div className="flex items-center gap-2 mb-4">
                          <span className="text-lg font-bold text-cyber-cyan">
                            ${msg.products[0].price}
                          </span>
                          {msg.products[0].type === 'Dupe' && (
                            <span className="text-xs text-gray-600 line-through">
                              $2,450.00
                            </span>
                          )}
                        </div>

                        <button className="w-full py-2.5 rounded-lg bg-white text-black font-bold text-sm hover:bg-gray-200 transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                          <span>Buy Now</span>
                          <IconShoppingBag className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                  <span className="text-[10px] text-gray-600 mt-2 px-1">
                    {msg.sender === 'ai' ? 'ViShop AI' : 'You'} • Now
                  </span>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start w-full">
                  <SearchingIndicator />
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-[#151518] border-t border-white/10 z-10">
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-cyber-cyan to-cyber-purple rounded-xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask for specific styles, colors, or prices..."
                  className="relative w-full bg-[#0A0A0C] border border-white/10 rounded-xl py-3.5 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-white/20 transition-all placeholder-gray-600 shadow-inner"
                />
                <button
                  onClick={() => handleSend()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-gradient-to-r from-cyber-cyan to-cyber-purple rounded-lg text-white shadow-lg hover:shadow-cyan-500/20 hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!inputValue.trim()}
                >
                  <IconSend className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StyleChat;