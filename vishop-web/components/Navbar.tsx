import React, { useState, useEffect } from 'react';
import { IconShoppingBag } from './Icons';

const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-cyber-dark/80 backdrop-blur-md border-b border-white/5 py-4' : 'py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <img src="/logo.jpeg" alt="ViShop Logo" className="h-10 w-auto rounded-lg" />
          <span className="text-2xl font-bold tracking-tight text-white hidden sm:block">ViShop</span>
        </div>

        <div className="hidden md:flex items-center space-x-8">
          <a href="#features" className="text-gray-400 hover:text-white transition-colors text-sm font-medium">Features</a>
          <a href="#how-it-works" className="text-gray-400 hover:text-white transition-colors text-sm font-medium">How it works</a>
          <a href="#style-chat" className="text-gray-400 hover:text-white transition-colors text-sm font-medium">Style Chat</a>
        </div>

        <button
          onClick={() => window.open('https://github.com/ChristChad-mv/vi-shop', '_blank')}
          className="hidden md:block px-5 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-white text-sm font-medium transition-all hover:border-cyber-cyan/50 hover:shadow-[0_0_15px_rgba(0,209,255,0.2)]"
        >
          Get Extension
        </button>
      </div>
    </nav>
  );
};

export default Navbar;