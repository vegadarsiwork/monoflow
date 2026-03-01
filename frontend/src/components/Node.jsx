import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

const STATUS_LABELS = {
    idle: '',
    running: '◌ running...',
    success: '✓ done',
    error: '✗ error',
};

export default function Node({ node, index, onDelete, onUpdateInput }) {
    const status = node.status || 'idle';
    const [displayedOutput, setDisplayedOutput] = useState('');

    // Typewriter effect logic
    useEffect(() => {
        if (!node.output) {
            setDisplayedOutput('');
            return;
        }

        // If the output just arrived, type it out
        let i = 0;
        setDisplayedOutput('');

        const interval = setInterval(() => {
            setDisplayedOutput((prev) => prev + node.output.charAt(i));
            i++;
            if (i >= node.output.length) {
                clearInterval(interval);
            }
        }, 3); // Super fast typing so it doesn't drag on the demo

        return () => clearInterval(interval);
    }, [node.output]);

    return (
        <div className={`node ${status !== 'idle' ? `node--${status}` : ''}`}>
            {/* Header */}
            <div className="node__header">
                <span className="node__step-badge">Step {index + 1}</span>
                <span className="node__icon">{node.icon}</span>
                <span className="node__name">{node.name}</span>
                {status !== 'idle' && (
                    <span className={`node__status node__status--${status}`}>
                        {STATUS_LABELS[status]}
                    </span>
                )}
                {node.expectedFormat && status === 'idle' && (
                    <span className="node__format-badge">
                        ↳ format: {node.expectedFormat}
                    </span>
                )}
                <button
                    className="node__delete"
                    onClick={() => onDelete(node.id)}
                    title="Remove node"
                >
                    ×
                </button>
            </div>

            {/* Input */}
            <div className="node__body">
                <label className="node__input-label">
                    {node.description || 'Describe what you need...'}
                </label>
                <textarea
                    className="node__input"
                    placeholder={node.placeholder || 'Type your prompt here...'}
                    value={node.userInput || ''}
                    onChange={(e) => onUpdateInput(node.id, e.target.value)}
                    rows={3}
                />
            </div>

            {/* Output (visible after run) */}
            {node.output && (
                <div className="node__output">
                    <div className="node__output-label">// output</div>
                    <div className="node__output-text formatted-content">
                        <ReactMarkdown>{displayedOutput}</ReactMarkdown>
                    </div>
                </div>
            )}
        </div>
    );
}
