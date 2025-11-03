export interface Metric {
  id: string;
  timestamp: string;
  project: string;
  user: string;
  model: string;
  metric: string;
  inputTokens: number;
  outputTokens: number;
  cachedTokens?: number;
  reasoningTokens?: number;
  cost: number;
  prompt?: string;
  response?: string;
}

export interface Team {
  id: string;
  name: string;
  project: string;
  pattern: 'high-volume-gpt4' | 'mixed-models' | 'claude-heavy';
  users: string[];
  color: string;
}

export interface DashboardStats {
  totalCost: number;
  totalTokens: number;
  totalRequests: number;
  topUser: string;
  topModel: string;
  averageCostPerRequest: number;
}
