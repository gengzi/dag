import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { RefreshCw, Play, Circle, CheckCircle2, XCircle, Clock, Webhook } from 'lucide-react';
import { NodeData } from '../../types';

const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case 'running':
      return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
    case 'success':
      return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    case 'failed':
      return <XCircle className="w-4 h-4 text-red-500" />;
    default:
      return <Circle className="w-4 h-4 text-gray-400" />;
  }
};

const MethodBadge = ({ method }: { method: string }) => {
  const colors: Record<string, string> = {
    GET: 'bg-blue-100 text-blue-700 border-blue-200',
    POST: 'bg-green-100 text-green-700 border-green-200',
    PUT: 'bg-orange-100 text-orange-700 border-orange-200',
    DELETE: 'bg-red-100 text-red-700 border-red-200',
  };
  
  const style = colors[method] || 'bg-gray-100 text-gray-600 border-gray-200';
  
  return (
    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${style}`}>
      {method}
    </span>
  );
};

const CustomNode = ({ data, selected, type }: NodeProps<NodeData>) => {
  const isLoop = data.loopPolicy?.enabled;
  
  const isCallback = type === 'callback';

  return (
    <div className={`
      relative min-w-[200px] bg-white rounded-lg shadow-md border-2 transition-all duration-200
      ${selected ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-gray-200 hover:border-gray-300'}
    `}>
      {/* Input Handle */}
      <Handle 
        type="target" 
        position={Position.Top} 
        className="!bg-gray-400 !w-3 !h-3 !-top-1.5 hover:!bg-blue-500 transition-colors" 
      />

      {/* Loop Indicator */}
      {isLoop && (
        <div className="absolute -top-3 -right-3 bg-indigo-500 rounded-full p-1 shadow-md border border-white z-10" title="已启用循环策略">
          <RefreshCw className="w-3 h-3 text-white" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-100 bg-gray-50 rounded-t-lg">
        <div className="flex items-center gap-2">
           <div className={`p-1.5 rounded-md ${data.status === 'running' ? 'bg-blue-50' : 'bg-white border border-gray-200'}`}>
            <StatusIcon status={data.status} />
           </div>
           <span className="font-semibold text-gray-800 text-sm truncate max-w-[100px]" title={data.label}>
             {data.label}
           </span>
        </div>
        
        {isCallback && (
           <span className="text-[10px] font-bold px-1.5 py-0.5 rounded border bg-purple-100 text-purple-700 border-purple-200 flex items-center gap-1">
             <Webhook className="w-3 h-3" /> callback
           </span>
        )}

        {/* Only show method if it's an HTTP request */}
        {type === 'httpRequest' && data.config?.method && <MethodBadge method={data.config.method} />}
      </div>

      {/* Body Preview */}
      <div className="p-3 bg-white rounded-b-lg">
        <div className="text-xs text-gray-500 font-mono truncate mb-1">
          {type === 'wait' ? `延迟: 1000ms` : (data.config?.url || '未配置 URL')}
        </div>
        <div className="flex items-center justify-between mt-2">
           <div className="flex items-center gap-1 text-[10px] text-gray-400">
              <Clock className="w-3 h-3" />
              <span>{data.joinMode === 'ANY' ? '等待任意' : '等待所有'}</span>
           </div>
        </div>
      </div>

      {/* Output Handle */}
      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="!bg-gray-400 !w-3 !h-3 !-bottom-1.5 hover:!bg-blue-500 transition-colors" 
      />
    </div>
  );
};

export default memo(CustomNode);