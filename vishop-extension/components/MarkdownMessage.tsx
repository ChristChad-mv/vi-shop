import React from 'react';

interface MarkdownMessageProps {
    content: string;
    className?: string;
}

/**
 * Simple Markdown Parser - No external dependencies
 * Supports: **bold**, `code`, [links](url), and line breaks
 */
export const MarkdownMessage: React.FC<MarkdownMessageProps> = ({ content, className }) => {

    const parseMarkdown = (text: string): React.ReactNode => {
        if (!text) return null;

        // Process text with regex replacements
        const parts: React.ReactNode[] = [];
        let remaining = text;
        let keyCounter = 0;

        // Pattern to match: **bold**, `code`, or [link](url)
        const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

        let lastIndex = 0;
        let match;

        // Reset regex
        pattern.lastIndex = 0;

        while ((match = pattern.exec(text)) !== null) {
            // Add text before match
            if (match.index > lastIndex) {
                parts.push(text.slice(lastIndex, match.index));
            }

            const matched = match[0];

            // Bold: **text**
            if (matched.startsWith('**') && matched.endsWith('**')) {
                const inner = matched.slice(2, -2);
                parts.push(
                    <strong key={`bold-${keyCounter++}`} style={{ fontWeight: 700, color: '#fff' }}>
                        {inner}
                    </strong>
                );
            }
            // Code: `text`
            else if (matched.startsWith('`') && matched.endsWith('`')) {
                const inner = matched.slice(1, -1);
                parts.push(
                    <code key={`code-${keyCounter++}`} style={{
                        background: 'rgba(99, 102, 241, 0.2)',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontFamily: 'monospace',
                        color: '#c7d2fe'
                    }}>
                        {inner}
                    </code>
                );
            }
            // Link: [text](url)
            else if (matched.startsWith('[')) {
                const linkMatch = matched.match(/\[([^\]]+)\]\(([^)]+)\)/);
                if (linkMatch) {
                    const [, linkText, linkUrl] = linkMatch;
                    parts.push(
                        <a
                            key={`link-${keyCounter++}`}
                            href={linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#818cf8', textDecoration: 'underline', cursor: 'pointer' }}
                            onClick={(e) => { e.preventDefault(); window.open(linkUrl, '_blank'); }}
                        >
                            {linkText}
                        </a>
                    );
                }
            }

            lastIndex = match.index + match[0].length;
        }

        // Add remaining text
        if (lastIndex < text.length) {
            parts.push(text.slice(lastIndex));
        }

        // Handle line breaks
        const finalParts: React.ReactNode[] = [];
        parts.forEach((part, idx) => {
            if (typeof part === 'string') {
                // Split by newlines
                const lines = part.split('\n');
                lines.forEach((line, lineIdx) => {
                    if (lineIdx > 0) {
                        finalParts.push(<br key={`br-${keyCounter++}`} />);
                    }
                    if (line) {
                        finalParts.push(line);
                    }
                });
            } else {
                finalParts.push(part);
            }
        });

        return finalParts.length > 0 ? finalParts : text;
    };

    return (
        <div className={`markdown-content ${className || ''}`} style={{ lineHeight: 1.7 }}>
            {parseMarkdown(content)}
        </div>
    );
};

export default MarkdownMessage;
