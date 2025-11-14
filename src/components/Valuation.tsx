import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Download, RefreshCw, Sparkles, ExternalLink, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from 'recharts';

const valuationMethods = [
  { method: 'DCF Analysis', value: 156000000, weight: 25 },
  { method: 'Comparable Companies', value: 142000000, weight: 30 },
  { method: 'Precedent Transactions', value: 165000000, weight: 20 },
  { method: 'Venture Capital Method', value: 148000000, weight: 25 },
];

const comparableCompanies = [
  { name: 'Competitor A', revenue: 45, evRevenue: 12.5, growth: 135, margin: 22 },
  { name: 'Competitor B', revenue: 38, evRevenue: 10.8, growth: 115, margin: 18 },
  { name: 'Competitor C', revenue: 52, evRevenue: 14.2, growth: 145, margin: 25 },
  { name: 'TechFlow AI (Target)', revenue: 8.5, evRevenue: null, growth: 127, margin: 20 },
  { name: 'Median', revenue: 45, evRevenue: 12.5, growth: 135, margin: 22 },
];

const historicalValuation = [
  { round: 'Seed', date: '2022-Q1', valuation: 12, revenue: 0.5 },
  { round: 'Series A', date: '2023-Q1', valuation: 45, revenue: 2.8 },
  { round: 'Series B', date: '2024-Q4', valuation: 85, revenue: 8.5 },
  { round: 'Projected', date: '2025-Q4', valuation: 152, revenue: 19.3 },
];

export function Valuation() {
  const [selectedCompany, setSelectedCompany] = useState('techflow-ai');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const weightedAverage = valuationMethods.reduce(
    (sum, method) => sum + (method.value * method.weight / 100), 
    0
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Valuation Analysis</h2>
          <p className="text-gray-600">Multi-method valuation with S&P Capital IQ integration</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Sync Data
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* S&P Capital IQ Integration */}
      <Card className="mb-6 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <ExternalLink className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-900 mb-1">S&P Capital IQ Integration</p>
                <p className="text-xs text-gray-600">
                  Real-time comparable company data synced. Last updated: Nov 12, 2024 at 2:45 PM EST. 
                  Comps based on AI/ML SaaS companies with $5M-$50M ARR.
                </p>
              </div>
            </div>
            <Badge className="bg-green-600">Connected</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Company Selection */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-sm">Valuation Parameters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div>
              <Label htmlFor="company">Portfolio Company</Label>
              <Select value={selectedCompany} onValueChange={setSelectedCompany}>
                <SelectTrigger id="company">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="techflow-ai">TechFlow AI</SelectItem>
                  <SelectItem value="datacore">DataCore Systems</SelectItem>
                  <SelectItem value="fintech-pro">FinTech Pro</SelectItem>
                  <SelectItem value="healthtech">HealthTech Solutions</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Current ARR</Label>
              <Input value="$8.5M" readOnly className="bg-gray-50" />
            </div>
            <div>
              <Label>Growth Rate (YoY)</Label>
              <Input value="127%" readOnly className="bg-gray-50" />
            </div>
            <div>
              <Label>Last Round Valuation</Label>
              <Input value="$85M" readOnly className="bg-gray-50" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Valuation Summary */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <Card className="col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">Weighted Valuation</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-green-600 mb-1">{formatCurrency(weightedAverage)}</div>
            <p className="text-xs text-gray-500">+79% vs last round</p>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">EV/Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-gray-900 mb-1">17.9x</div>
            <p className="text-xs text-gray-500">vs. 12.5x median</p>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">Implied Post-Money</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-gray-900 mb-1">{formatCurrency(152000000)}</div>
            <p className="text-xs text-gray-500">Series C projection</p>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">Our Ownership</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-gray-900 mb-1">12.5%</div>
            <p className="text-xs text-green-600">Value: {formatCurrency(19000000)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Valuation Methods */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Valuation by Method</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={valuationMethods} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" />
              <YAxis dataKey="method" type="category" width={180} />
              <Tooltip formatter={(value) => formatCurrency(value as number)} />
              <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Valuation" />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 flex items-center justify-center gap-6">
            {valuationMethods.map((method) => (
              <div key={method.method} className="text-center">
                <p className="text-xs text-gray-600">{method.method}</p>
                <p className="text-sm text-gray-900">{method.weight}% weight</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Comparable Companies */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Comparable Companies (S&P Capital IQ)</CardTitle>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <ExternalLink className="w-3 h-3 mr-1" />
              Live Data
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Company</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Revenue (LTM)</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">EV/Revenue</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Growth Rate</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">EBITDA Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {comparableCompanies.map((comp, index) => (
                  <tr 
                    key={index} 
                    className={`hover:bg-gray-50 ${
                      comp.name.includes('Target') ? 'bg-blue-50' :
                      comp.name === 'Median' ? 'bg-gray-100 font-medium' : ''
                    }`}
                  >
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {comp.name}
                      {comp.name.includes('Target') && (
                        <Badge variant="outline" className="ml-2 text-xs">Target</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">
                      ${comp.revenue}M
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">
                      {comp.evRevenue ? `${comp.evRevenue}x` : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">
                      {comp.growth}%
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">
                      {comp.margin}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Historical Valuation Trend */}
      <Card>
        <CardHeader>
          <CardTitle>Valuation History & Projection</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={historicalValuation}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" stroke="#888" />
              <YAxis yAxisId="left" stroke="#888" />
              <YAxis yAxisId="right" orientation="right" stroke="#888" />
              <Tooltip />
              <Legend />
              <Line 
                yAxisId="left" 
                type="monotone" 
                dataKey="valuation" 
                stroke="#3b82f6" 
                strokeWidth={2} 
                name="Valuation ($M)" 
                strokeDasharray={historicalValuation.map((d, i) => i === historicalValuation.length - 1 ? "5 5" : "0")}
              />
              <Line 
                yAxisId="right" 
                type="monotone" 
                dataKey="revenue" 
                stroke="#10b981" 
                strokeWidth={2} 
                name="Revenue ($M)"
                strokeDasharray={historicalValuation.map((d, i) => i === historicalValuation.length - 1 ? "5 5" : "0")}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
