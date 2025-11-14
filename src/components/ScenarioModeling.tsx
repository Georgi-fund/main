import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Download, Plus, Trash2, Sparkles } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const scenarios = [
  {
    id: 1,
    name: 'Base Case',
    type: 'Base',
    revenueGrowth: 100,
    burnMultiple: 1.2,
    exitMultiple: 8.0,
    timeToExit: 4,
    exitValue: 240000000,
    ourReturn: 28.2,
    moic: 3.32,
  },
  {
    id: 2,
    name: 'Bull Case',
    type: 'Optimistic',
    revenueGrowth: 150,
    burnMultiple: 1.0,
    exitMultiple: 12.0,
    timeToExit: 3,
    exitValue: 480000000,
    ourReturn: 56.4,
    moic: 6.64,
  },
  {
    id: 3,
    name: 'Bear Case',
    type: 'Conservative',
    revenueGrowth: 50,
    burnMultiple: 1.5,
    exitMultiple: 5.0,
    timeToExit: 5,
    exitValue: 100000000,
    ourReturn: 11.8,
    moic: 1.39,
  },
];

const projectionData = [
  { year: 'Year 1', base: 30, bull: 45, bear: 20 },
  { year: 'Year 2', base: 60, bull: 112, bear: 30 },
  { year: 'Year 3', base: 120, bull: 280, bear: 45 },
  { year: 'Year 4', base: 240, bull: 420, bear: 67 },
  { year: 'Year 5', base: 360, bull: 480, bear: 100 },
];

const sensitivityData = [
  { exitMultiple: '4x', low: 80, mid: 120, high: 160 },
  { exitMultiple: '6x', low: 120, mid: 180, high: 240 },
  { exitMultiple: '8x', low: 160, mid: 240, high: 320 },
  { exitMultiple: '10x', low: 200, mid: 300, high: 400 },
  { exitMultiple: '12x', low: 240, mid: 360, high: 480 },
];

export function ScenarioModeling() {
  const [selectedCompany, setSelectedCompany] = useState('techflow-ai');
  const [selectedScenario, setSelectedScenario] = useState<number | null>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount * 1000000);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Scenario Modeling</h2>
          <p className="text-gray-600">Model different outcomes and sensitivities</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            New Scenario
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* AI Recommendations */}
      <Card className="mb-6 border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-gray-900 mb-1">AI Scenario Analysis</p>
              <p className="text-xs text-gray-600">
                Based on current traction and market conditions, Base Case scenario has 65% probability. Bull Case achievable with continued 150% YoY growth. Recommend stress testing against 40% revenue growth slowdown.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Company Selection */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-sm">Model Configuration</CardTitle>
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
              <Label>Our Investment</Label>
              <Input value="$8.5M" readOnly className="bg-gray-50" />
            </div>
            <div>
              <Label>Current Valuation</Label>
              <Input value="$85M" readOnly className="bg-gray-50" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scenario Comparison */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Scenario Comparison</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Scenario</th>
                  <th className="text-center px-6 py-3 text-xs text-gray-600">Type</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Revenue Growth</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Burn Multiple</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Exit Multiple</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Time to Exit</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Exit Value</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Our Return</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">MOIC</th>
                  <th className="text-center px-6 py-3 text-xs text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {scenarios.map((scenario) => (
                  <tr 
                    key={scenario.id} 
                    className={`hover:bg-gray-50 cursor-pointer ${selectedScenario === scenario.id ? 'bg-blue-50' : ''}`}
                    onClick={() => setSelectedScenario(scenario.id)}
                  >
                    <td className="px-6 py-4 text-sm text-gray-900">{scenario.name}</td>
                    <td className="px-6 py-4 text-center">
                      <Badge 
                        variant="outline"
                        className={
                          scenario.type === 'Base' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          scenario.type === 'Optimistic' ? 'bg-green-50 text-green-700 border-green-200' :
                          'bg-orange-50 text-orange-700 border-orange-200'
                        }
                      >
                        {scenario.type}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">{scenario.revenueGrowth}%</td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">{scenario.burnMultiple.toFixed(1)}x</td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">{scenario.exitMultiple.toFixed(1)}x</td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">{scenario.timeToExit}y</td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">
                      {formatCurrency(scenario.exitValue / 1000000)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">
                      {formatCurrency(scenario.ourReturn)}
                    </td>
                    <td className="px-6 py-4 text-sm text-right">
                      <span className={scenario.moic >= 3 ? 'text-green-600' : scenario.moic >= 2 ? 'text-blue-600' : 'text-orange-600'}>
                        {scenario.moic.toFixed(2)}x
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Button variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Revenue Projection Chart */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Revenue Projections</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={projectionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="year" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip formatter={(value) => `$${value}M`} />
              <Legend />
              <Line type="monotone" dataKey="bull" stroke="#10b981" strokeWidth={2} name="Bull Case" />
              <Line type="monotone" dataKey="base" stroke="#3b82f6" strokeWidth={2} name="Base Case" />
              <Line type="monotone" dataKey="bear" stroke="#f97316" strokeWidth={2} name="Bear Case" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Sensitivity Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Sensitivity Analysis - Exit Value ($M)</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Exit Multiple</th>
                  <th className="text-center px-6 py-3 text-xs text-gray-600">Low Growth (50%)</th>
                  <th className="text-center px-6 py-3 text-xs text-gray-600">Mid Growth (100%)</th>
                  <th className="text-center px-6 py-3 text-xs text-gray-600">High Growth (150%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {sensitivityData.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{row.exitMultiple}</td>
                    <td className="px-6 py-4 text-sm text-center">
                      <span className="text-orange-600">${row.low}M</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-center">
                      <span className="text-blue-600">${row.mid}M</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-center">
                      <span className="text-green-600">${row.high}M</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
