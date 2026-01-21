# 🌐 ViShop Web - Product Landing Page

> **High-fidelity promotional landing page for the ViShop ecosystem**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-5.0-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)

## 📋 Overview

ViShop Web is a modern, high-performance landing page designed to showcase the capabilities of the ViShop browser extension and AI agent. It features a "cyber-dark" aesthetic that matches the official branding and provides an interactive preview of the product experience.

## ✨ Key Features

- 🎭 **Interactive Hero** - Browser mockup with animated hotspots and extension side panel preview.
- 🚀 **Feature Showcases** - Detailed breakdown of AI detection and A2A capabilities.
- 💬 **Style Chat Preview** - Mockup of the conversational commerce experience.
- 🛠️ **How It Works** - Step-by-step visual guide to using the extension.
- 📱 **Responsive Design** - Fully optimized for mobile, tablet, and desktop.
- 🎨 **Glassmorphism UI** - Modern aesthetic using backdrop blurs and neon gradients.

## 🏗️ Technical Stack

- **Framework**: React 19
- **Styling**: Tailwind CSS (Custom configuration)
- **Icons**: Lucide-inspired custom SVG components
- **Build Tool**: Vite
- **Deployment**: Optimized for static hosting (Vercel, Netlify, GitHub Pages)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Navigate to the web directory
cd vishop-web

# Install dependencies
npm install

# Start development server
npm run dev
```

The site will be available at `http://localhost:5173`.

## 📁 Project Structure

```text
vishop-web/
├── components/          # React components
│   ├── Hero.tsx         # Main landing section
│   ├── Features.tsx     # Feature highlights
│   ├── StyleChat.tsx    # AI Chat preview
│   └── ...
├── types.ts             # TypeScript interfaces
├── vite.config.ts       # Vite configuration
└── tailwind.config.ts   # Custom theme & colors
```

## 🎨 Design Tokens

- **Cyber Dark**: `#050507` (Deep space background)
- **Cyber Cyan**: `#00D1FF` (Primary action color)
- **Cyber Purple**: `#BD00FF` (Accent brand color)
- **Neon Gradient**: Linear from Cyan to Purple

---

<p align="center">
  Part of the <a href="../README.md">ViShop</a> project
</p>
