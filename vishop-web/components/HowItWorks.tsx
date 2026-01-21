import React from 'react';
import { IconPause, IconScan, IconShoppingBag } from './Icons';

const Step = ({ number, title, description, icon }: { number: string; title: string; description: string; icon: React.ReactNode }) => (
  <div className="relative flex flex-col items-center text-center p-6 glass-card rounded-2xl group hover:-translate-y-2 transition-transform duration-300">
    <div className="absolute -top-4 -right-4 w-12 h-12 bg-cyber-surface rounded-full border border-white/10 flex items-center justify-center text-xl font-bold text-cyber-purple shadow-lg z-20">
      {number}
    </div>
    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyber-gray to-black border border-white/10 flex items-center justify-center mb-6 group-hover:border-cyber-cyan/50 transition-colors shadow-[0_0_20px_rgba(0,0,0,0.5)]">
      <div className="text-white group-hover:text-cyber-cyan transition-colors transform group-hover:scale-110 duration-300">
        {icon}
      </div>
    </div>
    <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
    <p className="text-sm text-gray-400">{description}</p>
    
    {/* Decorative blur */}
    <div className="absolute inset-0 bg-cyber-cyan/5 blur-xl rounded-2xl -z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
  </div>
);

const HowItWorks: React.FC = () => {
  return (
    <section id="how-it-works" className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div className="max-w-lg">
                <h2 className="text-3xl md:text-5xl font-bold mb-4">How <span className="text-cyber-cyan">ViShop</span> Works</h2>
                <p className="text-gray-400">Three simple steps to own the look you love.</p>
            </div>
            <div className="hidden md:block h-px flex-1 bg-gradient-to-r from-white/10 to-transparent ml-8 mb-4"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Step 
            number="1"
            title="Pause"
            description="Hit pause on any moment that inspires you. ViShop sits quietly in your browser until you need it."
            icon={<IconPause className="w-8 h-8" />}
          />
          <Step 
            number="2"
            title="Detect"
            description="Our Gemini AI vision layer scans the frame, identifying clothing, furniture, and gadgets in milliseconds."
            icon={<IconScan className="w-8 h-8" />}
          />
          <Step 
            number="3"
            title="Own"
            description="Instantly see product cards. Choose the original luxury item or a highly-rated affordable dupe."
            icon={<IconShoppingBag className="w-8 h-8" />}
          />
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;