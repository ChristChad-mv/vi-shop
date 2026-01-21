import React, { useEffect, useState } from 'react';
import { IconPlay, IconSearch, IconSparkles, IconTag } from './Icons';
import { Product } from '../types';

const MockProductCard: React.FC<{ product: Product; index: number }> = ({ product, index }) => (
  <div
    className={`p-3 rounded-lg bg-white/5 border border-white/10 mb-3 flex gap-3 items-center transform transition-all duration-500 hover:bg-white/10 hover:border-cyber-cyan/30 cursor-pointer group animate-float`}
    style={{ animationDelay: `${index * 0.2}s` }}
  >
    <img src={product.image} alt={product.name} className="w-16 h-16 rounded-md object-cover" />
    <div className="flex-1 min-w-0">
      <div className="flex justify-between items-start">
        <p className="text-sm font-medium text-white truncate group-hover:text-cyber-cyan transition-colors">{product.name}</p>
        <span className={`text-[10px] px-1.5 py-0.5 rounded ${product.type === 'Original' ? 'bg-cyber-purple/20 text-cyber-purple' : 'bg-green-500/20 text-green-400'}`}>
          {product.type}
        </span>
      </div>
      <p className="text-xs text-gray-400 mt-1">{product.store}</p>
      <div className="flex items-center gap-2 mt-1">
        <span className="text-sm font-bold text-white">${product.price}</span>
        {product.originalPrice && (
          <span className="text-xs text-gray-500 line-through">${product.originalPrice}</span>
        )}
      </div>
    </div>
  </div>
);

const Hero: React.FC = () => {
  const [showHotspots, setShowHotspots] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowHotspots(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const demoProducts: Product[] = [
    {
      id: '1',
      name: 'Oversized Bomber Jacket',
      price: 1290,
      image: 'https://picsum.photos/seed/jacket/200/200',
      type: 'Original',
      store: 'Balenciaga',
      matchScore: 98
    },
    {
      id: '2',
      name: 'Vintage Aviator Shades',
      price: 24.99,
      originalPrice: 250,
      image: 'https://picsum.photos/seed/glasses/200/200',
      type: 'Dupe',
      store: 'ASOS',
      matchScore: 95
    }
  ];

  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-cyber-purple/20 rounded-full blur-[120px] -z-10" />
      <div className="absolute top-20 right-0 w-[800px] h-[600px] bg-cyber-cyan/10 rounded-full blur-[100px] -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-8 animate-fade-in-up">
          <IconSparkles className="w-4 h-4 text-cyber-cyan" />
          <span className="text-xs font-medium text-gray-300">Powered by Gemini 3.0 Vision</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6 leading-tight">
          Turn Every Frame Into <br />
          <span className="text-gradient">Your Personal Boutique.</span>
        </h1>

        <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          ViShop identifies everything you see on screen. Pause. Scan. Shop.
          Find the original or the perfect dupe in seconds.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <button
            onClick={() => window.open('https://github.com/ChristChad-mv/vi-shop', '_blank')}
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-cyber-cyan to-cyber-purple text-white font-bold text-lg shadow-[0_0_20px_rgba(189,0,255,0.4)] hover:shadow-[0_0_40px_rgba(0,209,255,0.7)] hover:scale-105 transition-all duration-300 flex items-center gap-2 group"
          >
            <IconSearch className="w-5 h-5 group-hover:rotate-12 transition-transform" />
            Install Extension (Hackathon PoC)
          </button>
          <a href="#how-it-works" className="px-8 py-4 rounded-xl glass text-white font-medium hover:bg-white/10 transition-all flex items-center gap-2">
            <IconPlay className="w-5 h-5" />
            See How it Works
          </a>
        </div>

        {/* Browser Mockup */}
        <div className="relative mx-auto max-w-5xl rounded-xl border border-white/10 bg-gray-900/50 shadow-2xl backdrop-blur-sm overflow-hidden group">
          {/* Browser Header */}
          <div className="h-10 bg-[#1a1a1e] border-b border-white/5 flex items-center px-4 gap-2">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-500/80" />
            </div>
            <div className="flex-1 mx-4">
              <div className="bg-[#0a0a0a] h-6 rounded-md w-full max-w-lg mx-auto flex items-center px-3 text-xs text-gray-500 font-mono">
                youtube.com/watch?v=fashion-week-2025
              </div>
            </div>
          </div>

          <div className="relative aspect-video bg-black flex">
            {/* Main Video Area */}
            <div className="flex-1 relative overflow-hidden">
              <img
                src="https://picsum.photos/seed/fashion4/1200/800"
                alt="Video Frame"
                className="w-full h-full object-cover opacity-80"
              />

              {/* Play Button Overlay (Pause State) */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-16 h-16 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-white/10">
                  <IconPlay className="w-8 h-8 text-white ml-1" />
                </div>
              </div>

              {/* Hotspots */}
              {showHotspots && (
                <>
                  <div className="absolute top-[30%] left-[45%] group cursor-pointer">
                    <div className="w-6 h-6 rounded-full bg-cyber-cyan/50 animate-ping absolute" />
                    <div className="w-6 h-6 rounded-full bg-cyber-cyan border-2 border-white shadow-[0_0_15px_rgba(0,209,255,0.8)] relative z-10 flex items-center justify-center">
                      <IconTag className="w-3 h-3 text-black" />
                    </div>
                    {/* Tooltip */}
                    <div className="absolute left-8 top-0 bg-black/80 backdrop-blur text-white text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                      Bomber Jacket
                    </div>
                  </div>

                  <div className="absolute top-[20%] left-[52%] group cursor-pointer" style={{ animationDelay: '0.5s' }}>
                    <div className="w-5 h-5 rounded-full bg-cyber-purple/50 animate-ping absolute" />
                    <div className="w-5 h-5 rounded-full bg-cyber-purple border-2 border-white shadow-[0_0_15px_rgba(189,0,255,0.8)] relative z-10 flex items-center justify-center">
                      <IconTag className="w-3 h-3 text-white" />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Sidebar Overlay (Extension UI) */}
            <div className={`w-80 border-l border-white/10 bg-cyber-gray/95 backdrop-blur-xl flex flex-col transition-transform duration-700 ease-out transform ${showHotspots ? 'translate-x-0' : 'translate-x-full'}`}>
              <div className="p-4 border-b border-white/5 flex justify-between items-center">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <IconSparkles className="text-cyber-cyan w-4 h-4" />
                  ViShop Detect
                </h3>
                <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-gray-400">Beta</span>
              </div>

              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                <div className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-2">Detected Items</div>
                {demoProducts.map((p, i) => (
                  <MockProductCard key={p.id} product={p} index={i} />
                ))}

                <div className="mt-6 p-3 rounded-lg bg-gradient-to-br from-cyber-cyan/10 to-cyber-purple/10 border border-cyber-cyan/20">
                  <p className="text-xs text-gray-300 mb-2">Want to find something specific?</p>
                  <div className="flex gap-2">
                    <input type="text" placeholder="Find these in red..." className="w-full bg-black/30 border border-white/10 rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:border-cyber-cyan/50" disabled />
                    <button className="bg-cyber-cyan text-black rounded px-2 py-1 flex items-center justify-center hover:bg-cyan-400">
                      <IconSearch className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;