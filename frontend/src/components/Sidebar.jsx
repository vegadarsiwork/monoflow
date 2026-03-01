import React from 'react';
import { useDrag } from 'react-dnd';

/* ── Placeholder hints per module type ── */
const MODULES = [
    {
        type: 'event_idea_generator',
        name: 'Event Idea Generator',
        icon: '⚡',
        description: 'Brainstorm creative event concepts',
        placeholder: 'Describe your event idea... e.g. "Tech fest for 200 CS freshers with a ₹15k budget"',
        expectedFormat: 'Bulleted List',
    },
    {
        type: 'schedule_formatter',
        name: 'Schedule Formatter',
        icon: '📅',
        description: 'Create structured day-of schedules',
        placeholder: 'Describe what to schedule... e.g. "Full-day hackathon with workshops and meals"',
        expectedFormat: 'Markdown Table',
    },
    {
        type: 'auto_publisher',
        name: 'Auto-Publisher',
        icon: '📡',
        description: 'Generate social media & email content',
        placeholder: 'What should be published... e.g. "Announce the hackathon on Instagram and email"',
        expectedFormat: 'Structured Markdown',
    },
    {
        type: 'budget_calculator',
        name: 'Budget Calculator',
        icon: '💰',
        description: 'Estimate costs & generate budgets',
        placeholder: 'Describe what to budget... e.g. "Budget for a 200-person outdoor fest"',
        expectedFormat: 'Financial Table',
    },
    {
        type: 'feedback_analyzer',
        name: 'Feedback Analyzer',
        icon: '📊',
        description: 'Analyze responses & sentiment',
        placeholder: 'Paste feedback or describe what to analyze...',
        expectedFormat: 'Insight Summary',
    },
    {
        type: 'sponsor_drafter',
        name: 'Sponsor Drafter',
        icon: '🤝',
        description: 'Draft outreach emails for sponsors',
        placeholder: 'Describe the event and target... e.g. "Reach out to AMD for the campus hackathon"',
        expectedFormat: 'Email Template',
    },
    {
        type: 'risk_assessor',
        name: 'Risk Assessor',
        icon: '⚠️',
        description: 'Identify potential event risks',
        placeholder: 'What could go wrong... e.g. "Outdoor fest with 500 people during monsoon"',
        expectedFormat: 'Threat Matrix Table',
    },
    {
        type: 'volunteer_allocator',
        name: 'Volunteer Allocator',
        icon: '👥',
        description: 'Assign tasks to volunteer teams',
        placeholder: 'Describe the tasks and team size... e.g. "Distribute 8 tasks to 20 volunteers"',
        expectedFormat: 'JSON Allocation',
    },
    {
        type: 'knowledge_source',
        name: 'Knowledge Source',
        icon: '📚',
        description: 'Upload PDFs or context docs (Mock)',
        placeholder: 'Paste your policy/doc text... e.g. "Campus alcohol policy: strictly prohibited."',
        expectedFormat: 'Extracted Text',
    },
    {
        type: 'human_approval',
        name: 'Human Approval',
        icon: '✅',
        description: 'Pause workflow for manual sign-off',
        placeholder: 'Who needs to approve this? e.g. "Send to VP of Finance for review"',
        expectedFormat: 'Approval Status',
    },
];

/* ── Pre-built workflow templates ── */
const TEMPLATES = [
    {
        name: '🎪 Plan a Campus Fest (Full)',
        description: 'Context → Ideas → Approval → Sponsor Draft',
        nodes: [
            { type: 'knowledge_source', name: 'Knowledge Source', icon: '📚', description: 'Upload PDFs or context docs', placeholder: MODULES[8]?.placeholder || 'Campus rules & constraints PDF' },
            { type: 'event_idea_generator', name: 'Event Idea Generator', icon: '⚡', description: 'Brainstorm creative event concepts', placeholder: MODULES[0]?.placeholder || '' },
            { type: 'human_approval', name: 'Human Approval', icon: '✅', description: 'Pause workflow for manual sign-off', placeholder: MODULES[9]?.placeholder || 'Send to Club President for review' },
            { type: 'sponsor_drafter', name: 'Sponsor Drafter', icon: '🤝', description: 'Draft outreach emails for sponsors', placeholder: MODULES[5]?.placeholder || '' },
        ],
    },
    {
        name: '💸 Event Budget Plan',
        description: 'Context → Schedule → Budget',
        nodes: [
            { type: 'knowledge_source', name: 'Knowledge Source', icon: '📚', description: 'Upload PDFs or context docs', placeholder: MODULES[8]?.placeholder || 'Finance department budget limits' },
            { type: 'schedule_formatter', name: 'Schedule Formatter', icon: '📅', description: 'Create structured day-of schedules', placeholder: MODULES[1]?.placeholder || '' },
            { type: 'budget_calculator', name: 'Budget Calculator', icon: '💰', description: 'Estimate costs & generate budgets', placeholder: MODULES[3]?.placeholder || '' },
        ],
    },
    {
        name: '🧪 Quick Test (2 Nodes)',
        description: 'Fast execution for testing',
        nodes: [
            { type: 'event_idea_generator', name: 'Event Idea Generator', icon: '⚡', description: 'Brainstorm creative event concepts', placeholder: MODULES[0]?.placeholder || '' },
            { type: 'auto_publisher', name: 'Auto-Publisher', icon: '📡', description: 'Generate social media & email content', placeholder: MODULES[2]?.placeholder || '' },
        ],
    },
];

/* ── Draggable card component ── */
function DraggableModule({ module }) {
    const [{ isDragging }, dragRef] = useDrag(() => ({
        type: 'MODULE',
        item: module,
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
    }));

    return (
        <div
            ref={dragRef}
            className={`module-card ${isDragging ? 'module-card--dragging' : ''}`}
        >
            <div className="module-card__icon">{module.icon}</div>
            <div className="module-card__info">
                <div className="module-card__name">{module.name}</div>
                <div className="module-card__desc">{module.description}</div>
            </div>
            <span className="module-card__drag-hint">::</span>
        </div>
    );
}

export default function Sidebar({ onLoadTemplate }) {
    return (
        <aside className="sidebar">
            {/* Modules Section */}
            <div className="sidebar__header">
                <div className="sidebar__indicator" />
                <span className="sidebar__title">Modules</span>
            </div>
            <div className="sidebar__modules">
                {MODULES.map((m) => (
                    <DraggableModule key={m.type} module={m} />
                ))}
            </div>

            {/* Templates Section */}
            <div className="sidebar__header">
                <span className="sidebar__title">Templates</span>
            </div>
            <div className="sidebar__templates">
                {TEMPLATES.map((t, i) => (
                    <button
                        key={i}
                        className="template-card"
                        onClick={() => onLoadTemplate(t.nodes)}
                    >
                        <div className="template-card__name">{t.name}</div>
                        <div className="template-card__desc">{t.description}</div>
                    </button>
                ))}
            </div>
        </aside>
    );
}
