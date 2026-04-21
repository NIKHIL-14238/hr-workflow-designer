import type { DragEvent } from 'react';

const nodeTypes = [
  { type: 'startNode', label: 'Start', icon: '▶', desc: 'Workflow entry point', color: '#22c55e' },
  { type: 'taskNode', label: 'Task', icon: '📋', desc: 'Human task step', color: '#6366f1' },
  { type: 'approvalNode', label: 'Approval', icon: '✅', desc: 'Approval gate', color: '#f59e0b' },
  { type: 'automatedNode', label: 'Automated', icon: '⚡', desc: 'System-triggered action', color: '#8b5cf6' },
  { type: 'endNode', label: 'End', icon: '⏹', desc: 'Workflow completion', color: '#ef4444' },
];

interface SidebarProps {
  onExport: () => void;
  onImport: () => void;
  onClear: () => void;
}

export function Sidebar({ onExport, onImport, onClear }: SidebarProps) {
  const onDragStart = (e: DragEvent, nodeType: string) => {
    e.dataTransfer.setData('application/reactflow', nodeType);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">⚙</span>
          <span className="logo-text">HR Flow<br /><span className="logo-sub">Designer</span></span>
        </div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-label">NODES</div>
        <p className="sidebar-hint">Drag onto canvas →</p>
        <div className="node-palette">
          {nodeTypes.map(n => (
            <div
              key={n.type}
              className="palette-item"
              draggable
              onDragStart={e => onDragStart(e, n.type)}
              style={{ '--node-color': n.color } as any}
            >
              <span className="palette-icon">{n.icon}</span>
              <div className="palette-info">
                <div className="palette-label">{n.label}</div>
                <div className="palette-desc">{n.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-label">WORKFLOW</div>
        <div className="sidebar-actions">
          <button className="sidebar-btn" onClick={onExport}>
            <span>⬆</span> Export JSON
          </button>
          <button className="sidebar-btn" onClick={onImport}>
            <span>⬇</span> Import JSON
          </button>
          <button className="sidebar-btn danger" onClick={onClear}>
            <span>🗑</span> Clear Canvas
          </button>
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="footer-badge">Tredence Studio</div>
        <div className="footer-sub">AI Agentic Platform</div>
      </div>
    </aside>
  );
}
