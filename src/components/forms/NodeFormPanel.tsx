import { useEffect, useState } from 'react';
import type { WorkflowNodeData, KeyValuePair, AutomationAction } from '../../types/workflow';
import { api } from '../../api/mockApi';

interface NodeFormProps {
  nodeId: string;
  data: WorkflowNodeData;
  onChange: (data: Partial<WorkflowNodeData>) => void;
  onDelete: () => void;
}

function KVEditor({
  pairs,
  onChange,
}: {
  pairs: KeyValuePair[];
  onChange: (pairs: KeyValuePair[]) => void;
}) {
  const add = () => onChange([...pairs, { key: '', value: '' }]);
  const remove = (i: number) => onChange(pairs.filter((_, idx) => idx !== i));
  const update = (i: number, field: 'key' | 'value', val: string) => {
    const next = [...pairs];
    next[i] = { ...next[i], [field]: val };
    onChange(next);
  };
  return (
    <div className="kv-editor">
      {pairs.map((p, i) => (
        <div key={i} className="kv-row">
          <input
            className="form-input kv-input"
            placeholder="Key"
            value={p.key}
            onChange={e => update(i, 'key', e.target.value)}
          />
          <input
            className="form-input kv-input"
            placeholder="Value"
            value={p.value}
            onChange={e => update(i, 'value', e.target.value)}
          />
          <button className="kv-remove" onClick={() => remove(i)}>×</button>
        </div>
      ))}
      <button className="btn-add-kv" onClick={add}>+ Add Field</button>
    </div>
  );
}

function StartForm({ data, onChange }: { data: any; onChange: (d: any) => void }) {
  return (
    <>
      <div className="form-group">
        <label className="form-label">Start Title *</label>
        <input className="form-input" value={data.title} onChange={e => onChange({ title: e.target.value })} placeholder="Workflow Name" />
      </div>
      <div className="form-group">
        <label className="form-label">Metadata</label>
        <KVEditor pairs={data.metadata || []} onChange={pairs => onChange({ metadata: pairs })} />
      </div>
    </>
  );
}

function TaskForm({ data, onChange }: { data: any; onChange: (d: any) => void }) {
  return (
    <>
      <div className="form-group">
        <label className="form-label">Title *</label>
        <input className="form-input" value={data.title} onChange={e => onChange({ title: e.target.value })} placeholder="Task title" />
      </div>
      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea className="form-input form-textarea" value={data.description} onChange={e => onChange({ description: e.target.value })} placeholder="Describe the task..." />
      </div>
      <div className="form-group">
        <label className="form-label">Assignee</label>
        <input className="form-input" value={data.assignee} onChange={e => onChange({ assignee: e.target.value })} placeholder="e.g. John Doe" />
      </div>
      <div className="form-group">
        <label className="form-label">Due Date</label>
        <input className="form-input" type="date" value={data.dueDate} onChange={e => onChange({ dueDate: e.target.value })} />
      </div>
      <div className="form-group">
        <label className="form-label">Custom Fields</label>
        <KVEditor pairs={data.customFields || []} onChange={pairs => onChange({ customFields: pairs })} />
      </div>
    </>
  );
}

function ApprovalForm({ data, onChange }: { data: any; onChange: (d: any) => void }) {
  return (
    <>
      <div className="form-group">
        <label className="form-label">Title *</label>
        <input className="form-input" value={data.title} onChange={e => onChange({ title: e.target.value })} placeholder="Approval step name" />
      </div>
      <div className="form-group">
        <label className="form-label">Approver Role</label>
        <select className="form-input" value={data.approverRole} onChange={e => onChange({ approverRole: e.target.value })}>
          <option value="">Select role...</option>
          <option value="Manager">Manager</option>
          <option value="HRBP">HRBP</option>
          <option value="Director">Director</option>
          <option value="VP">VP</option>
          <option value="C-Suite">C-Suite</option>
        </select>
      </div>
      <div className="form-group">
        <label className="form-label">Auto-approve Threshold (days)</label>
        <input className="form-input" type="number" min={0} value={data.autoApproveThreshold} onChange={e => onChange({ autoApproveThreshold: Number(e.target.value) })} />
      </div>
    </>
  );
}

function AutomatedForm({ data, onChange }: { data: any; onChange: (d: any) => void }) {
  const [automations, setAutomations] = useState<AutomationAction[]>([]);

  useEffect(() => {
    api.getAutomations().then(setAutomations);
  }, []);

  const selectedAction = automations.find(a => a.id === data.actionId);

  return (
    <>
      <div className="form-group">
        <label className="form-label">Title *</label>
        <input className="form-input" value={data.title} onChange={e => onChange({ title: e.target.value })} placeholder="Step name" />
      </div>
      <div className="form-group">
        <label className="form-label">Action</label>
        <select
          className="form-input"
          value={data.actionId}
          onChange={e => onChange({ actionId: e.target.value, actionParams: {} })}
        >
          <option value="">Select action...</option>
          {automations.map(a => (
            <option key={a.id} value={a.id}>{a.label}</option>
          ))}
        </select>
      </div>
      {selectedAction && selectedAction.params.length > 0 && (
        <div className="form-group">
          <label className="form-label">Action Parameters</label>
          {selectedAction.params.map(param => (
            <div key={param} className="param-row">
              <label className="param-label">{param}</label>
              <input
                className="form-input"
                placeholder={`Enter ${param}...`}
                value={data.actionParams?.[param] || ''}
                onChange={e => onChange({
                  actionParams: { ...data.actionParams, [param]: e.target.value },
                })}
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function EndForm({ data, onChange }: { data: any; onChange: (d: any) => void }) {
  return (
    <>
      <div className="form-group">
        <label className="form-label">End Message</label>
        <textarea className="form-input form-textarea" value={data.endMessage} onChange={e => onChange({ endMessage: e.target.value })} placeholder="Workflow completed successfully." />
      </div>
      <div className="form-group">
        <label className="form-label">Generate Summary Report</label>
        <div className="toggle-row">
          <span className="toggle-label">{data.summaryFlag ? 'Enabled' : 'Disabled'}</span>
          <button
            className={`toggle-btn ${data.summaryFlag ? 'active' : ''}`}
            onClick={() => onChange({ summaryFlag: !data.summaryFlag })}
          >
            <span className="toggle-knob" />
          </button>
        </div>
      </div>
    </>
  );
}

export function NodeFormPanel({ nodeId, data, onChange, onDelete }: NodeFormProps) {
  const nodeLabels: Record<string, string> = {
    startNode: 'Start Node',
    taskNode: 'Task Node',
    approvalNode: 'Approval Node',
    automatedNode: 'Automated Step',
    endNode: 'End Node',
  };

  return (
    <div className="node-form-panel">
      <div className="panel-header">
        <div>
          <div className="panel-node-type">{nodeLabels[data.type] || data.type}</div>
          <div className="panel-node-id">ID: {nodeId}</div>
        </div>
        <button className="btn-delete-node" onClick={onDelete} title="Delete node">🗑</button>
      </div>
      <div className="panel-body">
        {data.type === 'startNode' && <StartForm data={data} onChange={onChange} />}
        {data.type === 'taskNode' && <TaskForm data={data} onChange={onChange} />}
        {data.type === 'approvalNode' && <ApprovalForm data={data} onChange={onChange} />}
        {data.type === 'automatedNode' && <AutomatedForm data={data} onChange={onChange} />}
        {data.type === 'endNode' && <EndForm data={data} onChange={onChange} />}
      </div>
    </div>
  );
}
