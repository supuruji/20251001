
import React from 'react';
import type { WorkflowNode } from '../types';
import NodeStatus from './NodeStatus';

interface SidebarProps {
  nodes: WorkflowNode[];
}

const getIconForNodeType = (type: string) => {
  switch (type) {
    case 'start': return '🏁';
    case 'llm': return '🧠';
    case 'knowledge-retrieval': return '📚';
    case 'tool': return '🛠️';
    case 'answer': return '💬';
    default: return '⚙️';
  }
}


const Sidebar: React.FC<SidebarProps> = ({ nodes }) => {
  const nodeMap: { [key: string]: string } = {
    'start': '시작',
    'question-classifier': '질문 분류기',
    'gemini-image-generate-a': '이미지 생성',
    'llm-2': 'LLM 2',
    'google-search': 'Google 검색',
    'code-executor': '코드 실행',
    'llm-3': 'LLM 3',
    'knowledge-retrieval': '지식 검색',
    'llm-4': 'LLM 4',
    'llm': 'LLM',
    'answer': '답변'
  };

  const getTranslatedTitle = (title: string) => {
    // Attempt to match against known keys, otherwise return original title
    const key = title.toLowerCase().replace(/\s+/g, '-');
    return nodeMap[key] || title;
  }

  return (
    <aside className="w-72 bg-gray-900/80 backdrop-blur-sm border-r border-gray-700 p-4 flex flex-col h-full overflow-y-auto">
      <h2 className="text-lg font-semibold mb-4 text-white">Workflow Status</h2>
      <div className="space-y-3">
        {nodes.length > 0 ? (
          nodes.map((node, index) => (
            <NodeStatus 
              key={`${node.id}-${index}`} 
              icon={getIconForNodeType(node.type)}
              title={getTranslatedTitle(node.title)} 
              status={node.status} 
              duration={node.elapsed_time}
            />
          ))
        ) : (
          <div className="text-gray-500 text-sm">Waiting for a new prompt to start the workflow...</div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
