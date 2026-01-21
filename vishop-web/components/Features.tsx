import React from 'react';
import { IconCheck, IconGlobe, IconLock, IconScan, IconTag, IconZap } from './Icons';
import { FeatureCardProps } from '../types';

const FeatureCard: React.FC<FeatureCardProps> = ({ title, description, icon, colSpan = "col-span-1", highlight = false }) => (
  <div className={`${colSpan} group relative rounded-2xl border border-white/10 bg-white/5 p-8 transition-all duration-300 hover:border-cyber-cyan/30 hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden`}>
    {highlight && (
      <div className="absolute inset-0 bg-gradient-to-br from-cyber-cyan/10 to-cyber-purple/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    )}
    <div className="relative z-10">
      <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${highlight ? 'bg-gradient-to-br from-cyber-cyan to-cyber-purple text-white' : 'bg-white/10 text-cyber-cyan'} shadow-lg`}>
        {icon}
      </div>
      <h3 className="mb-2 text-xl font-bold text-white group-hover:text-cyber-cyan transition-colors">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{description}</p>
    </div>
  </div>
);

const Features: React.FC = () => {
  return (
    <section id="features" className="py-24 bg-cyber-dark relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            Shopping, <span className="text-gradient">Reimagined.</span>
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Experience the future of e-commerce directly within your entertainment stream.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureCard 
            title="Original vs. Dupe"
            description="Our Gemini-powered engine finds the exact match and 5+ affordable alternatives instantly. Toggle between luxury and budget with one click."
            icon={<IconTag />}
            colSpan="md:col-span-2"
            highlight={true}
          />
          <FeatureCard 
            title="Privacy First"
            description="We respect your data. All frame analysis is processed with privacy-preserving localized protocols."
            icon={<IconLock />}
          />
          <FeatureCard 
            title="Universal Compatibility"
            description="Works seamlessly on YouTube, Netflix, TikTok, Prime Video, and Twitch."
            icon={<IconGlobe />}
          />
          <FeatureCard 
            title="Instant Web Reasoning"
            description="Real-time stock checking, size availability, and coupon application across 500+ stores."
            icon={<IconZap />}
            colSpan="md:col-span-2"
          />
        </div>
      </div>
    </section>
  );
};

export default Features;