import React from 'react';
import { useDrop } from 'react-dnd';
import Node from './Node';

const ASCII_EMPTY = `
  ┌─────────────────────────────┐
  │                             │
  │    ◈  M O N O F L O W      │
  │                             │
  │    drag modules here to     │
  │    build your workflow      │
  │                             │
  │    ┌───┐   ┌───┐   ┌───┐   │
  │    │ ◇ │──▸│ ◇ │──▸│ ◇ │   │
  │    └───┘   └───┘   └───┘   │
  │                             │
  │   or pick a template from   │
  │   the sidebar to get started│
  │                             │
  └─────────────────────────────┘
`;

export default function Canvas({ nodes, onDrop, onDelete, onUpdateInput }) {
    const [{ isOver }, dropRef] = useDrop(() => ({
        accept: 'MODULE',
        drop: (item) => onDrop(item),
        collect: (monitor) => ({
            isOver: monitor.isOver(),
        }),
    }));

    return (
        <div
            ref={dropRef}
            className={`canvas ${isOver ? 'canvas--over' : ''}`}
        >
            {nodes.length === 0 ? (
                <div className="canvas__empty">
                    <pre className="canvas__empty-ascii">{ASCII_EMPTY}</pre>
                    <p className="canvas__empty-hint">// drag & drop modules from the sidebar</p>
                </div>
            ) : (
                <div className="canvas__pipeline">
                    {nodes.map((node, i) => (
                        <React.Fragment key={node.id}>
                            {i > 0 && (
                                <div className="connector">
                                    <span className="connector__line">{'│\n│\n▼'}</span>
                                </div>
                            )}
                            <Node
                                node={node}
                                index={i}
                                onDelete={onDelete}
                                onUpdateInput={onUpdateInput}
                            />
                        </React.Fragment>
                    ))}
                </div>
            )}
        </div>
    );
}
