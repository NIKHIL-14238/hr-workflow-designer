import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { TaskNodeData } from '../../types/workflow';

export function TaskNode({ data, selected }: NodeProps) {
  const d = data as unknown as TaskNodeData;
  return (
    <div className={`workflow-node task-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-icon">📋</div>
      <div className="node-content">
        <div className="node-label">TASK</div>
        <div className="node-title">{d.title || 'Task'}</div>
        {d.assignee && <div className="node-meta">👤 {d.assignee}</div>}
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
