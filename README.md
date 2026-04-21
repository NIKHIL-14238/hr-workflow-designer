# HR Workflow Designer

A visual drag-and-drop HR Workflow Designer built with React, TypeScript, and React Flow — submitted as part of the Tredence Studio Full Stack Engineering Intern case study.

![React](https://img.shields.io/badge/React-18-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![React Flow](https://img.shields.io/badge/@xyflow/react-12-purple) ![Zustand](https://img.shields.io/badge/Zustand-5-orange) ![Vite](https://img.shields.io/badge/Vite-6-yellow)

---
live demo - https://hr-workflow-designer-pi.vercel.app/
---

## How to Run

```bash
npm install
npm run dev
# → http://localhost:5173

npm run build    # Production build
npm run preview  # Preview production build
```

---

## Architecture

```
src/
├── api/
│   └── mockApi.ts            # Mock API (GET /automations, POST /simulate)
├── components/
│   ├── nodes/                # 5 custom React Flow node components
│   ├── forms/
│   │   └── NodeFormPanel.tsx # Dynamic config forms per node type
│   ├── panels/
│   │   └── SandboxPanel.tsx  # Workflow simulation & test panel
│   └── sidebar/
│       └── Sidebar.tsx       # Node palette + export/import actions
├── store/
│   └── workflowStore.ts      # Zustand global state
├── types/
│   └── workflow.ts           # TypeScript interfaces for all node data
├── App.tsx                   # Root: React Flow canvas + drag-and-drop
└── App.css                   # Full design system (dark theme, CSS vars)
```

### Key Design Decisions

**State Management — Zustand**
Single `useWorkflowStore` owns all nodes, edges, and selection state. React Flow's `applyNodeChanges`/`applyEdgeChanges` are wired through the store, keeping everything in one place and avoiding prop drilling across the canvas ↔ sidebar ↔ form panel triad.

**Custom Node Architecture**
Each node type is a self-contained presentational component. All mutations flow through the store via `updateNodeData`. Left-border accent colors provide instant visual differentiation. Adding a new node type requires only: a new node component + a new form case in `NodeFormPanel`.

**Dynamic Forms (NodeFormPanel)**
The panel renders the correct sub-form based on `data.type` using controlled components. The `KVEditor` (key-value pairs) and dynamic `AutomatedForm` parameter fields are reusable sub-components. Every form calls `onChange(partialUpdate)` — clean, composable, and easy to extend.

**Mock API (`api/mockApi.ts`)**
- `getAutomations()` — returns 6 typed automation actions with their parameter definitions
- `simulate()` — BFS traversal of the graph with cycle detection (DFS+inStack), unreachable node detection, and per-node execution log generation. Async delays simulate real network behavior.

**Simulation Algorithm**
1. Validate: exactly one Start node, at least one End node
2. Cycle detection via DFS with `inStack` tracking
3. BFS from start, generating an ordered execution log
4. Flag nodes not reachable from start
5. Return `{ success, steps[], errors[] }` — consumed by the timeline UI

---

## Features Implemented

### Canvas
- [x] Drag nodes from sidebar palette onto canvas
- [x] Connect nodes with animated edges
- [x] Click a node to open its config form panel
- [x] Delete nodes/edges (`Delete` key or trash icon in form panel)
- [x] MiniMap with color-coded node types
- [x] Zoom + fit-view controls

### All 5 Node Types with Config Forms
- [x] **Start Node** — title + metadata key-value pairs
- [x] **Task Node** — title, description, assignee, due date, custom fields
- [x] **Approval Node** — title, approver role (dropdown), auto-approve threshold
- [x] **Automated Step** — title, action picker from mock API, dynamic params
- [x] **End Node** — end message, summary flag toggle

### Mock API
- [x] `getAutomations()` — 6 mock actions with typed params
- [x] `simulate()` — full graph traversal with cycle + reachability checks

### Sandbox / Test Panel
- [x] Node and edge count display
- [x] Run simulation with loading state
- [x] Step-by-step execution timeline with status badges
- [x] Validation errors listed clearly

### Bonus Features
- [x] Export workflow as JSON (downloads `workflow.json`)
- [x] Import workflow from JSON file
- [x] Clear canvas with confirmation dialog

---

## What I Would Add With More Time

- **Undo/Redo** — `zustand-history` or immer-based middleware
- **Visual error badges on nodes** — overlay error state directly on canvas
- **Auto-layout** — dagre/ELK for automatic top-to-bottom graph layout
- **Unit tests** — Jest + RTL for store logic, form validation, simulation
- **E2E tests** — Playwright for drag-drop and full simulation flows
- **Backend** — FastAPI + PostgreSQL for saving/loading named workflows
- **Node templates** — pre-built workflows (onboarding, leave approval, offboarding)
- **Real-time collaboration** — WebSocket-based multi-user editing

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | React 18 + TypeScript |
| Build Tool | Vite 6 |
| Canvas | @xyflow/react (React Flow v12) |
| State | Zustand v5 |
| Styling | Pure CSS with CSS custom properties |
| Fonts | Space Mono + DM Sans (Google Fonts) |
| Mock API | Local async functions with simulated delays |
