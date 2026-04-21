import { useState } from 'react';
import type { SimulationResult } from '../../types/workflow';
import { api } from '../../api/mockApi';
import { useWorkflowStore } from '../../store/workflowStore';

interface SandboxPanelProps {
  onClose: () => void;
}

const nodeTypeIcon: Record<string, string> = {
  startNode: '▶',
  taskNode: '📋',
  approvalNode: '✅',
  automatedNode: '⚡',
  endNode: '⏹',
};

export function SandboxPanel({ onClose }: SandboxPanelProps) {
  const { nodes, edges } = useWorkflowStore();
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await api.simulate(nodes as any, edges);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sandbox-overlay">
      <div className="sandbox-panel">
        <div className="sandbox-header">
          <div>
            <h2 className="sandbox-title">🧪 Workflow Sandbox</h2>
            <p className="sandbox-subtitle">Simulate and validate your workflow</p>
          </div>
          <button className="sandbox-close" onClick={onClose}>×</button>
        </div>

        <div className="sandbox-meta">
          <div className="meta-stat">
            <span className="meta-num">{nodes.length}</span>
            <span className="meta-label">Nodes</span>
          </div>
          <div className="meta-stat">
            <span className="meta-num">{edges.length}</span>
            <span className="meta-label">Connections</span>
          </div>
        </div>

        <button
          className={`btn-simulate ${loading ? 'loading' : ''}`}
          onClick={runSimulation}
          disabled={loading}
        >
          {loading ? (
            <><span className="spinner" /> Running simulation...</>
          ) : (
            <><span>▶</span> Run Simulation</>
          )}
        </button>

        {result && (
          <div className="sim-results">
            <div className={`sim-status ${result.success ? 'success' : 'error'}`}>
              {result.success ? '✅ Workflow Valid' : '❌ Issues Detected'}
            </div>

            {result.errors.length > 0 && (
              <div className="sim-errors">
                <div className="sim-errors-title">Errors & Warnings</div>
                {result.errors.map((err, i) => (
                  <div key={i} className="sim-error-item">⚠ {err}</div>
                ))}
              </div>
            )}

            {result.steps.length > 0 && (
              <div className="sim-steps">
                <div className="sim-steps-title">Execution Log</div>
                <div className="timeline">
                  {result.steps.map((step, i) => (
                    <div key={step.nodeId} className={`timeline-step ${step.status}`}>
                      <div className="timeline-dot" />
                      {i < result.steps.length - 1 && <div className="timeline-line" />}
                      <div className="timeline-content">
                        <div className="timeline-header">
                          <span className="timeline-icon">{nodeTypeIcon[step.nodeType]}</span>
                          <span className="timeline-title">{step.title}</span>
                          <span className={`timeline-badge ${step.status}`}>{step.status}</span>
                          <span className="timeline-time">{step.timestamp}</span>
                        </div>
                        <div className="timeline-message">{step.message}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
