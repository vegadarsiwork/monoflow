import React, { useState, useEffect } from 'react';

const FRAMES = [
    `
   ╔══════════════╗
   ║  ◈ ─ ─ ◇    ║
   ║  │     ╱     ║
   ║  ◇ ─ ◈      ║
   ╚══════════════╝
  `,
    `
   ╔══════════════╗
   ║    ◇ ─ ─ ◈  ║
   ║      ╲   │   ║
   ║      ◈ ─ ◇  ║
   ╚══════════════╝
  `,
    `
   ╔══════════════╗
   ║  ◈ ══ ◇     ║
   ║  ║     ║     ║
   ║  ◇ ══ ◈     ║
   ╚══════════════╝
  `,
    `
   ╔══════════════╗
   ║     ◇══◈    ║
   ║     ║  ║     ║
   ║     ◈══◇    ║
   ╚══════════════╝
  `,
];

export default function AsciiLoader({ onCancel }) {
    const [frame, setFrame] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setFrame((f) => (f + 1) % FRAMES.length);
        }, 250);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="ascii-loader-overlay">
            <pre className="ascii-loader__art">{FRAMES[frame]}</pre>
            <span className="ascii-loader__text">processing...</span>
            {onCancel && (
                <button
                    className="btn btn--danger"
                    style={{ marginTop: '24px' }}
                    onClick={onCancel}
                >
                    [cancel]
                </button>
            )}
        </div>
    );
}
