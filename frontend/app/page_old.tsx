'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Metric } from '@/lib/types';
import { DEMO_TEAMS } from '@/lib/constants';
import { calculateStats, groupByDay, groupByModel, groupByUser } from '@/lib/analytics';
import { formatCost, formatTokens } from '@/lib/cost-calculator';
import { Activity, DollarSign, Zap, Users, TrendingUp } from 'lucide-react';
import { LineChart, Line, PieChart, Pie, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, Cell, ResponsiveContainer } from 'recharts';
import { DemoMode } from '@/components/demo-mode';

export default function Dashboard() {
  const router = useRouter();
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('AI Chatbot');
  const [isLoading, setIsLoading] = useState(true);

  // Load metrics from FastAPI backend
  useEffect(() => {
    loadMetrics();
    const interval = setInterval(loadMetrics, 3000); // Poll every 3 seconds
    return () => clearInterval(interval);
  }, []);

  const loadMetrics = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/metrics');
      const data = await response.json();
      setMetrics(data);
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to load metrics:', error);
      setIsLoading(false);
    }
  };

  const handleNewMetric = useCallback((newMetric: Metric) => {
    setMetrics(prev => [...prev, newMetric]);
  }, []);

  const filteredMetrics = metrics.filter(m => m.project === selectedProject);
  const stats = calculateStats(filteredMetrics);

  // Prepare chart data
  const dailyData = Array.from(groupByDay(filteredMetrics)).map(([date, dayMetrics]) => ({
    date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    cost: dayMetrics.reduce((sum, m) => sum + m.cost, 0),
    tokens: dayMetrics.reduce((sum, m) => sum + m.inputTokens + m.outputTokens, 0),
    requests: dayMetrics.length
  })).slice(-7);

  const modelData = Array.from(groupByModel(filteredMetrics)).map(([model, cost]) => ({
    name: model,
    value: cost
  }));

  const userData = Array.from(groupByUser(filteredMetrics))
    .map(([user, cost]) => ({
      name: user.split('@')[0],
      cost
    }))
    .sort((a, b) => b.cost - a.cost)
    .slice(0, 5);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  const selectedTeam = DEMO_TEAMS.find(t => t.project === selectedProject);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading TokenPulse...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">TokenPulse</h1>
                <p className="text-sm text-purple-300">Acme AI • Cost Analytics</p>
              </div>
            </div>

            {/* Project Selector */}
            <div className="flex items-center gap-4">
              {DEMO_TEAMS.map(team => (
                <button
                  key={team.id}
                  onClick={() => {
                    const routeMap: Record<string, string> = {
                      'AI Chatbot': '/product',
                      'Content Generator': '/marketing',
                      'Code Assistant': '/engineering'
                    };
                    const route = routeMap[team.project];
                    if (route) {
                      router.push(route);
                    } else {
                      setSelectedProject(team.project);
                    }
                  }}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    selectedProject === team.project
                      ? 'bg-white/20 text-white shadow-lg'
                      : 'bg-white/5 text-white/60 hover:bg-white/10'
                  }`}
                >
                  {team.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-purple-300">Total Cost (7d)</span>
              <DollarSign className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-bold">{formatCost(stats.totalCost)}</div>
            <div className="text-xs text-white/50 mt-1">
              Avg: {formatCost(stats.averageCostPerRequest)}/req
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-purple-300">Total Tokens</span>
              <Activity className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-3xl font-bold">{formatTokens(stats.totalTokens)}</div>
            <div className="text-xs text-white/50 mt-1">{stats.totalRequests} requests</div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-purple-300">Top Model</span>
              <TrendingUp className="w-5 h-5 text-purple-400" />
            </div>
            <div className="text-xl font-bold truncate">{stats.topModel}</div>
            <div className="text-xs text-white/50 mt-1">Most used</div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-purple-300">Top User</span>
              <Users className="w-5 h-5 text-orange-400" />
            </div>
            <div className="text-lg font-bold truncate">{stats.topUser.split('@')[0]}</div>
            <div className="text-xs text-white/50 mt-1">Highest usage</div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Daily Cost Trend */}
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
                <Line type="monotone" dataKey="cost" stroke="#3b82f6" strokeWidth={2} name="Cost ($)" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Model Distribution */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
            <h3 className="text-lg font-semibold mb-4">Cost by Model</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={modelData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name.split('-')[0]} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {modelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                  formatter={(value: number) => formatCost(value)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* User Comparison */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10 mb-8">
          <h3 className="text-lg font-semibold mb-4">Top Users by Cost</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={userData}>
              <XAxis dataKey="name" stroke="#fff" opacity={0.5} />
              <YAxis stroke="#fff" opacity={0.5} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                formatter={(value: number) => formatCost(value)}
              />
              <Bar dataKey="cost" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Demo Mode */}
        <div className="mb-8">
          <DemoMode onNewMetric={handleNewMetric} />
        </div>

        {/* Recent Activity */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/10">
          <h3 className="text-lg font-semibold mb-4">Recent Requests</h3>
          <div className="space-y-2">
            {filteredMetrics.slice(-10).reverse().map((metric) => (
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
