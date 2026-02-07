export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
export type NodeStatus = 'pending' | 'running' | 'success' | 'failed';
export type LoopType = 'fixed_count' | 'until_success';
export type JoinMode = 'ALL' | 'ANY';

export interface LoopPolicy {
  enabled: boolean;
  type: LoopType;
  maxAttempts: number;
}

export interface NodeConfig {
  method: HttpMethod;
  url: string;
  body: string;
  headers: Record<string, string>;
  params: Record<string, string>;
  timeout?: number;
}

export interface Assertion {
  id: string;
  key: string;
  operator: '==' | '!=' | '>' | '<' | 'contains';
  value: string;
}

// Data structure compliant with requirement
export interface NodeData {
  label: string;
  status: NodeStatus;
  config: NodeConfig;
  loopPolicy: LoopPolicy;
  joinMode: JoinMode;
  assertions: Assertion[];
  // Callback to force update from property panel
  onChange?: (newData: Partial<NodeData>) => void;
}

// React Flow Node structure wrapper
export interface AppNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: NodeData;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  nodeId: string;
  message: string;
  type: 'info' | 'success' | 'error';
}