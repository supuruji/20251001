
import React from 'react';
import type { NodeStatus as StatusType } from '../types';

interface NodeStatusProps {
  icon: string;
  title: string;
  status: StatusType;
  duration?: number;
}

const StatusIndicator: React.FC<{ status: StatusType }> = ({ status }) => {
  switch (status) {
    case 'running':
      return <div className="w-3 h-3 rounded-full bg-yellow-500 animate-pulse" title="Running"></div>;
    case 'succeeded':
      return <div className="w-3 h-3 rounded-full bg-green-500" title="Succeeded"></div>;
    case 'failed':
      return <div className="w-3 h-3 rounded-full bg-red-500" title="Failed"></div>;
    default:
      return <div className="w-3 h-3 rounded-full bg-gray-600" title="Idle"></div>;
  }
};

const NodeStatus: React.FC<NodeStatusProps> = ({ icon, title, status, duration }) => {
  return (
    <div className="flex items-center p-3 bg-gray-800 rounded-lg transition-all duration-300 hover:bg-gray-700/50">
      <div className="flex items-center justify-center w-8 h-8 mr-3 text-xl bg-gray-700 rounded-md">
        {icon}
      </div>
      <div className="flex-1">
        <p className="font-medium text-white text-sm">{title}</p>
        <div className="flex items-center mt-1">
          <StatusIndicator status={status} />
          <p className="ml-2 text-xs text-gray-400 capitalize">
            {status}
            {duration && ` in ${duration.toFixed(2)}s`}
          </p>
        </div>
      </div>
    </div>
  );
};

export default NodeStatus;
