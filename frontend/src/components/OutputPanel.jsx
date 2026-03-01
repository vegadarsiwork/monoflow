import React from 'react';
import ReactMarkdown from 'react-markdown';

export default function OutputPanel({ nodes, onClose }) {
    const completedNodes = nodes.filter((n) => n.output);

    const fullOutput = completedNodes
        .map((n, i) => `── ${String(i).padStart(2, '0')} ${n.name} ──\n${n.output}`)
        .join('\n\n');

    const handleCopy = () => {
        navigator.clipboard.writeText(fullOutput);
    };

    const handleDownload = () => {
        const blob = new Blob([fullOutput], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `monoflow-output-${Date.now()}.md`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="output-panel">
            <div className="output-panel__header">
                <span className="output-panel__title">◈ output</span>
                <div className="output-panel__actions">
                    <button className="btn btn--small" onClick={handleCopy}>
                        [copy]
                    </button>
                    <button className="btn btn--small" onClick={handleDownload}>
                        [download]
                    </button>
                    <button className="btn btn--small" onClick={onClose}>
                        [close]
                    </button>
                </div>
            </div>
            <div className="output-panel__body">
                {completedNodes.length === 0 ? (
                    <p className="output-panel__empty">
                        // no output yet — run your workflow first
                    </p>
                ) : (
                    <div className="output-panel__text formatted-content">
                        {completedNodes.map((n, i) => (
                            <div key={n.id || i} style={{ marginBottom: '2rem' }}>
                                <div style={{ color: 'var(--accent)', opacity: 0.8, marginBottom: '1rem', fontWeight: 600 }}>
                                    ── {String(i).padStart(2, '0')} {n.name} ──
                                </div>
                                <ReactMarkdown>{n.output}</ReactMarkdown>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
