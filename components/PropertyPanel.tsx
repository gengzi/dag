import React, { useState, useEffect } from 'react';
import { Node } from 'reactflow';
import { Settings, Code, Activity, ShieldCheck, Trash2, Plus, Webhook } from 'lucide-react';
import { NodeData, Assertion } from '../types';

interface PropertyPanelProps {
  node: Node<NodeData> | null;
  onUpdate: (id: string, data: Partial<NodeData>) => void;
  onDelete: (id: string) => void;
}

const Tabs = [
  { key: 'Basic', label: '基础' },
  { key: 'Params', label: '参数' },
  { key: 'Assertions', label: '断言' },
  { key: 'Advanced', label: '高级' }
];

export const PropertyPanel: React.FC<PropertyPanelProps> = ({ node, onUpdate, onDelete }) => {
  const [activeTab, setActiveTab] = useState('Basic');
  
  if (!node) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 flex items-center justify-center h-full text-gray-400">
        <div className="text-center">
          <Settings className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>请选择一个节点进行编辑</p>
        </div>
      </div>
    );
  }

  // Helper to handle nested config updates
  const updateConfig = (key: string, value: any) => {
    onUpdate(node.id, {
      config: { ...node.data.config, [key]: value }
    });
  };

  const updateLoopPolicy = (key: string, value: any) => {
    onUpdate(node.id, {
      loopPolicy: { ...node.data.loopPolicy, [key]: value }
    });
  };

  const addAssertion = () => {
    const newAssertion: Assertion = {
      id: Math.random().toString(36).substr(2, 9),
      key: 'status',
      operator: '==',
      value: '200'
    };
    onUpdate(node.id, {
      assertions: [...(node.data.assertions || []), newAssertion]
    });
  };

  const removeAssertion = (id: string) => {
     onUpdate(node.id, {
      assertions: node.data.assertions.filter(a => a.id !== id)
    });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'Basic':
        return (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">节点名称</label>
              <input
                type="text"
                value={node.data.label}
                onChange={(e) => onUpdate(node.id, { label: e.target.value })}
                className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
            </div>
            
            {/* Callback Node Config */}
            {node.type === 'callback' && (
              <>
                 <div className="p-3 bg-purple-50 border border-purple-100 rounded-md mb-2">
                    <div className="flex items-center gap-2 mb-2 text-purple-700">
                       <Webhook className="w-4 h-4" />
                       <span className="text-xs font-bold">Callback 配置</span>
                    </div>
                    <p className="text-[10px] text-purple-600 mb-3">
                       模拟等待外部系统的回调请求。
                    </p>
                 </div>
                 <div>
                   <label className="block text-xs font-medium text-gray-500 mb-1">回调路径 (Webhook URL)</label>
                   <input
                      type="text"
                      value={node.data.config.url}
                      onChange={(e) => updateConfig('url', e.target.value)}
                      placeholder="/hooks/callback/..."
                      className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                    />
                 </div>
                 <div>
                   <label className="block text-xs font-medium text-gray-500 mb-1">超时时间 (ms)</label>
                   <input
                      type="number"
                      value={node.data.config.timeout || 30000}
                      onChange={(e) => updateConfig('timeout', parseInt(e.target.value))}
                      placeholder="30000"
                      className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                    />
                 </div>
              </>
            )}

            {/* HTTP Request Config */}
            {node.type === 'httpRequest' && (
              <>
                <div className="grid grid-cols-3 gap-2">
                   <div className="col-span-1">
                      <label className="block text-xs font-medium text-gray-500 mb-1">请求方法</label>
                      <select
                        value={node.data.config.method}
                        onChange={(e) => updateConfig('method', e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                      >
                        {['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].map(m => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                   </div>
                   <div className="col-span-2">
                     <label className="block text-xs font-medium text-gray-500 mb-1">请求 URL</label>
                     <input
                        type="text"
                        value={node.data.config.url}
                        onChange={(e) => updateConfig('url', e.target.value)}
                        placeholder="https://api.example.com"
                        className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                      />
                   </div>
                </div>
                <p className="text-[10px] text-gray-400">支持 <span className="text-orange-500">{'{{variable}}'}</span> 变量插值。</p>
              </>
            )}
          </div>
        );

      case 'Params':
         if (node.type !== 'httpRequest' && node.type !== 'callback') return <div className="text-gray-400 text-sm p-4 text-center">此节点类型无需配置</div>;
         return (
          <div className="space-y-4 animate-in fade-in duration-300">
             {node.type === 'callback' && (
               <div className="bg-yellow-50 p-2 rounded border border-yellow-100 text-xs text-yellow-700 mb-2">
                 在此处定义期望接收到的回调 Body 结构（用于Mock）。
               </div>
             )}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">{node.type === 'callback' ? 'Expected Body (JSON)' : 'Request Body (JSON)'}</label>
              <textarea
                value={node.data.config.body}
                onChange={(e) => updateConfig('body', e.target.value)}
                className="w-full h-40 bg-gray-50 border border-gray-300 rounded p-3 text-xs font-mono text-gray-800 focus:outline-none focus:border-blue-500"
                spellCheck={false}
              />
            </div>
          </div>
        );

      case 'Assertions':
        if (node.type !== 'httpRequest' && node.type !== 'callback') return <div className="text-gray-400 text-sm p-4 text-center">此节点类型无需配置</div>;
        return (
           <div className="space-y-4 animate-in fade-in duration-300">
             <div className="flex justify-between items-center mb-2">
               <span className="text-xs font-medium text-gray-500">
                 {node.type === 'callback' ? '匹配规则' : '校验规则'}
               </span>
               <button onClick={addAssertion} className="text-blue-500 hover:text-blue-600 p-1">
                 <Plus className="w-4 h-4" />
               </button>
             </div>
             
             {node.data.assertions?.map((assertion) => (
               <div key={assertion.id} className="flex gap-2 items-center bg-gray-50 p-2 rounded border border-gray-200">
                 <input 
                   className="w-1/3 bg-transparent border-b border-gray-300 text-xs text-gray-800 focus:outline-none focus:border-blue-500"
                   value={assertion.key}
                   placeholder="Key"
                   onChange={(e) => {
                      const newAssertions = node.data.assertions.map(a => a.id === assertion.id ? { ...a, key: e.target.value } : a);
                      onUpdate(node.id, { assertions: newAssertions });
                   }}
                 />
                 <select 
                   className="w-1/4 bg-transparent text-xs text-gray-600 focus:outline-none"
                   value={assertion.operator}
                   onChange={(e) => {
                      const newAssertions = node.data.assertions.map(a => a.id === assertion.id ? { ...a, operator: e.target.value as any } : a);
                      onUpdate(node.id, { assertions: newAssertions });
                   }}
                 >
                   <option value="==">==</option>
                   <option value="!=">!=</option>
                   <option value=">">&gt;</option>
                   <option value="<">&lt;</option>
                   <option value="contains">包含</option>
                 </select>
                 <input 
                   className="w-1/3 bg-transparent border-b border-gray-300 text-xs text-gray-800 focus:outline-none focus:border-blue-500"
                   value={assertion.value}
                   placeholder="Value"
                   onChange={(e) => {
                      const newAssertions = node.data.assertions.map(a => a.id === assertion.id ? { ...a, value: e.target.value } : a);
                      onUpdate(node.id, { assertions: newAssertions });
                   }}
                 />
                 <button onClick={() => removeAssertion(assertion.id)} className="text-gray-400 hover:text-red-500">
                   <Trash2 className="w-3 h-3" />
                 </button>
               </div>
             ))}
           </div>
        );

      case 'Advanced':
        return (
          <div className="space-y-6 animate-in fade-in duration-300">
             {/* Loop Policy */}
             <div className="bg-gray-50 p-3 rounded border border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-gray-700">循环策略 (Loop Policy)</label>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={node.data.loopPolicy?.enabled || false}
                      onChange={(e) => updateLoopPolicy('enabled', e.target.checked)}
                    />
                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {node.data.loopPolicy?.enabled && (
                  <div className="space-y-3 pl-1">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">策略类型</label>
                      <select 
                        value={node.data.loopPolicy.type}
                        onChange={(e) => updateLoopPolicy('type', e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-1.5 text-xs text-gray-800"
                      >
                        <option value="fixed_count">固定次数 (Fixed Count)</option>
                        <option value="until_success">直到成功 (Until Success)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">
                        {node.data.loopPolicy.type === 'fixed_count' ? '循环次数' : '最大重试次数'}
                      </label>
                      <input 
                        type="number"
                        value={node.data.loopPolicy.maxAttempts}
                        onChange={(e) => updateLoopPolicy('maxAttempts', parseInt(e.target.value))}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-1.5 text-xs text-gray-800"
                        min="1"
                        max="20"
                      />
                    </div>
                  </div>
                )}
             </div>

             {/* Join Mode */}
             <div className="bg-gray-50 p-3 rounded border border-gray-200">
                <label className="block text-sm font-medium text-gray-700 mb-2">汇聚模式 (Join Mode)</label>
                <select 
                  value={node.data.joinMode}
                  onChange={(e) => onUpdate(node.id, { joinMode: e.target.value as any })}
                  className="w-full bg-white border border-gray-300 rounded px-2 py-2 text-sm text-gray-800"
                >
                  <option value="ALL">等待所有 (Wait All)</option>
                  <option value="ANY">等待任意 (Wait Any/Race)</option>
                </select>
                <p className="text-[10px] text-gray-400 mt-2">
                  控制当有多个上游节点连接时的执行逻辑。
                </p>
             </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col h-full shadow-xl z-20">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
        <div>
          <h2 className="text-lg font-bold text-gray-800">{node.type === 'httpRequest' ? 'HTTP 请求' : node.type === 'callback' ? '回调 (Callback)' : node.type}</h2>
          <p className="text-xs text-gray-400 font-mono mt-0.5">{node.id}</p>
        </div>
        <button onClick={() => onDelete(node.id)} className="text-gray-400 hover:text-red-500 transition-colors" title="删除节点">
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      <div className="flex border-b border-gray-200 bg-white">
        {Tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`
              flex-1 py-3 text-xs font-medium border-b-2 transition-colors
              ${activeTab === tab.key ? 'border-blue-500 text-blue-600 bg-blue-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}
            `}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        {renderContent()}
      </div>
      
      <div className="p-3 border-t border-gray-200 text-center">
        <span className="text-[10px] text-gray-400 uppercase tracking-widest">配置面板</span>
      </div>
    </div>
  );
};