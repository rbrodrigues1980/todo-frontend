export interface CreateTaskRequest {
  description: string;
  priority: 'Alta' | 'Média' | 'Baixa';
}
