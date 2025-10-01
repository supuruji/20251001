
import React from 'react';
import type { RetrieverResource } from '../types';

interface SourceCardProps {
  source: RetrieverResource;
}

const SourceCard: React.FC<SourceCardProps> = ({ source }) => {
  return (
    <div className="bg-gray-800/70 p-3 rounded-lg border border-gray-600/50">
      <div className="flex items-center mb-1">
        <span className="inline-block bg-teal-500/20 text-teal-300 text-xs font-semibold px-2 py-1 rounded-full mr-2">
          {source.position}
        </span>
        <p className="text-sm font-semibold text-white truncate" title={source.document_name}>
          {source.document_name}
        </p>
      </div>
      <p className="text-xs text-gray-400 max-h-24 overflow-y-auto">
        {source.content}
      </p>
    </div>
  );
};

export default SourceCard;
