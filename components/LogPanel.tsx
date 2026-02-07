import React from 'react';
import { Terminal, XCircle, CheckCircle, Info } from 'lucide-react';
import { LogEntry } from '../types';

interface LogPanelProps {
  logs: LogEntry[];
}

export const LogPanel: React.FC<LogPanelProps> = ({ logs }) => {
  return (
    <div className="h-48 bg-white border-t border-gray-200 flex flex-col">
      <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
        <Terminal className="w-4 h-4 text-gray-500" />
        <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">控制台日志 (Console)</span>
      </div>
      <div className="flex-1 overflow-y-auto p-2 font-mono text-xs space-y-1 bg-white">
        {logs.length === 0 ? (
          <div className="text-gray-400 italic px-2 py-2">等待运行模拟...</div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex gap-3 hover:bg-gray-50 px-2 py-1.5 rounded border-b border-gray-50 last:border-0">
              <span className="text-gray-400 shrink-0 w-20">{log.timestamp}</span>
              <div className="shrink-0 pt-0.5">
                {log.type === 'success' && <CheckCircle className="w-3 h-3 text-green-500" />}
                {log.type === 'error' && <XCircle className="w-3 h-3 text-red-500" />}
                {log.type === 'info' && <Info className="w-3 h-3 text-blue-500" />}
              </div>
              <span className={`
                break-all
                ${log.type === 'success' ? 'text-green-700' : ''}
                ${log.type === 'error' ? 'text-red-700' : ''}
                ${log.type === 'info' ? 'text-blue-700' : ''}
              `}>
                <span className="text-gray-500 mr-2">[{log.nodeId}]</span>
                {log.message}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};