import { useState, useCallback, useRef } from 'react';

/**
 * useA2A Hook
 * Manages communication with the ADK Commerce Agent.
 * 
 * This hook provides two communication methods:
 * 1. Simple /chat endpoint (recommended for React clients)
 * 2. Full A2A JSON-RPC protocol (/a2a/vishop_agent/rpc)
 */

const AGENT_BASE_URL = "http://localhost:10004";

export function useA2A() {
    const [a2uiMessages, setA2uiMessages] = useState<any[]>([]);
    const [agentResponseText, setAgentResponseText] = useState<string | null>(null);
    const [isCommunicating, setIsCommunicating] = useState(false);

    // Context ID for conversation continuity
    const contextIdRef = useRef<string | null>(null);

    /**
     * Primary method: Send message via simplified /chat endpoint
     * This is easier to use and handles session management automatically.
     */
    const sendMessage = useCallback(async (text: string): Promise<string | null> => {
        setIsCommunicating(true);
        console.log("ViShop: Sending message to agent...", text);

        try {
            const response = await fetch(`${AGENT_BASE_URL}/chat`, {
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
                console.error("Agent error response:", response.status, errorText);
                throw new Error(`Agent returned ${response.status}: ${errorText}`);
            }

            const data = await response.json();
            console.log("ViShop: Agent response:", data);

            // Save context ID for conversation continuity
            if (data.context_id) {
                contextIdRef.current = data.context_id;
            }

            // Process the response
            const responseText = data.text || "";
            setAgentResponseText(responseText);

            // Check if response contains A2UI data (delimited by ---a2ui_JSON---)
            if (responseText.includes("---a2ui_JSON---")) {
                const parts = responseText.split("---a2ui_JSON---");
                const textPart = parts[0].trim();

                try {
                    const a2uiJson = JSON.parse(parts[1].trim());
                    console.log("ViShop: Parsed A2UI messages:", a2uiJson);
                    setA2uiMessages(Array.isArray(a2uiJson) ? a2uiJson : [a2uiJson]);
                    return textPart || "Product information found!";
                } catch (parseError) {
                    console.warn("Could not parse A2UI JSON:", parseError);
                    return responseText;
                }
            }

            return responseText || "Agent is processing...";

        } catch (error) {
            console.error("ViShop communication error:", error);
            return `Error communicating with agent: ${error}`;
        } finally {
            setIsCommunicating(false);
        }
    }, []);


    /**
     * Alternative method: Full A2A JSON-RPC protocol
     * Use this if you need full A2A protocol compliance with task polling.
     */
    const sendMessageA2A = useCallback(async (text: string): Promise<string | null> => {
        setIsCommunicating(true);
        try {
            console.log("A2A: Sending message via JSON-RPC...", text);

            const messageId = crypto.randomUUID();
            const requestId = crypto.randomUUID();

            const response = await fetch(`${AGENT_BASE_URL}/a2a/vishop_agent/rpc`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    jsonrpc: "2.0",
                    method: "message/send",
                    params: {
                        message: {
                            messageId: messageId,
                            contextId: contextIdRef.current,
                            role: "user",
                            parts: [{ kind: "text", text }],
                            kind: "message"
                        }
                    },
                    id: requestId
                })
            });

            let data = await response.json();
            console.log("A2A: Received response:", data);

            if (data.error) {
                console.error("A2A Error:", data.error);
                return `Agent error: ${data.error.message || JSON.stringify(data.error)}`;
            }

            let result = data.result;

            // Save context ID from response
            if (result?.contextId) {
                contextIdRef.current = result.contextId;
            }

            // Handle Task Polling if needed
            if (result?.kind === "task" &&
                (result.status?.state === "RUNNING" || result.status?.state === "QUEUED")) {

                const taskId = result.id;
                console.log("A2A: Task is running, polling...", taskId);

                let attempts = 0;
                const maxAttempts = 30; // 45 seconds max (30 * 1.5s)

                while (attempts < maxAttempts) {
                    await new Promise(resolve => setTimeout(resolve, 1500));
                    attempts++;

                    const taskResponse = await fetch(`${AGENT_BASE_URL}/a2a/vishop_agent/rpc`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            jsonrpc: "2.0",
                            method: "tasks/get",
                            params: { id: taskId },
                            id: crypto.randomUUID()
                        })
                    });

                    const taskData = await taskResponse.json();
                    console.log("A2A: Poll attempt", attempts, taskData);

                    if (taskData.result?.status?.state === "COMPLETED") {
                        result = taskData.result;
                        break;
                    }
                    if (taskData.error || taskData.result?.status?.state === "FAILED") {
                        console.error("A2A: Task failed", taskData);
                        return "Agent task failed. Please try again.";
                    }
                }
            }

            // Extract message from result
            const message = result?.kind === "message" ? result : result?.status?.message;

            if (message?.parts) {
                console.log("A2A: Processing message parts:", message.parts);

                // Extract text
                const textPart = message.parts.find((p: any) => p.kind === "text");
                if (textPart) {
                    setAgentResponseText(textPart.text);
                }

                // Extract A2UI components
                const uiMsgs = message.parts
                    .filter((p: any) =>
                        p.mimeType === "application/json+a2ui" ||
                        p.kind === "data"
                    )
                    .map((p: any) => p.data);

                if (uiMsgs.length > 0) {
                    console.log("A2A: Found A2UI messages:", uiMsgs);
                    setA2uiMessages(uiMsgs.flat());
                }

                return textPart?.text || (uiMsgs.length > 0 ? "Product information found!" : null);
            }

            return null;

        } catch (error) {
            console.error("A2A communication error:", error);
            return `A2A Error: ${error}`;
        } finally {
            setIsCommunicating(false);
        }
    }, []);


    /**
     * Dispatch A2UI action (e.g., open URL, submit form)
     */
    const dispatchAction = useCallback(async (action: any) => {
        console.log("A2UI: Dispatching action:", action);

        // Handle open_url action
        if (action.name === 'open_url') {
            const urlContext = action.context?.find((c: any) => c.key === 'url');
            const url = urlContext?.value?.literalString || urlContext?.value;
            if (url) {
                console.log("Opening URL:", url);
                window.open(url, '_blank');
            }
            return;
        }

        // For other actions, send them back to the agent for processing
        await sendMessage(`ACTION: ${action.name} with context ${JSON.stringify(action.context)}`);
    }, [sendMessage]);


    /**
     * Reset the conversation context
     */
    const resetContext = useCallback(() => {
        contextIdRef.current = null;
        setA2uiMessages([]);
        setAgentResponseText(null);
        console.log("ViShop: Context reset");
    }, []);


    return {
        // State
        a2uiMessages,
        agentResponseText,
        isCommunicating,
        contextId: contextIdRef.current,

        // Actions
        sendMessage,         // Recommended: Simple /chat endpoint
        sendMessageA2A,      // Alternative: Full A2A protocol
        dispatchAction,
        resetContext,
    };
}
