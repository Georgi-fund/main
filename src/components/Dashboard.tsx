import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { TrendingUp, TrendingDown, DollarSign, Building2, Target, Sparkles } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Badge } from './ui/badge';

const performanceData = [
  { month: 'Jan', value: 45, benchmark: 42 },
  { month: 'Feb', value: 52, benchmark: 45 },
  { month: 'Mar', value: 48, benchmark: 47 },
  { month: 'Apr', value: 61, benchmark: 50 },
  { month: 'May', value: 58, benchmark: 52 },
  { month: 'Jun', value: 67, benchmark: 55 },
];

const portfolioAllocation = [
  { name: 'Seed', value: 15, color: '#3b82f6' },
  { name: 'Series A', value: 35, color: '#8b5cf6' },
  { name: 'Series B', value: 30, color: '#ec4899' },
  { name: 'Growth', value: 20, color: '#10b981' },
];

const capitalCallData = [
  { quarter: 'Q1 24', amount: 12.5 },
  { quarter: 'Q2 24', amount: 8.3 },
  { quarter: 'Q3 24', amount: 15.2 },
  { quarter: 'Q4 24', amount: 9.8 },
];

export function Dashboard() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-gray-900 mb-2">Portfolio Overview</h2>
        <p className="text-gray-600">Real-time insights powered by AI</p>
      </div>

      {/* AI Insights Banner */}
      <Card className="mb-6 border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-gray-900 mb-1">AI Insights</h3>
              <p className="text-sm text-gray-600 mb-2">Portfolio performance is trending 8.2% above benchmark. Series B companies showing strong revenue growth (+127% YoY). Consider rebalancing allocation for Q1 2025.</p>
              <div className="flex gap-2">
                <Badge variant="secondary" className="bg-white">Outperforming</Badge>
                <Badge variant="secondary" className="bg-white">Low Risk</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">Total AUM</CardTitle>
            <DollarSign className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-gray-900 mb-1">$487.2M</div>
            <div className="flex items-center gap-1 text-sm text-green-600">
              <TrendingUp className="h-3 w-3" />
              <span>+12.5% QoQ</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">Portfolio IRR</CardTitle>
            <Target className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-gray-900 mb-1">34.2%</div>
            <div className="flex items-center gap-1 text-sm text-green-600">
              <TrendingUp className="h-3 w-3" />
              <span>+2.3% vs target</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">Active Companies</CardTitle>
            <Building2 className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-gray-900 mb-1">42</div>
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <span>3 new this quarter</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">Deployed Capital</CardTitle>
            <DollarSign className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-gray-900 mb-1">$312.5M</div>
            <div className="flex items-center gap-1 text-sm text-gray-600">
              <span>64.1% of total</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Portfolio Performance vs Benchmark</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} name="Portfolio" />
                <Area type="monotone" dataKey="benchmark" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.1} strokeWidth={2} name="Benchmark" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Portfolio Allocation by Stage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <ResponsiveContainer width="60%" height={250}>
                <PieChart>
                  <Pie
                    data={portfolioAllocation}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {portfolioAllocation.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {portfolioAllocation.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-gray-600">{item.name}</span>
                    <span className="text-sm text-gray-900">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Capital Calls (2024)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={capitalCallData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="quarter" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip />
                <Bar dataKey="amount" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Amount ($M)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { company: 'TechFlow AI', action: 'Series B Investment', amount: '$8.5M', time: '2 hours ago' },
                { company: 'DataCore Systems', action: 'Follow-on Investment', amount: '$3.2M', time: '1 day ago' },
                { company: 'CloudNest Inc', action: 'Capital Call Issued', amount: '$12.5M', time: '3 days ago' },
                { company: 'FinTech Pro', action: 'Distribution Received', amount: '$2.1M', time: '5 days ago' },
              ].map((activity, index) => (
                <div key={index} className="flex items-start justify-between pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{activity.company}</p>
                    <p className="text-xs text-gray-500">{activity.action}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-900">{activity.amount}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
