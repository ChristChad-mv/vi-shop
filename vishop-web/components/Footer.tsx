import React from 'react';
import { IconShoppingBag } from './Icons';

const Footer: React.FC = () => {
  return (
    <footer className="bg-black border-t border-white/5 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyber-cyan to-cyber-purple flex items-center justify-center">
                <IconShoppingBag className="text-white w-5 h-5" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">ViShop</span>
            </div>
            <p className="text-gray-500 max-w-sm mb-6">
              The AI-powered shopping assistant that transforms your entertainment into a personalized boutique.
            </p>
            <div className="flex gap-4">
                {/* Social placeholders */}
                <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center hover:bg-white/10 cursor-pointer transition-colors">
                    <span className="text-xs font-bold text-gray-400">X</span>
                </div>
                <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center hover:bg-white/10 cursor-pointer transition-colors">
                    <span className="text-xs font-bold text-gray-400">In</span>
                </div>
                <div className="w-8 h-8 rounded bg-white/5 flex items-center justify-center hover:bg-white/10 cursor-pointer transition-colors">
                    <span className="text-xs font-bold text-gray-400">Yt</span>
                </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold text-white mb-6">Product</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><a href="#" className="hover:text-cyber-cyan transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-cyber-cyan transition-colors">Integrations</a></li>
              <li><a href="#" className="hover:text-cyber-cyan transition-colors">Privacy</a></li>
              <li><a href="#" className="hover:text-cyber-cyan transition-colors">Pricing</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-6">Company</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><a href="#" className="hover:text-cyber-cyan transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-cyber-cyan transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-cyber-cyan transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-cyber-cyan transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-600 text-sm">© 2025 ViShop AI Inc. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-gray-600">
             <a href="#" className="hover:text-white transition-colors">Terms</a>
             <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;