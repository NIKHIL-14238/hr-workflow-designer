import { useCallback, useRef, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type NodeTypes,
  type Node,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { StartNode } from './components/nodes/StartNode';
import { TaskNode } from './components/nodes/TaskNode';
import { ApprovalNode } from './components/nodes/ApprovalNode';
import { AutomatedNode } from './components/nodes/AutomatedNode';
import { EndNode } from './components/nodes/EndNode';
import { Sidebar } from './components/sidebar/Sidebar';
import { NodeFormPanel } from './components/forms/NodeFormPanel';
import { SandboxPanel } from './components/panels/SandboxPanel';
import { useWorkflowStore } from './store/workflowStore';
import type { WorkflowNodeData } from './types/workflow';
import './App.css';

const nodeTypes: NodeTypes = {
  startNode: StartNode,
  taskNode: TaskNode,
  approvalNode: ApprovalNode,
  automatedNode: AutomatedNode,
  endNode: EndNode,
};

const defaultNodeData: Record<string, WorkflowNodeData> = {
  startNode: { type: 'startNode', title: 'Start', metadata: [] },
  taskNode: { type: 'taskNode', title: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] },
  approvalNode: { type: 'approvalNode', title: 'Approval', approverRole: 'Manager', autoApproveThreshold: 3 },
  automatedNode: { type: 'automatedNode', title: 'Auto Step', actionId: '', actionParams: {} },
  endNode: { type: 'endNode', endMessage: 'Workflow completed successfully.', summaryFlag: false },
};

let nodeIdCounter = 100;

export default function App() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const [showSandbox, setShowSandbox] = useState(false);

  const {
    nodes, edges,
    onNodesChange, onEdgesChange, onConnect,
    selectedNodeId, setSelectedNode,
    updateNodeData, addNode, deleteNode,
    exportWorkflow, importWorkflow, clearWorkflow,
  } = useWorkflowStore();

  const selectedNode = nodes.find(n => n.id === selectedNodeId);
  const selectedNodeData = selectedNode?.data as unknown as WorkflowNodeData | undefined;

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/reactflow');
      if (!type || !reactFlowInstance) return;
      const bounds = reactFlowWrapper.current?.getBoundingClientRect();
      if (!bounds) return;
      const position = reactFlowInstance.screenToFlowPosition({
        x: e.clientX - bounds.left,
        y: e.clientY - bounds.top,
      });
      const id = `${type}-${++nodeIdCounter}`;
      const newNode: Node<Record<string, unknown>> = {
        id,
        type,
        position,
        data: { ...defaultNodeData[type] } as unknown as Record<string, unknown>,
      };
      addNode(newNode);
      setSelectedNode(id);
    },
    [reactFlowInstance, addNode, setSelectedNode]
  );

  const handleNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node.id);
  }, [setSelectedNode]);

  const handlePaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  const handleExport = () => {
    const json = exportWorkflow();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    a.click();
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => importWorkflow(ev.target?.result as string);
      reader.readAsText(file);
    };
    input.click();
  };

  const handleClear = () => {
    if (confirm('Clear the entire workflow canvas?')) clearWorkflow();
  };

  return (
    <div className="app">
      <Sidebar onExport={handleExport} onImport={handleImport} onClear={handleClear} />

      <div className="canvas-area">
        <div className="canvas-toolbar">
          <div className="toolbar-left">
            <div className="workflow-breadcrumb">
              <span className="bc-root">Workflows</span>
              <span className="bc-sep">/</span>
              <span className="bc-current">HR Onboarding Designer</span>
            </div>
          </div>
          <div className="toolbar-right">
            <div className="node-count-badge">{nodes.length} nodes · {edges.length} edges</div>
            <button className="btn-simulate-main" onClick={() => setShowSandbox(true)}>
              ▶ Run Workflow
            </button>
          </div>
        </div>

        <div className="flow-wrapper" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={handleNodeClick}
            onPaneClick={handlePaneClick}
            nodeTypes={nodeTypes}
            fitView
            deleteKeyCode="Delete"
            proOptions={{ hideAttribution: true }}
          >
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#2a2a3a" />
            <Controls className="flow-controls" />
            <MiniMap
              className="flow-minimap"
              nodeColor={(node) => {
                const colors: Record<string, string> = {
                  startNode: '#22c55e',
                  taskNode: '#6366f1',
                  approvalNode: '#f59e0b',
                  automatedNode: '#8b5cf6',
                  endNode: '#ef4444',
                };
                return colors[node.type || ''] || '#888';
              }}
              maskColor="rgba(10,10,20,0.7)"
            />
          </ReactFlow>

          {nodes.length === 0 && (
            <div className="canvas-empty">
              <div className="empty-icon">⚡</div>
              <div className="empty-title">Start Building</div>
              <div className="empty-sub">Drag nodes from the left sidebar onto the canvas</div>
            </div>
          )}
        </div>
      </div>

      {selectedNode && selectedNodeData && (
        <div className="right-panel">
          <NodeFormPanel
            nodeId={selectedNode.id}
            data={selectedNodeData}
            onChange={(updates) => updateNodeData(selectedNode.id, updates)}
            onDelete={() => deleteNode(selectedNode.id)}
          />
        </div>
      )}

      {showSandbox && <SandboxPanel onClose={() => setShowSandbox(false)} />}
    </div>
  );
}
