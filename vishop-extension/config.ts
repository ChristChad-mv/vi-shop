/**
 * ViShop Extension Configuration
 * Centralized settings for the extension.
 */

const IS_DEV = true; // Set to false for production

export const CONFIG = {
    // API Endpoints
    BACKEND_URL: IS_DEV ? "http://localhost:8000/api/v1/scan/" : "https://api.vishop.ai/v1/scan/",
    AGENT_BASE_URL: IS_DEV ? "http://localhost:10004" : "https://agent.vishop.ai",

    // Communication Settings
    AGENT_ID: "vishop_agent",

    // Supported Sites
    SUPPORTED_SITES: [
        "youtube.com",
        "netflix.com",
        "tiktok.com"
    ],

    // Extension Metadata
    VERSION: "0.0.1",
    LOG_PREFIX: "[ViShop]"
};

/**
 * Utility for safe logging
 */
export const logger = {
    log: (...args: any[]) => IS_DEV && console.log(CONFIG.LOG_PREFIX, ...args),
    warn: (...args: any[]) => IS_DEV && console.warn(CONFIG.LOG_PREFIX, ...args),
    error: (...args: any[]) => console.error(CONFIG.LOG_PREFIX, ...args),
};

/**
 * Security: URL Validator
 * Ensures links opened by the extension are safe.
 */
export const isValidUrl = (url: string): boolean => {
    try {
        const parsed = new URL(url);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
};
