'use client';

import { useState, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';
import { DEMO_TEAMS } from '@/lib/constants';
import { generateRealisticMetric } from '@/lib/data-generator';
import { Metric } from '@/lib/types';
import { formatCost } from '@/lib/cost-calculator';

interface DemoModeProps {
  onNewMetric: (metric: Metric) => void;
}

export function DemoMode({ onNewMetric }: DemoModeProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [recentEvents, setRecentEvents] = useState<Metric[]>([]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      // Pick a random team
      const team = DEMO_TEAMS[Math.floor(Math.random() * DEMO_TEAMS.length)];

      // Generate a new metric
      const metric = generateRealisticMetric(team, new Date());

      // Add to recent events (keep last 5)
      setRecentEvents(prev => [metric, ...prev].slice(0, 5));

      // Send to API
      fetch('/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(metric)
      }).catch(console.error);

      // Notify parent
      onNewMetric(metric);
    }, 2000); // New event every 2 seconds

    return () => clearInterval(interval);
  }, [isRunning, onNewMetric]);

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Live Activity Simulator</h3>
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
            isRunning
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4" />
              Pause Demo
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Start Demo
            </>
          )}
        </button>
      </div>

      <div className="space-y-2">
        {recentEvents.length === 0 ? (
          <div className="text-center text-white/50 py-8">
            Click "Start Demo" to simulate live LLM requests
          </div>
        ) : (
          recentEvents.map((event) => (
            <div
              key={event.id}
              className="flex items-center justify-between p-3 bg-gradient-to-r from-green-500/20 to-transparent rounded-lg animate-slide-in border border-green-500/20"
            >
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-green-300">{event.model}</span>
                    <span className="text-xs text-white/40">•</span>
                    <span className="text-xs text-white/60">{event.project}</span>
                  </div>
                  <div className="text-xs text-white/50">{event.user.split('@')[0]}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold text-green-400">{formatCost(event.cost)}</div>
                <div className="text-xs text-white/50">
                  {event.inputTokens + event.outputTokens} tokens
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
