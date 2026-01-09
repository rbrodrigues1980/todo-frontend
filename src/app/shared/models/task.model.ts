export interface Task {
  id: string;
  description: string;
  priority: 'Alta' | 'Média' | 'Baixa';
  done: boolean;
  createdAt: string;
}

export interface PendingTasksResponse {
  items: Task[];
  count: number;
}
