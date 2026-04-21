import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { AutomatedNodeData } from '../../types/workflow';
import { mockAutomations } from '../../api/mockApi';

export function AutomatedNode({ data, selected }: NodeProps) {
  const d = data as unknown as AutomatedNodeData;
  const action = mockAutomations.find(a => a.id === d.actionId);
  return (
    <div className={`workflow-node automated-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-icon">⚡</div>
      <div className="node-content">
        <div className="node-label">AUTO</div>
        <div className="node-title">{d.title || 'Automated Step'}</div>
        {action && <div className="node-meta">🔧 {action.label}</div>}
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
