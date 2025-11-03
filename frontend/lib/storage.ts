import { Metric } from './types';

// In-memory storage (since we're not using a database)
let metricsStore: Metric[] = [];

export function getMetrics(): Metric[] {
  return metricsStore;
}

export function addMetric(metric: Metric): void {
  metricsStore.push(metric);
}

export function addMetrics(metrics: Metric[]): void {
  metricsStore.push(...metrics);
}

export function clearMetrics(): void {
  metricsStore = [];
}

export function getMetricsByProject(project: string): Metric[] {
  return metricsStore.filter(m => m.project === project);
}

export function getMetricsByDateRange(start: Date, end: Date): Metric[] {
  return metricsStore.filter(m => {
    const timestamp = new Date(m.timestamp);
    return timestamp >= start && timestamp <= end;
  });
}

export function getMetricsCount(): number {
  return metricsStore.length;
}
