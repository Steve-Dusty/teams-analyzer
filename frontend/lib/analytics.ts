import { Metric, DashboardStats } from './types';

export function calculateStats(metrics: Metric[]): DashboardStats {
  if (metrics.length === 0) {
    return {
      totalCost: 0,
      totalTokens: 0,
      totalRequests: 0,
      topUser: 'N/A',
      topModel: 'N/A',
      averageCostPerRequest: 0
    };
  }

  const totalCost = metrics.reduce((sum, m) => sum + m.cost, 0);
  const totalTokens = metrics.reduce((sum, m) => sum + m.inputTokens + m.outputTokens, 0);
  const totalRequests = metrics.length;

  // Find top user
  const userCosts = new Map<string, number>();
  metrics.forEach(m => {
    userCosts.set(m.user, (userCosts.get(m.user) || 0) + m.cost);
  });
  const topUser = Array.from(userCosts.entries())
    .sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

  // Find top model
  const modelCounts = new Map<string, number>();
  metrics.forEach(m => {
    modelCounts.set(m.model, (modelCounts.get(m.model) || 0) + 1);
  });
  const topModel = Array.from(modelCounts.entries())
    .sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

  return {
    totalCost,
    totalTokens,
    totalRequests,
    topUser,
    topModel,
    averageCostPerRequest: totalCost / totalRequests
  };
}

export function groupByDay(metrics: Metric[]): Map<string, Metric[]> {
  const grouped = new Map<string, Metric[]>();

  metrics.forEach(metric => {
    const date = new Date(metric.timestamp);
    const dateKey = date.toISOString().split('T')[0];

    if (!grouped.has(dateKey)) {
      grouped.set(dateKey, []);
    }
    grouped.get(dateKey)!.push(metric);
  });

  return grouped;
}

export function groupByModel(metrics: Metric[]): Map<string, number> {
  const grouped = new Map<string, number>();

  metrics.forEach(metric => {
    const current = grouped.get(metric.model) || 0;
    grouped.set(metric.model, current + metric.cost);
  });

  return grouped;
}

export function groupByUser(metrics: Metric[]): Map<string, number> {
  const grouped = new Map<string, number>();

  metrics.forEach(metric => {
    const current = grouped.get(metric.user) || 0;
    grouped.set(metric.user, current + metric.cost);
  });

  return grouped;
}
