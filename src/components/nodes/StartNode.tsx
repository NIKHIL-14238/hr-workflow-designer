import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { StartNodeData } from '../../types/workflow';

export function StartNode({ data, selected }: NodeProps) {
  const d = data as unknown as StartNodeData;
  return (
    <div className={`workflow-node start-node ${selected ? 'selected' : ''}`}>
      <div className="node-icon">▶</div>
      <div className="node-content">
        <div className="node-label">START</div>
        <div className="node-title">{d.title || 'Start'}</div>
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
