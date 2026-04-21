import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { ApprovalNodeData } from '../../types/workflow';

export function ApprovalNode({ data, selected }: NodeProps) {
  const d = data as unknown as ApprovalNodeData;
  return (
    <div className={`workflow-node approval-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-icon">✅</div>
      <div className="node-content">
        <div className="node-label">APPROVAL</div>
        <div className="node-title">{d.title || 'Approval'}</div>
        {d.approverRole && <div className="node-meta">🔑 {d.approverRole}</div>}
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
