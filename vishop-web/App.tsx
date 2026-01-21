import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import HowItWorks from './components/HowItWorks';
import StyleChat from './components/StyleChat';
import Footer from './components/Footer';

function App() {
  return (
    <div className="min-h-screen bg-cyber-dark text-white selection:bg-cyber-cyan/30 selection:text-white">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <StyleChat />
      </main>
      <Footer />
    </div>
  );
}

export default App;