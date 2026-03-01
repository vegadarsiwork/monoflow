const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 4000;
const AI_ENGINE_URL = process.env.AI_ENGINE_URL || 'http://localhost:5000';

/* ── Middleware ── */
app.use(cors());
app.use(express.json());

/* ── In-memory workflow store ── */
const workflows = new Map();

/* ────────────────────────────────────────────
   Routes
   ──────────────────────────────────────────── */

// Health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'monoflow-backend', timestamp: new Date().toISOString() });
});

// List all workflows
app.get('/api/workflows', (_req, res) => {
    const list = [];
    for (const [id, wf] of workflows) {
        list.push({ id, nodeCount: wf.nodes.length, createdAt: wf.createdAt });
    }
    res.json(list);
});

// Get a workflow by ID
app.get('/api/workflows/:id', (req, res) => {
    const wf = workflows.get(req.params.id);
    if (!wf) {
        return res.status(404).json({ error: 'Workflow not found' });
    }
    res.json(wf);
});

// Save a new workflow
app.post('/api/workflows', (req, res) => {
    const { nodes } = req.body;

    if (!Array.isArray(nodes) || nodes.length === 0) {
        return res.status(400).json({ error: 'nodes must be a non-empty array' });
    }

    const id = uuidv4().split('-')[0]; // short ID
    const workflow = {
        id,
        nodes,
        createdAt: new Date().toISOString(),
    };
    workflows.set(id, workflow);

    console.log(`[SAVE] workflow ${id} — ${nodes.length} node(s)`);
    res.status(201).json(workflow);
});

// Delete a workflow
app.delete('/api/workflows/:id', (req, res) => {
    if (!workflows.has(req.params.id)) {
        return res.status(404).json({ error: 'Workflow not found' });
    }
    workflows.delete(req.params.id);
    res.json({ deleted: true });
});

// ── Run workflow through AI engine ──
app.post('/api/run', async (req, res) => {
    const { nodes } = req.body;

    if (!Array.isArray(nodes) || nodes.length === 0) {
        return res.status(400).json({ error: 'nodes must be a non-empty array' });
    }

    try {
        console.log(`[RUN] executing ${nodes.length} node(s) via AI engine...`);

        const aiRes = await fetch(`${AI_ENGINE_URL}/process`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nodes }),
        });

        if (!aiRes.ok) {
            const errBody = await aiRes.json().catch(() => ({}));
            console.error(`[RUN] AI engine error:`, errBody);
            return res.status(aiRes.status).json({
                error: errBody.detail || 'AI engine error',
            });
        }

        const data = await aiRes.json();
        console.log(`[RUN] completed — ${data.total_nodes} results`);
        res.json(data);
    } catch (err) {
        console.error(`[RUN] failed to reach AI engine:`, err.message);
        res.status(502).json({
            error: 'Could not reach AI engine. Is it running on ' + AI_ENGINE_URL + '?',
        });
    }
});

/* ── Start ── */
app.listen(PORT, () => {
    console.log(`\n  ◈ MonoFlow Backend`);
    console.log(`  → http://localhost:${PORT}`);
    console.log(`  → AI Engine: ${AI_ENGINE_URL}`);
    console.log(`  → routes: /api/workflows, /api/run\n`);
});
