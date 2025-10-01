
import React, { useState, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import type { Message, WorkflowNode, DifyStreamEvent } from './types';
import { streamChat } from './services/difyService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [workflowNodes, setWorkflowNodes] = useState<WorkflowNode[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const conversationIdRef = useRef<string | null>(null);

  const handleSendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', text };
    const botMessagePlaceholder: Message = { id: (Date.now() + 1).toString(), role: 'assistant', text: '', files: [], sources: [] };
    
    setMessages(prev => [...prev, userMessage, botMessagePlaceholder]);
    setIsLoading(true);

    await streamChat(text, conversationIdRef.current, {
      onUpdate: (event: DifyStreamEvent) => {
        switch (event.event) {
          case 'workflow_started':
            setWorkflowNodes([]);
            break;
          case 'node_started':
            setWorkflowNodes(prev => [
              ...prev,
              {
                id: event.data.node_id,
                title: event.data.title,
                type: event.data.node_type,
                status: 'running',
              }
            ]);
            break;
          case 'node_finished':
            setWorkflowNodes(prev => prev.map(node =>
              node.id === event.data.node_id
                ? { ...node, status: event.data.status, elapsed_time: event.data.elapsed_time, outputs: event.data.outputs }
                : node
            ));
            break;
          case 'message':
            setMessages(prev => prev.map(msg =>
              msg.id === botMessagePlaceholder.id ? { ...msg, text: msg.text + event.answer } : msg
            ));
            if (event.conversation_id) {
              conversationIdRef.current = event.conversation_id;
            }
            break;
          case 'message_file':
            setMessages(prev => prev.map(msg =>
              msg.id === botMessagePlaceholder.id
                ? { ...msg, files: [...(msg.files || []), { id: event.id, type: event.type, url: event.url }] }
                : msg
            ));
            break;
          case 'message_end':
            setMessages(prev => prev.map(msg =>
              msg.id === botMessagePlaceholder.id
                ? { ...msg, sources: event.metadata.retriever_resources || [] }
                : msg
            ));
            if (event.conversation_id) {
              conversationIdRef.current = event.conversation_id;
            }
            break;
        }
      },
      onError: (error) => {
        console.error('Streaming error:', error);
        setMessages(prev => prev.map(msg =>
            msg.id === botMessagePlaceholder.id ? { ...msg, text: `An error occurred: ${error.message}` } : msg
          ));
      },
      onClose: () => {
        setIsLoading(false);
      }
    });
  }, []);

  return (
    <div className="flex h-screen w-screen text-gray-200 bg-gray-900 bg-[radial-gradient(#444_1px,transparent_1px)] [background-size:16px_16px]">
      <Sidebar nodes={workflowNodes} />
      <div className="flex-1 flex flex-col h-screen">
        <header className="p-4 border-b border-gray-700 bg-gray-900/80 backdrop-blur-sm">
          <h1 className="text-xl font-bold text-center">ChatGPT Clone</h1>
        </header>
        <ChatWindow messages={messages} isLoading={isLoading} onSendMessage={handleSendMessage} />
      </div>
    </div>
  );
};

export default App;
