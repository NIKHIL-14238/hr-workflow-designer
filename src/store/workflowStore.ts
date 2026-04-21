import { create } from 'zustand';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
} from '@xyflow/react';
import type { WorkflowNodeData } from '../types/workflow';

// Use a looser type for React Flow compatibility
type WFNode = Node<Record<string, unknown>>;

interface WorkflowStore {
  nodes: WFNode[];
  edges: Edge[];
  selectedNodeId: string | null;
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  setSelectedNode: (id: string | null) => void;
  updateNodeData: (id: string, data: Partial<WorkflowNodeData>) => void;
  addNode: (node: WFNode) => void;
  deleteNode: (id: string) => void;
  exportWorkflow: () => string;
  importWorkflow: (json: string) => void;
  clearWorkflow: () => void;
}

const initialNodes: WFNode[] = [
  {
    id: 'start-1',
    type: 'startNode',
    position: { x: 250, y: 80 },
    data: { type: 'startNode', title: 'Employee Onboarding', metadata: [] } as unknown as Record<string, unknown>,
  },
];

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  nodes: initialNodes,
  edges: [],
  selectedNodeId: null,

  onNodesChange: (changes) =>
    set(state => ({ nodes: applyNodeChanges(changes, state.nodes) })),

  onEdgesChange: (changes) =>
    set(state => ({ edges: applyEdgeChanges(changes, state.edges) })),

  onConnect: (connection) =>
    set(state => ({
      edges: addEdge(
        { ...connection, animated: true, style: { stroke: '#6366f1' } },
        state.edges
      ),
    })),

  setSelectedNode: (id) => set({ selectedNodeId: id }),

  updateNodeData: (id, data) =>
    set(state => ({
      nodes: state.nodes.map(n =>
        n.id === id
          ? { ...n, data: { ...n.data, ...data } as unknown as Record<string, unknown> }
          : n
      ),
    })),

  addNode: (node) => set(state => ({ nodes: [...state.nodes, node] })),

  deleteNode: (id) =>
    set(state => ({
      nodes: state.nodes.filter(n => n.id !== id),
      edges: state.edges.filter(e => e.source !== id && e.target !== id),
      selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
    })),

  exportWorkflow: () => {
    const { nodes, edges } = get();
    return JSON.stringify({ nodes, edges }, null, 2);
  },

  importWorkflow: (json) => {
    try {
      const { nodes, edges } = JSON.parse(json);
      set({ nodes, edges, selectedNodeId: null });
    } catch {
      alert('Invalid workflow JSON');
    }
  },

  clearWorkflow: () => set({ nodes: [], edges: [], selectedNodeId: null }),
}));
