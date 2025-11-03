import { nanoid } from 'nanoid';
import { Metric, Team } from './types';
import { TEAM_PATTERNS } from './constants';
import { calculateCost } from './cost-calculator';

function random(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

export function generateRealisticMetric(team: Team, timestamp: Date): Metric {
  const pattern = TEAM_PATTERNS[team.pattern];
  const model = randomChoice(pattern.models);
  const inputTokens = random(...pattern.inputRange);
  const outputTokens = random(...pattern.outputRange);
  const cost = calculateCost(model, inputTokens, outputTokens);

  return {
    id: nanoid(),
    timestamp: timestamp.toISOString(),
    project: team.project,
    user: randomChoice(team.users),
    model,
    metric: 'llm.request',
    inputTokens,
    outputTokens,
    cost
  };
}

export function generateHistoricalData(teams: Team[], days: number = 7): Metric[] {
  const metrics: Metric[] = [];
  const now = new Date();

  for (const team of teams) {
    const pattern = TEAM_PATTERNS[team.pattern];

    for (let day = 0; day < days; day++) {
      const date = new Date(now);
      date.setDate(date.getDate() - day);

      for (let i = 0; i < pattern.dailyVolume; i++) {
        // Distribute throughout the day (0-24 hours)
        const hour = Math.random() * 24;
        const timestamp = new Date(date);
        timestamp.setHours(hour);

        metrics.push(generateRealisticMetric(team, timestamp));
      }
    }
  }

  // Sort by timestamp
  return metrics.sort((a, b) =>
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
}
