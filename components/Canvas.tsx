import React, { useState, useCallback, useRef } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  Connection,
  Edge,
  Node,
  BackgroundVariant,
  Panel,
  MarkerType,
} from 'reactflow';
import CustomNode from './nodes/CustomNode';
import { Sidebar } from './Sidebar';
import { PropertyPanel } from './PropertyPanel';
import { LogPanel } from './LogPanel';
import { DSLPreviewModal } from './DSLPreviewModal';
import { NodeData, LogEntry } from '../types';
import { Play, RotateCcw, Download } from 'lucide-react';

// Define the custom node types outside component to prevent re-creation
const nodeTypes = {
  httpRequest: CustomNode,
  start: CustomNode,
  end: CustomNode,
  wait: CustomNode,
  callback: CustomNode,
};

const defaultViewport = { x: 0, y: 0, zoom: 1 };

let id = 1;
const getId = () => `node_${id++}`;

export const Canvas = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<Node<NodeData> | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  
  // DSL Export State
  const [previewDsl, setPreviewDsl] = useState<any>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Helper to add log
  const addLog = (nodeId: string, message: string, type: 'info' | 'success' | 'error') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36),
      timestamp: new Date().toLocaleTimeString(),
      nodeId,
      message,
      type
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // Cycle Detection Logic (DFS)
  const hasCycle = useCallback((edge: Edge | Connection, currentEdges: Edge[]) => {
    const target = edge.target;
    const source = edge.source;
    
    // If source and target are same, it's a direct loop
    if (source === target) return true;

    // Build adjacency list
    const adjacency: Record<string, string[]> = {};
    for (const e of currentEdges) {
        if (!adjacency[e.source]) adjacency[e.source] = [];
        adjacency[e.source].push(e.target);
    }

    // Add the candidate edge to adjacency for checking
    if (!adjacency[source]) adjacency[source] = [];
    adjacency[source].push(target!);

    // Check if we can reach 'source' from 'target'
    const visited = new Set<string>();
    const stack = [target];

    while(stack.length > 0) {
        const current = stack.pop();
        if (!current) continue;
        
        if (current === source) return true; // Cycle detected

        if (!visited.has(current)) {
            visited.add(current);
            if (adjacency[current]) {
                for (const neighbor of adjacency[current]) {
                    stack.push(neighbor);
                }
            }
        }
    }

    return false;
  }, []);

  const onConnect = useCallback((params: Connection) => {
    if (hasCycle(params, edges)) {
        alert("检测到循环！为保证 DAG 结构，禁止连接成环。");
        return;
    }
    setEdges((eds) => addEdge({ 
        ...params, 
        animated: true, 
        type: 'smoothstep', // Better for tech diagrams
        markerEnd: { type: MarkerType.ArrowClosed },
        style: { stroke: '#94a3b8', strokeWidth: 2 } // Gray-400 equivalent
    }, eds));
  }, [edges, setEdges, hasCycle]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const labelMap: Record<string, string> = {
        'httpRequest': 'HTTP 请求',
        'start': '开始',
        'end': '结束',
        'wait': '等待',
        'callback': '回调'
      };

      const newNode: Node<NodeData> = {
        id: getId(),
        type,
        position,
        data: { 
            label: labelMap[type] || `${type} 节点`, 
            status: 'pending',
            config: { 
                method: 'GET', 
                url: '', 
                body: '{}', 
                headers: {}, 
                params: {} 
            },
            loopPolicy: { enabled: false, type: 'fixed_count', maxAttempts: 3 },
            joinMode: 'ALL',
            assertions: [],
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  // Sync Property Panel updates to React Flow nodes
  const updateNodeData = useCallback((id: string, newData: Partial<NodeData>) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          const updatedNode = {
            ...node,
            data: { ...node.data, ...newData },
          };
          if (selectedNode?.id === id) {
             setSelectedNode(updatedNode); // Keep panel in sync
          }
          return updatedNode;
        }
        return node;
      })
    );
  }, [setNodes, selectedNode]);

  const deleteNode = useCallback((id: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    setSelectedNode(null);
  }, [setNodes, setEdges]);

  // Open Preview DSL
  const openDSLPreview = () => {
    const dsl = {
      meta: {
        version: "1.0.0",
        exportedAt: new Date().toISOString(),
        generator: "FlowTest API Designer"
      },
      nodes: nodes.map(node => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: {
             label: node.data.label,
             // Clean up status for export
             status: 'pending',
             config: node.data.config,
             loopPolicy: node.data.loopPolicy,
             joinMode: node.data.joinMode,
             assertions: node.data.assertions
        },
      })),
      edges: edges.map(edge => ({
        source: edge.source,
        target: edge.target,
        id: edge.id,
      }))
    };
    
    setPreviewDsl(dsl);
    setIsPreviewOpen(true);
  };

  // Confirm and Download
  const confirmDownload = () => {
    if (!previewDsl) return;

    const jsonString = JSON.stringify(previewDsl, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `flowtest-dag-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setIsPreviewOpen(false);
    addLog('system', 'DSL 导出成功 (DSL exported successfully)', 'success');
  };

  // Simulation Logic
  const runSimulation = async () => {
    if (nodes.length === 0) return;
    setIsRunning(true);
    setLogs([]); // Clear logs
    
    // Reset all statuses
    setNodes(nds => nds.map(n => ({...n, data: {...n.data, status: 'pending'}})));

    addLog('system', '开始执行模拟...', 'info');

    // Find start nodes (nodes with no incoming edges)
    const targetIds = new Set(edges.map(e => e.target));
    const startNodes = nodes.filter(n => !targetIds.has(n.id));

    // Helper for delay
    const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    // Execution Queue (Simple BFSish simulation)
    const queue = [...startNodes];
    const visited = new Set<string>();

    while (queue.length > 0) {
       // Take batch of independent nodes if possible, here simplified to one by one for visual effect
       const currentNode = queue.shift();
       if (!currentNode || visited.has(currentNode.id)) continue;

       visited.add(currentNode.id);

       // Update status to running
       updateNodeData(currentNode.id, { status: 'running' });
       addLog(currentNode.id, `正在执行: ${currentNode.data.label}...`, 'info');

       // Simulate work based on type
       await wait(1000); 

       // Determine success/fail logic (Mock)
       let success = true;
       // Mock failure for demo if label contains "fail"
       if (currentNode.data.label.toLowerCase().includes('fail')) success = false;

       updateNodeData(currentNode.id, { status: success ? 'success' : 'failed' });
       addLog(currentNode.id, `执行完成: ${success ? '成功' : '失败'}`, success ? 'success' : 'error');

       if (success) {
           // Find next nodes
           const outgoers = edges.filter(e => e.source === currentNode.id).map(e => e.target);
           const nextNodes = nodes.filter(n => outgoers.includes(n.id));
           
           // In a real JoinMode check, we would wait for all dependencies here. 
           // For this visual mock, we just add to queue.
           nextNodes.forEach(n => queue.push(n));
       }
    }

    setIsRunning(false);
    addLog('system', '模拟运行结束。', 'info');
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 flex flex-col h-full relative">
        {/* Toolbar */}
        <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-10 shadow-sm">
           <h1 className="text-gray-800 font-bold text-lg">工作流设计器 (Workflow Designer)</h1>
           <div className="flex gap-2">
              <button 
                onClick={openDSLPreview}
                className="flex items-center gap-2 px-3 py-1.5 rounded bg-white text-gray-700 text-sm hover:bg-gray-100 border border-gray-300 transition-colors shadow-sm"
              >
                <Download className="w-4 h-4" /> 导出 DSL
              </button>
              <button 
                onClick={() => {
                    setNodes(nds => nds.map(n => ({...n, data: {...n.data, status: 'pending'}})));
                    setLogs([]);
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded bg-white text-gray-700 text-sm hover:bg-gray-100 border border-gray-300 transition-colors shadow-sm"
                disabled={isRunning}
              >
                <RotateCcw className="w-4 h-4" /> 重置
              </button>
              <button 
                onClick={runSimulation}
                disabled={isRunning}
                className={`
                    flex items-center gap-2 px-4 py-1.5 rounded text-white text-sm font-medium transition-all
                    ${isRunning ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200'}
                `}
              >
                <Play className="w-4 h-4 fill-current" /> {isRunning ? '运行中...' : '运行测试'}
              </button>
           </div>
        </div>

        {/* Flow Canvas */}
        <div className="flex-1 relative" ref={reactFlowWrapper}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onInit={setReactFlowInstance}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onNodeClick={onNodeClick}
                onPaneClick={onPaneClick}
                nodeTypes={nodeTypes}
                defaultViewport={defaultViewport}
                fitView
                className="bg-gray-50"
            >
                <Background color="#cbd5e1" variant={BackgroundVariant.Dots} gap={16} size={1} />
                <Controls className="bg-white border-gray-200 fill-gray-600 shadow-md" />
                <Panel position="bottom-right" className="text-gray-400 text-[10px]">
                   DAG 模式已启用
                </Panel>
            </ReactFlow>
        </div>

        {/* Log Panel */}
        <LogPanel logs={logs} />
      </div>

      <PropertyPanel 
        node={selectedNode} 
        onUpdate={updateNodeData} 
        onDelete={deleteNode} 
      />

      <DSLPreviewModal 
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onConfirm={confirmDownload}
        data={previewDsl}
      />
    </div>
  );
};