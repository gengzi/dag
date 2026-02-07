import React from 'react';
import { Box, ArrowRightCircle, PlayCircle, StopCircle, Clock, Webhook } from 'lucide-react';

export const Sidebar = () => {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const DraggableItem = ({ type, label, icon: Icon, color }: { type: string, label: string, icon: any, color: string }) => (
    <div
      className={`
        flex items-center gap-3 p-3 mb-3 
        bg-white border border-gray-200 rounded-lg cursor-grab 
        hover:border-blue-500 hover:shadow-md transition-all shadow-sm
        active:cursor-grabbing
      `}
      onDragStart={(event) => onDragStart(event, type)}
      draggable
    >
      <Icon className={`w-5 h-5 ${color}`} />
      <span className="text-gray-700 font-medium text-sm">{label}</span>
    </div>
  );

  return (
    <div className="w-64 bg-gray-50 border-r border-gray-200 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 bg-white">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <Box className="w-5 h-5 text-blue-600" />
          组件库
        </h2>
        <p className="text-xs text-gray-500 mt-1">拖拽节点到画布</p>
      </div>
      
      <div className="p-4 overflow-y-auto flex-1">
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">流程控制</h3>
          <DraggableItem type="start" label="开始 (Start)" icon={PlayCircle} color="text-green-500" />
          <DraggableItem type="end" label="结束 (End)" icon={StopCircle} color="text-red-500" />
          <DraggableItem type="wait" label="等待/延时 (Wait)" icon={Clock} color="text-orange-500" />
          <DraggableItem type="callback" label="回调 (Callback)" icon={Webhook} color="text-purple-500" />
        </div>

        <div>
           <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">操作</h3>
           <DraggableItem type="httpRequest" label="HTTP 请求" icon={ArrowRightCircle} color="text-blue-500" />
        </div>
      </div>
    </div>
  );
};