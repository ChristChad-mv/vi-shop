import { useState, useCallback, useRef } from 'react';
import { CONFIG, logger, isValidUrl } from '../config';

/**
 * useA2A Hook
 * Manages communication with the ADK Commerce Agent.
 */

export function useA2A() {
    const [a2uiMessages, setA2uiMessages] = useState<any[]>([]);
    const [agentResponseText, setAgentResponseText] = useState<string | null>(null);
    const [isCommunicating, setIsCommunicating] = useState(false);

    // Context ID for conversation continuity
    const contextIdRef = useRef<string | null>(null);

    /**
     * Primary method: Send message via simplified /chat endpoint
     */
    const sendMessage = useCallback(async (text: string): Promise<string | null> => {
        setIsCommunicating(true);
        logger.log("Sending message to agent:", text);

        try {
            const response = await fetch(`${CONFIG.AGENT_BASE_URL}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    text: text,
                    context_id: contextIdRef.current
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Agent error ${response.status}: ${errorText}`);
            }

            const data = await response.json();

            // Session management
            if (data.context_id) {
                contextIdRef.current = data.context_id;
            }

            const rawText = data.text || "";

            // Robust A2UI Extraction
            if (rawText.includes("---a2ui_JSON---")) {
                const parts = rawText.split("---a2ui_JSON---");
                const textPart = parts[0].trim();
                const jsonPart = parts[1].trim();

                try {
                    const a2uiJson = JSON.parse(jsonPart);
                    setA2uiMessages(Array.isArray(a2uiJson) ? a2uiJson : [a2uiJson]);
                    setAgentResponseText(textPart);
                    return textPart || "Results found!";
                } catch (e) {
                    logger.warn("A2UI Parse Error:", e);
                    setAgentResponseText(rawText);
                    return rawText;
                }
            }

            setAgentResponseText(rawText);
            return rawText;

        } catch (error) {
            logger.error("Communication error:", error);
            const errorMsg = error instanceof Error ? error.message : "Network error";
            return `Assistant error: ${errorMsg}. Please ensure the agent is running on port 10004.`;
        } finally {
            setIsCommunicating(false);
        }
    }, []);

    /**
     * Dispatch A2UI action (Security-focused)
     */
    const dispatchAction = useCallback(async (action: any) => {
        logger.log("Dispatching A2UI action:", action);

        // Security: open_url check
        if (action.name === 'open_url') {
            const urlContext = action.context?.find((c: any) => c.key === 'url');
            const url = urlContext?.value?.literalString || urlContext?.value;

            if (url && isValidUrl(url)) {
                window.open(url, '_blank', 'noopener,noreferrer');
            } else {
                logger.warn("Security: Blocked invalid/unsafe URL:", url);
            }
            return;
        }

        // Action Handover: Send specific actions back to agent
        await sendMessage(`USER ACTION PERMISSION: Execute ${action.name} with params ${JSON.stringify(action.context)}`);
    }, [sendMessage]);

    /**
     * Reset the conversation
     */
    const resetContext = useCallback(() => {
        contextIdRef.current = null;
        setA2uiMessages([]);
        setAgentResponseText(null);
        logger.log("Conversation context reset");
    }, []);

    return {
        a2uiMessages,
        agentResponseText,
        isCommunicating,
        contextId: contextIdRef.current,
        sendMessage,
        dispatchAction,
        resetContext,
    };
}
