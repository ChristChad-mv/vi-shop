import React from 'react';

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  type: 'Original' | 'Dupe';
  store: string;
  matchScore: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  products?: Product[];
}

export interface FeatureCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  colSpan?: string;
  highlight?: boolean;
}