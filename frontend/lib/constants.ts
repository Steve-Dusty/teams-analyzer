import { Team } from './types';

export const DEMO_TEAMS: Team[] = [
  {
    id: 'product',
    name: 'Product Team',
    project: 'AI Chatbot',
    pattern: 'high-volume-gpt4',
    users: ['alice@acme.ai', 'bob@acme.ai'],
    color: '#3b82f6'
  },
  {
    id: 'marketing',
    name: 'Marketing Team',
    project: 'Content Generator',
    pattern: 'mixed-models',
    users: ['john@acme.ai', 'sarah@acme.ai', 'mike@acme.ai'],
    color: '#10b981'
  },
  {
    id: 'engineering',
    name: 'Engineering Team',
    project: 'Code Assistant',
    pattern: 'claude-heavy',
    users: ['dev@acme.ai', 'jane@acme.ai'],
    color: '#8b5cf6'
  }
];

// Pricing per 1M tokens (in dollars)
export const MODEL_PRICING = {
  'gpt-4o': { input: 2.50, output: 10.00 },
  'gpt-4o-mini': { input: 0.15, output: 0.60 },
  'gpt-4-turbo': { input: 10.00, output: 30.00 },
  'claude-3-5-sonnet': { input: 3.00, output: 15.00 },
  'claude-3-5-haiku': { input: 0.80, output: 4.00 },
  'claude-3-opus': { input: 15.00, output: 75.00 },
  'gemini-1.5-pro': { input: 1.25, output: 5.00 },
  'gemini-1.5-flash': { input: 0.075, output: 0.30 },
} as const;

export const TEAM_PATTERNS = {
  'high-volume-gpt4': {
    models: ['gpt-4o'],
    inputRange: [100, 1000] as [number, number],
    outputRange: [50, 500] as [number, number],
    dailyVolume: 500
  },
  'mixed-models': {
    models: ['gpt-4o', 'claude-3-5-sonnet', 'gpt-4o-mini', 'claude-3-5-haiku'],
    inputRange: [50, 300] as [number, number],
    outputRange: [200, 1000] as [number, number],
    dailyVolume: 200
  },
  'claude-heavy': {
    models: ['claude-3-5-haiku', 'claude-3-5-sonnet'],
    inputRange: [500, 2000] as [number, number],
    outputRange: [100, 400] as [number, number],
    dailyVolume: 50
  }
} as const;
