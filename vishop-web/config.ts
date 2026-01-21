/**
 * ViShop Web Configuration
 * Centralized settings for the landing page.
 */

export const CONFIG = {
    // API URL for the AI Agent
    AGENT_URL: import.meta.env.VITE_AGENT_URL || "http://localhost:10004",

    // Demo Context: Information about the image shown in the StyleChat demo
    DEMO_CONTEXT: {
        productName: "Majolica Print Poplin Midi Dress",
        designer: "Dolce & Gabbana",
        description: "A stunning midi dress with a traditional Italian Majolica ceramic print in white and fuchsia/red tones.",
        imageUrl: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=800",
        emeraldImageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800", // Yellow/Emerald variant for demo
        dupeImageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800"  // Casual dupe
    },

    // Project Metadata
    REPOSITORY_URL: "https://github.com/ChristChad-mv/vi-shop",
    HACKATHON_NAME: "Google Gemini 3 Hackathon 2026"
};
