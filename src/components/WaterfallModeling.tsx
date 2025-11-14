import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Download, RefreshCw, Sparkles } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';

const waterfalData = [
  { category: 'Exit Proceeds', amount: 150000000, type: 'proceeds', color: '#3b82f6' },
  { category: 'Return of Capital - Series B', amount: -20000000, type: 'pref', color: '#8b5cf6' },
  { category: 'Return of Capital - Series A', amount: -15000000, type: 'pref', color: '#ec4899' },
  { category: 'Return of Capital - Seed', amount: -8000000, type: 'pref', color: '#f97316' },
  { category: 'Liquidation Preference - Series B', amount: -20000000, type: 'pref', color: '#8b5cf6' },
  { category: 'Liquidation Preference - Series A', amount: -15000000, type: 'pref', color: '#ec4899' },
  { category: 'Participation Cap', amount: 0, type: 'pref', color: '#64748b' },
  { category: 'Remaining to Common', amount: 72000000, type: 'common', color: '#10b981' },
];

const distributionSummary = [
  { 
    shareClass: 'Series B Preferred',
    initialInvestment: 20000000,
    liquidationPref: 20000000,
    participation: 12000000,
    totalDistribution: 52000000,
    multiple: 2.6,
  },
  { 
    shareClass: 'Series A Preferred',
    initialInvestment: 15000000,
    liquidationPref: 15000000,
    participation: 9000000,
    totalDistribution: 39000000,
    multiple: 2.6,
  },
  { 
    shareClass: 'Seed Preferred',
    initialInvestment: 8000000,
    liquidationPref: 8000000,
    participation: 5000000,
    totalDistribution: 21000000,
    multiple: 2.625,
  },
  { 
    shareClass: 'Common Stock',
    initialInvestment: 0,
    liquidationPref: 0,
    participation: 38000000,
    totalDistribution: 38000000,
    multiple: null,
  },
];

export function WaterfallModeling() {
  const [exitValue, setExitValue] = useState('150000000');
  const [selectedCompany, setSelectedCompany] = useState('techflow-ai');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const totalDistributed = distributionSummary.reduce((sum, item) => sum + item.totalDistribution, 0);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Waterfall Modeling</h2>
          <p className="text-gray-600">Model exit scenarios and distribution waterfalls</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Model
          </Button>
        </div>
      </div>

      {/* AI Insights Banner */}
      <Card className="mb-6 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-gray-900 mb-1">AI Waterfall Analysis</p>
              <p className="text-xs text-gray-600">
                At current exit valuation of $150M, Series B investors achieve 2.6x return. Common shareholders receive $38M (25.3% of proceeds). Model suggests optimizing for exits above $120M threshold.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Input Parameters */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Model Parameters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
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
              <Label htmlFor="exit-value">Exit Value</Label>
              <Input
                id="exit-value"
                type="number"
                value={exitValue}
                onChange={(e) => setExitValue(e.target.value)}
              />
            </div>
            <Button className="w-full bg-blue-600 hover:bg-blue-700">
              <RefreshCw className="w-4 h-4 mr-2" />
              Run Model
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Distribution Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total Exit Proceeds</span>
                <span className="text-sm text-gray-900">{formatCurrency(150000000)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total Distributed</span>
                <span className="text-sm text-gray-900">{formatCurrency(totalDistributed)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">To Preferred</span>
                <span className="text-sm text-purple-600">{formatCurrency(112000000)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">To Common</span>
                <span className="text-sm text-green-600">{formatCurrency(38000000)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Our Position</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Initial Investment</span>
                <span className="text-sm text-gray-900">{formatCurrency(8500000)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Share Class</span>
                <span className="text-sm text-gray-900">Series B</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Expected Distribution</span>
                <span className="text-sm text-blue-600">{formatCurrency(22100000)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Multiple</span>
                <span className="text-sm text-green-600">2.6x</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Waterfall Chart */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Distribution Waterfall</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={waterfalData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" />
              <YAxis dataKey="category" type="category" width={200} />
              <Tooltip formatter={(value) => formatCurrency(Math.abs(value as number))} />
              <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
                {waterfalData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Distribution Table */}
      <Card>
        <CardHeader>
          <CardTitle>Distribution by Share Class</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Share Class</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Initial Investment</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Liquidation Pref</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Participation</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Total Distribution</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">% of Exit</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Multiple</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {distributionSummary.map((item, index) => {
                  const percentOfExit = (item.totalDistribution / 150000000) * 100;
                  return (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ 
                              backgroundColor: 
                                item.shareClass.includes('Series B') ? '#8b5cf6' :
                                item.shareClass.includes('Series A') ? '#ec4899' :
                                item.shareClass.includes('Seed') ? '#f97316' :
                                '#10b981'
                            }}
                          />
                          {item.shareClass}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-right">
                        {item.initialInvestment > 0 ? formatCurrency(item.initialInvestment) : '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-right">
                        {item.liquidationPref > 0 ? formatCurrency(item.liquidationPref) : '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-right">
                        {formatCurrency(item.participation)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-right">
                        {formatCurrency(item.totalDistribution)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 text-right">
                        {percentOfExit.toFixed(1)}%
                      </td>
                      <td className="px-6 py-4 text-sm text-right">
                        {item.multiple ? (
                          <span className="text-green-600">{item.multiple.toFixed(2)}x</span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t-2 border-gray-300 bg-gray-50">
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-sm text-gray-900 text-right">
                    Total:
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-right">
                    {formatCurrency(totalDistributed)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 text-right">
                    100.0%
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
