import React, { useState, useCallback, useRef } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import Sidebar from './components/Sidebar';
import Canvas from './components/Canvas';
import OutputPanel from './components/OutputPanel';
import AsciiLoader from './components/AsciiLoader';
import DeployModal from './components/DeployModal';

const API_BASE = '/api';

export default function App() {
    const [nodes, setNodes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showOutput, setShowOutput] = useState(false);
    const [showDeploy, setShowDeploy] = useState(false);
    const [toast, setToast] = useState(null);
    const abortControllerRef = useRef(null);

    const showToast = useCallback((message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }, []);

    /* ── Drag & Drop handler ── */
    const handleDropModule = useCallback((module) => {
        setNodes((prev) => [
            ...prev,
            {
                id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
                type: module.type,
                name: module.name,
                icon: module.icon,
                description: module.description,
                placeholder: module.placeholder || '',
                expectedFormat: module.expectedFormat || 'Text',
                userInput: '',
                output: null,
                status: 'idle',
            },
        ]);
    }, []);

    /* ── Load template ── */
    const handleLoadTemplate = useCallback((templateNodes) => {
        const nodesWithIds = templateNodes.map((n) => ({
            ...n,
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            expectedFormat: n.expectedFormat || 'Text',
            userInput: '',
            output: null,
            status: 'idle',
        }));
        setNodes(nodesWithIds);
        setShowOutput(false);
        showToast(`// TEMPLATE LOADED → ${nodesWithIds.length} nodes`);
    }, [showToast]);

    /* ── Update node input ── */
    const handleUpdateInput = useCallback((id, value) => {
        setNodes((prev) =>
            prev.map((n) => (n.id === id ? { ...n, userInput: value } : n))
        );
    }, []);

    /* ── Delete node ── */
    const handleDeleteNode = useCallback((id) => {
        setNodes((prev) => prev.filter((n) => n.id !== id));
    }, []);

    /* ── Run workflow ── */
    const handleRun = useCallback(async () => {
        if (nodes.length === 0) {
            showToast('// ERR: add modules first', 'error');
            return;
        }

        // Mark all nodes as running
        setNodes((prev) => prev.map((n) => ({ ...n, status: 'running', output: null })));
        setLoading(true);
        setShowOutput(false);

        abortControllerRef.current = new AbortController();

        try {
            const payload = nodes.map((n) => ({
                id: n.id,
                type: n.type,
                name: n.name,
                icon: n.icon,
                description: n.description,
                user_input: n.userInput || '',
            }));

            const res = await fetch(`${API_BASE}/run`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nodes: payload }),
                signal: abortControllerRef.current.signal,
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || 'Run failed');
            }

            const data = await res.json();

            // Map results back onto nodes
            setNodes((prev) =>
                prev.map((n) => {
                    const result = data.results.find((r) => r.node_id === n.id);
                    if (result) {
                        return {
                            ...n,
                            output: result.output,
                            status: result.status,
                        };
                    }
                    return { ...n, status: 'idle' };
                })
            );

            setShowOutput(true);
            showToast(`// RUN COMPLETE → ${data.total_nodes} nodes processed`);
        } catch (err) {
            if (err.name === 'AbortError') {
                showToast('// ERR: Run cancelled', 'error');
            } else {
                setNodes((prev) => prev.map((n) => ({ ...n, status: 'error' })));
                showToast(`// ERR: ${err.message}`, 'error');
            }
        } finally {
            setLoading(false);
        }
    }, [nodes, showToast]);

    /* ── Cancel workflow ── */
    const handleCancel = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        setNodes((prev) => prev.map((n) => (n.status === 'running' ? { ...n, status: 'idle' } : n)));
        setLoading(false);
    }, []);

    /* ── Save workflow ── */
    const handleSave = useCallback(async () => {
        if (nodes.length === 0) {
            showToast('// ERR: empty workflow', 'error');
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/workflows`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nodes }),
            });
            const data = await res.json();
            showToast(`// SAVED → id:${data.id}`);
        } catch {
            showToast('// ERR: save failed', 'error');
        } finally {
            setLoading(false);
        }
    }, [nodes, showToast]);

    /* ── Load workflow ── */
    const handleLoad = useCallback(async () => {
        const id = prompt('Enter workflow ID:');
        if (!id) return;
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/workflows/${id}`);
            if (!res.ok) throw new Error();
            const data = await res.json();
            setNodes(
                data.nodes.map((n) => ({
                    ...n,
                    output: n.output || null,
                    status: n.status || 'idle',
                    userInput: n.userInput || '',
                }))
            );
            showToast(`// LOADED → ${data.nodes.length} nodes`);
        } catch {
            showToast('// ERR: not found', 'error');
        } finally {
            setLoading(false);
        }
    }, [showToast]);

    /* ── Clear canvas ── */
    const handleClear = useCallback(() => {
        setNodes([]);
        setShowOutput(false);
    }, []);

    const hasOutput = nodes.some((n) => n.output);

    return (
        <DndProvider backend={HTML5Backend}>
            <div className="app">
                {/* Header */}
                <header className="header">
                    <div className="header__logo">
                        <span className="header__logo-glyph">◈</span>
                        <span className="header__logo-name">MonoFlow</span>
                        <span className="header__logo-tag">v0.2.0</span>
                    </div>
                    <div className="header__actions">
                        <button className="btn" onClick={handleClear}>
                            [clear]
                        </button>
                        <button className="btn" onClick={handleLoad}>
                            [load]
                        </button>
                        <button className="btn" onClick={handleSave}>
                            [save]
                        </button>
                        {hasOutput && (
                            <button
                                className="btn"
                                onClick={() => setShowOutput((v) => !v)}
                            >
                                [output]
                            </button>
                        )}
                        <button
                            className="btn btn--accent"
                            onClick={() => setShowDeploy(true)}
                            disabled={nodes.length === 0}
                        >
                            [🔗 share app]
                        </button>
                        <button className="btn btn--run" onClick={handleRun}>
                            [▶ run]
                        </button>
                    </div>
                </header>

                {/* Main */}
                <main className="main">
                    <Sidebar onLoadTemplate={handleLoadTemplate} />
                    <Canvas
                        nodes={nodes}
                        onDrop={handleDropModule}
                        onDelete={handleDeleteNode}
                        onUpdateInput={handleUpdateInput}
                    />

                    {/* Output Panel (Side-by-side) */}
                    {showOutput && (
                        <OutputPanel
                            nodes={nodes}
                            onClose={() => setShowOutput(false)}
                        />
                    )}
                </main>

                {/* Loader */}
                {loading && <AsciiLoader onCancel={handleCancel} />}

                {/* Modals */}
                {showDeploy && (
                    <DeployModal
                        nodes={nodes}
                        onClose={() => setShowDeploy(false)}
                    />
                )}

                {/* Toast */}
                {toast && (
                    <div className={`toast toast--${toast.type}`}>{toast.message}</div>
                )}
            </div>
        </DndProvider>
    );
}
