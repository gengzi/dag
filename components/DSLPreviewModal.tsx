import React, { useState } from 'react';
import { X, Copy, Download, Check } from 'lucide-react';

interface DSLPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  data: any;
}

export const DSLPreviewModal: React.FC<DSLPreviewModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  data
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const jsonString = JSON.stringify(data, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-lg shadow-2xl w-[800px] max-h-[80vh] flex flex-col border border-gray-200 transform transition-all scale-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50 rounded-t-lg">
          <div>
             <h3 className="text-lg font-bold text-gray-800">DSL 预览 (JSON)</h3>
             <p className="text-xs text-gray-500 mt-0.5">请确认导出的配置内容</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-0 bg-slate-900 relative group">
           <button 
             onClick={handleCopy}
             className="absolute top-4 right-4 p-2 bg-slate-800 text-slate-300 rounded border border-slate-700 hover:bg-slate-700 transition-all opacity-0 group-hover:opacity-100 flex items-center gap-2 text-xs font-medium"
           >
             {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
             {copied ? '已复制' : '复制'}
           </button>
           <pre className="p-6 text-sm font-mono text-blue-300 leading-relaxed">
             <code>{jsonString}</code>
           </pre>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3 rounded-b-lg">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors"
          >
            取消
          </button>
          <button 
            onClick={onConfirm}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded shadow-md shadow-blue-200 transition-all"
          >
            <Download className="w-4 h-4" />
            确认导出
          </button>
        </div>
      </div>
    </div>
  );
};