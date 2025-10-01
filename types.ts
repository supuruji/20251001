
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  files?: Array<{ id: string; type: string; url: string }>;
  sources?: RetrieverResource[];
}

export type NodeStatus = 'running' | 'succeeded' | 'failed' | 'idle';

export interface WorkflowNode {
  id: string;
  title: string;
  type: string;
  status: NodeStatus;
  elapsed_time?: number;
  outputs?: any;
}

export interface RetrieverResource {
  position: number;
  dataset_id: string;
  dataset_name: string;
  document_id: string;
  document_name: string;
  segment_id: string;
  score: number;
  content: string;
}

// Dify Stream Event Types
export interface BaseEvent {
  event: string;
  task_id: string;
  conversation_id: string;
  message_id: string;
}

export interface WorkflowStartedEvent {
  event: 'workflow_started';
  workflow_run_id: string;
  data: {
    id: string;
    workflow_id: string;
    created_at: number;
  };
}

export interface NodeStartedEvent {
  event: 'node_started';
  workflow_run_id: string;
  data: {
    id: string;
    node_id: string;
    node_type: string;
    title: string;
    index: number;
    created_at: number;
  };
}

export interface NodeFinishedEvent {
  event: 'node_finished';
  workflow_run_id: string;
  data: {
    id: string;
    node_id: string;
    node_type: string;
    title: string;
    status: 'succeeded' | 'failed';
    elapsed_time: number;
    outputs?: any;
  };
}

export interface MessageEvent extends BaseEvent {
  event: 'message';
  answer: string;
}

export interface MessageFileEvent extends BaseEvent {
  event: 'message_file';
  id: string;
  type: 'image' | string;
  belongs_to: 'assistant';
  url: string;
}

export interface MessageEndEvent extends BaseEvent {
  event: 'message_end';
  metadata: {
    usage: any;
    retriever_resources?: RetrieverResource[];
  };
}

export interface WorkflowFinishedEvent {
  event: 'workflow_finished';
  workflow_run_id: string;
  data: {
    id: string;
    status: 'succeeded' | 'failed';
  };
}

export type DifyStreamEvent = WorkflowStartedEvent | NodeStartedEvent | NodeFinishedEvent | MessageEvent | MessageFileEvent | MessageEndEvent | WorkflowFinishedEvent;
