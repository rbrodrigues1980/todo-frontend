export interface UpdateTaskRequest {
  description: string;
  priority: 'Alta' | 'Média' | 'Baixa';
}
