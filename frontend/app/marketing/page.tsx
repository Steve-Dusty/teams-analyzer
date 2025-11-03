'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Metric } from '@/lib/types';
import { calculateStats, groupByDay, groupByUser } from '@/lib/analytics';
import { formatCost, formatTokens } from '@/lib/cost-calculator';
import { Activity, DollarSign, Users, ArrowLeft } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function MarketingTeam() {
  const router = useRouter();
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
    const interval = setInterval(loadMetrics, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadMetrics = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/metrics/Content%20Generator');
      const data = await response.json();
      setMetrics(data);
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load metrics:', error);
      setIsLoading(false);
    }
  };

  const stats = calculateStats(metrics);

  const dailyData = Array.from(groupByDay(metrics)).map(([date, dayMetrics]) => ({
    date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    cost: dayMetrics.reduce((sum, m) => sum + m.cost, 0),
    tokens: dayMetrics.reduce((sum, m) => sum + m.inputTokens + m.outputTokens, 0),
    requests: dayMetrics.length
  })).slice(-7);

  const userData = Array.from(groupByUser(metrics))
    .map(([user, cost]) => ({
      name: user.split('@')[0],
      cost
    }))
    .sort((a, b) => b.cost - a.cost);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading Marketing Team...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-900 to-slate-900 text-white">
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => router.push('/')} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold">Marketing Team</h1>
                <p className="text-sm text-green-300">Content Generator</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-green-300">Total Cost</span>
              <DollarSign className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-bold">{formatCost(stats.totalCost)}</div>
            <div className="text-xs text-white/50 mt-1">
              Avg: {formatCost(stats.averageCostPerRequest)}/req
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-green-300">Total Tokens</span>
              <Activity className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-3xl font-bold">{formatTokens(stats.totalTokens)}</div>
            <div className="text-xs text-white/50 mt-1">{stats.totalRequests} requests</div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-green-300">Top Marketer</span>
              <Users className="w-5 h-5 text-orange-400" />
            </div>
            <div className="text-xl font-bold truncate">{stats.topUser.split('@')[0]}</div>
            <div className="text-xs text-white/50 mt-1">Highest usage</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
            <h3 className="text-lg font-semibold mb-4">Daily Cost Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={dailyData}>
                <XAxis dataKey="date" stroke="#fff" opacity={0.5} />
                <YAxis stroke="#fff" opacity={0.5} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Legend />
                <Line type="monotone" dataKey="cost" stroke="#10b981" strokeWidth={2} name="Cost ($)" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
            <h3 className="text-lg font-semibold mb-4">Team Member Usage</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={userData}>
                <XAxis dataKey="name" stroke="#fff" opacity={0.5} />
                <YAxis stroke="#fff" opacity={0.5} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                  formatter={(value: number) => formatCost(value)}
                />
                <Bar dataKey="cost" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold mb-4">Recent Requests</h3>
          <div className="space-y-2">
            {metrics.slice(-10).reverse().map((metric) => (
              <div
                key={metric.id}
                className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-sm font-medium">{metric.model}</span>
                  <span className="text-xs text-white/50">{metric.user.split('@')[0]}</span>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-white/70">{metric.inputTokens + metric.outputTokens} tokens</span>
                  <span className="font-semibold text-green-400">{formatCost(metric.cost)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
