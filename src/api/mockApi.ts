import type { AutomationAction, SimulationResult, SimulationStep, NodeType } from '../types/workflow';
import type { Node, Edge } from '@xyflow/react';

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const mockAutomations: AutomationAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'notify_slack', label: 'Notify Slack Channel', params: ['channel', 'message'] },
  { id: 'create_ticket', label: 'Create JIRA Ticket', params: ['project', 'summary'] },
  { id: 'update_hris', label: 'Update HRIS Record', params: ['employeeId', 'field'] },
  { id: 'schedule_meeting', label: 'Schedule Meeting', params: ['attendees', 'duration'] },
];

export const api = {
  async getAutomations(): Promise<AutomationAction[]> {
    await delay(300);
    return mockAutomations;
  },

  async simulate(
    nodes: Node[],
    edges: Edge[]
  ): Promise<SimulationResult> {
    await delay(800);

    const steps: SimulationStep[] = [];
    const errors: string[] = [];

    const startNodes = nodes.filter(n => (n.data as any).type === 'startNode');
    if (startNodes.length === 0) {
      errors.push('Workflow must have a Start Node.');
      return { success: false, steps, errors };
    }
    if (startNodes.length > 1) errors.push('Workflow can only have one Start Node.');

    const endNodes = nodes.filter(n => (n.data as any).type === 'endNode');
    if (endNodes.length === 0) errors.push('Workflow must have an End Node.');

    const adjacency: Record<string, string[]> = {};
    edges.forEach(e => {
      if (!adjacency[e.source]) adjacency[e.source] = [];
      adjacency[e.source].push(e.target);
    });

    const nodeMap: Record<string, Node> = {};
    nodes.forEach(n => { nodeMap[n.id] = n; });

    // Detect cycles via DFS
    const visited = new Set<string>();
    const inStack = new Set<string>();
    let hasCycle = false;
    function dfs(id: string): void {
      visited.add(id);
      inStack.add(id);
      for (const next of (adjacency[id] || [])) {
        if (!visited.has(next)) dfs(next);
        else if (inStack.has(next)) hasCycle = true;
      }
      inStack.delete(id);
    }
    startNodes.forEach(s => dfs(s.id));
    if (hasCycle) errors.push('Cycle detected in workflow graph.');

    // BFS execution
    const queue = [...startNodes.map(n => n.id)];
    const seen = new Set<string>();
    let stepIndex = 0;

    while (queue.length > 0) {
      const id = queue.shift()!;
      if (seen.has(id)) continue;
      seen.add(id);
      const node = nodeMap[id];
      if (!node) continue;

      const data = node.data as any;
      const now = new Date();
      now.setSeconds(now.getSeconds() + stepIndex * 3);
      const timestamp = now.toLocaleTimeString();

      let title = '';
      let message = '';

      switch (data.type) {
        case 'startNode':
          title = data.title || 'Start';
          message = `Workflow initiated: "${title}"`;
          break;
        case 'taskNode':
          title = data.title || 'Task';
          message = `Task assigned to ${data.assignee || 'unassigned'}: ${data.description || title}`;
          break;
        case 'approvalNode':
          title = data.title || 'Approval';
          message = `Awaiting approval from ${data.approverRole || 'Manager'}. Auto-approve threshold: ${data.autoApproveThreshold || 0} days`;
          break;
        case 'automatedNode': {
          title = data.title || 'Automation';
          const action = mockAutomations.find(a => a.id === data.actionId);
          message = `Executing: ${action?.label || 'No action selected'}`;
          break;
        }
        case 'endNode':
          title = 'End';
          message = data.endMessage || 'Workflow completed successfully.';
          break;
        default:
          title = data.title || id;
          message = 'Unknown node type';
      }

      const hasIncoming = edges.some(e => e.target === id);
      const isStart = data.type === 'startNode';
      const status = (!hasIncoming && !isStart) ? 'warning' : 'success';

      steps.push({ nodeId: id, nodeType: data.type as NodeType, title, status, message, timestamp });
      (adjacency[id] || []).forEach(next => { if (!seen.has(next)) queue.push(next); });
      stepIndex++;
    }

    nodes.forEach(n => {
      if (!seen.has(n.id)) {
        errors.push(`Node "${(n.data as any).title || n.id}" is not reachable from Start.`);
      }
    });

    return { success: errors.length === 0, steps, errors };
  },
};
