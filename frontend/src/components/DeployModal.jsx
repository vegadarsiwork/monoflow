import React from 'react';

export default function DeployModal({ nodes, onClose }) {
    // Generate a clean summary of what variables to post to the API based on the nodes
    const inputPayload = nodes
        .filter(n => n.userInput === "") // Find nodes that act as inputs
        .map(n => `  "${n.id}": "your text here", // For: ${n.name}`)
        .join('\n');

    const mockEndpoint = `https://api.monoflow.app/v1/flow_a1b2c3d4/execute`;
    const mockShareLink = `https://monoflow.app/run/a1b2c3d4`;

    const curlSnippet = `curl -X POST ${mockEndpoint} \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
${inputPayload || '  "input": "your text here"'}
}'`;

    const jsSnippet = `const executeFlow = async () => {
  const response = await fetch("${mockEndpoint}", {
    method: "POST",
    headers: {
      "Authorization": "Bearer YOUR_API_KEY",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
${inputPayload || '      "input": "your text here"'}
    })
  });
  
  const data = await response.json();
  console.log(data.result);
};`;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal__header">
                    <h2 className="modal__title">🚀 Share Workflow App</h2>
                    <button className="btn btn--small" onClick={onClose}>[close]</button>
                </div>

                <div className="modal__body">
                    <p className="modal__text">
                        Congratulations! Your workflow is now live. Share this link with your team to let them run the workflow via a simple web interface, or trigger it via API from a custom backend.
                    </p>

                    <div className="modal__section" style={{ padding: '16px', background: 'rgba(0, 255, 136, 0.05)', border: '1px solid var(--accent-dim)', borderRadius: 'var(--radius)' }}>
                        <label className="modal__label" style={{ color: 'var(--accent)' }}>Shareable App Link (No-Code)</label>
                        <div className="modal__endpoint-box" style={{ border: 'none', background: 'var(--bg-secondary)', marginBottom: '8px' }}>
                            <span className="modal__endpoint-method" style={{ background: 'transparent', color: 'var(--text-primary)', borderRight: 'none', paddingRight: 0 }}>🔗</span>
                            <input
                                type="text"
                                readOnly
                                value={mockShareLink}
                                className="modal__endpoint-url"
                                style={{ color: 'var(--accent)' }}
                            />
                        </div>
                        <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0 }}>
                            Anyone with this link can run your workflow via a simple form interface. No MonoFlow account required.
                        </p>
                    </div>

                    <hr className="modal__divider" style={{ border: 0, borderTop: '1px dashed var(--border-color)', margin: '24px 0' }} />

                    <h3 style={{ fontSize: '12px', color: 'var(--text-primary)', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>Developer API Interface</h3>

                    <div className="modal__section">
                        <label className="modal__label">API Endpoint URL</label>
                        <div className="modal__endpoint-box">
                            <span className="modal__endpoint-method">POST</span>
                            <input
                                type="text"
                                readOnly
                                value={mockEndpoint}
                                className="modal__endpoint-url"
                            />
                        </div>
                    </div>

                    <div className="modal__section">
                        <label className="modal__label">Usage Example (cURL)</label>
                        <pre className="modal__code-block"><code>{curlSnippet}</code></pre>
                    </div>

                    <div className="modal__section">
                        <label className="modal__label">Usage Example (JavaScript)</label>
                        <pre className="modal__code-block"><code>{jsSnippet}</code></pre>
                    </div>
                </div>
            </div>
        </div>
    );
}
