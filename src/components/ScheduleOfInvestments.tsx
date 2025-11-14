import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Download, Calendar, Search, Filter } from 'lucide-react';
import { useState } from 'react';

const investments = [
  {
    company: 'TechFlow AI',
    sector: 'AI/ML',
    stage: 'Series B',
    fund: 'Venture Fund III',
    initialInvestment: 8500000,
    dateInvested: '2024-11-08',
    ownership: 12.5,
    costBasis: 8500000,
    fairValue: 14200000,
    unrealizedGain: 5700000,
    shares: 1250000,
    shareClass: 'Series B Preferred',
    status: 'Active',
  },
  {
    company: 'DataCore Systems',
    sector: 'Enterprise',
    stage: 'Series A',
    fund: 'Venture Fund III',
    initialInvestment: 5200000,
    dateInvested: '2023-03-15',
    ownership: 15.8,
    costBasis: 8400000,
    fairValue: 8900000,
    unrealizedGain: 500000,
    shares: 1580000,
    shareClass: 'Series A Preferred',
    status: 'Active',
  },
  {
    company: 'CloudNest Inc',
    sector: 'Infrastructure',
    stage: 'Seed',
    fund: 'Venture Fund III',
    initialInvestment: 2500000,
    dateInvested: '2023-06-22',
    ownership: 18.2,
    costBasis: 2500000,
    fairValue: 2300000,
    unrealizedGain: -200000,
    shares: 2500000,
    shareClass: 'Seed Preferred',
    status: 'Active',
  },
  {
    company: 'FinTech Pro',
    sector: 'FinTech',
    stage: 'Growth',
    fund: 'Growth Fund II',
    initialInvestment: 15000000,
    dateInvested: '2022-01-10',
    ownership: 8.3,
    costBasis: 15000000,
    fairValue: 32500000,
    unrealizedGain: 17500000,
    shares: 830000,
    shareClass: 'Series C Preferred',
    status: 'Active',
  },
  {
    company: 'HealthTech Solutions',
    sector: 'Healthcare',
    stage: 'Series B',
    fund: 'Growth Fund II',
    initialInvestment: 12300000,
    dateInvested: '2022-08-18',
    ownership: 11.5,
    costBasis: 12300000,
    fairValue: 18700000,
    unrealizedGain: 6400000,
    shares: 1150000,
    shareClass: 'Series B Preferred',
    status: 'Active',
  },
  {
    company: 'EduLearn Platform',
    sector: 'EdTech',
    stage: 'Series A',
    fund: 'Venture Fund II',
    initialInvestment: 4800000,
    dateInvested: '2021-11-05',
    ownership: 14.2,
    costBasis: 4800000,
    fairValue: 6200000,
    unrealizedGain: 1400000,
    shares: 1420000,
    shareClass: 'Series A Preferred',
    status: 'Active',
  },
  {
    company: 'AI Analytics Co',
    sector: 'AI/ML',
    stage: 'Seed',
    fund: 'Venture Fund III',
    initialInvestment: 4500000,
    dateInvested: '2024-10-15',
    ownership: 20.0,
    costBasis: 4500000,
    fairValue: 4500000,
    unrealizedGain: 0,
    shares: 4500000,
    shareClass: 'Seed Preferred',
    status: 'Active',
  },
];

export function ScheduleOfInvestments() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFund, setFilterFund] = useState('all');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const filteredInvestments = investments.filter(inv => {
    const matchesSearch = inv.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         inv.sector.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFund = filterFund === 'all' || inv.fund === filterFund;
    return matchesSearch && matchesFund;
  });

  const calculateTotals = () => {
    return filteredInvestments.reduce(
      (totals, inv) => ({
        costBasis: totals.costBasis + inv.costBasis,
        fairValue: totals.fairValue + inv.fairValue,
        unrealizedGain: totals.unrealizedGain + inv.unrealizedGain,
      }),
      { costBasis: 0, fairValue: 0, unrealizedGain: 0 }
    );
  };

  const totals = calculateTotals();
  const totalReturn = ((totals.fairValue - totals.costBasis) / totals.costBasis) * 100;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Schedule of Investments</h2>
          <p className="text-gray-600">Detailed portfolio holdings and valuations</p>
        </div>
        <div className="flex gap-3">
          <Select defaultValue="2024-q4">
            <SelectTrigger className="w-48">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024-q4">Q4 2024</SelectItem>
              <SelectItem value="2024-q3">Q3 2024</SelectItem>
              <SelectItem value="2024-q2">Q2 2024</SelectItem>
              <SelectItem value="2024-ytd">YTD 2024</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-600 mb-1">Total Investments</p>
            <p className="text-2xl text-gray-900">{filteredInvestments.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-600 mb-1">Total Cost Basis</p>
            <p className="text-2xl text-gray-900">{formatCurrency(totals.costBasis)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-600 mb-1">Total Fair Value</p>
            <p className="text-2xl text-blue-600">{formatCurrency(totals.fairValue)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-600 mb-1">Unrealized Gain</p>
            <p className={`text-2xl ${totals.unrealizedGain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(totals.unrealizedGain)}
            </p>
            <p className="text-xs text-gray-600 mt-1">{totalReturn.toFixed(1)}% return</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search by company or sector..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterFund} onValueChange={setFilterFund}>
          <SelectTrigger className="w-64">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="All Funds" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Funds</SelectItem>
            <SelectItem value="Venture Fund III">Venture Fund III</SelectItem>
            <SelectItem value="Growth Fund II">Growth Fund II</SelectItem>
            <SelectItem value="Venture Fund II">Venture Fund II</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Investments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Investment Holdings</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Company</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Sector</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Stage</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Fund</th>
                  <th className="text-center px-6 py-3 text-xs text-gray-600">Date Invested</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Ownership %</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Cost Basis</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Fair Value</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Unrealized Gain/(Loss)</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Multiple</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredInvestments.map((inv, index) => {
                  const multiple = inv.fairValue / inv.costBasis;
                  return (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm text-gray-900">{inv.company}</p>
                          <p className="text-xs text-gray-500">{inv.shareClass}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className="text-xs">{inv.sector}</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="secondary" className="text-xs">{inv.stage}</Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{inv.fund}</td>
                      <td className="px-6 py-4 text-center text-sm text-gray-600">
                        {new Date(inv.dateInvested).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-right">{inv.ownership.toFixed(1)}%</td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-right">{formatCurrency(inv.costBasis)}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-right">{formatCurrency(inv.fairValue)}</td>
                      <td className={`px-6 py-4 text-sm text-right ${inv.unrealizedGain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {inv.unrealizedGain >= 0 ? '+' : ''}{formatCurrency(inv.unrealizedGain)}
                      </td>
                      <td className={`px-6 py-4 text-sm text-right ${multiple >= 1 ? 'text-green-600' : 'text-red-600'}`}>
                        {multiple.toFixed(2)}x
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t-2 border-gray-300 bg-gray-50">
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-sm text-gray-900 text-right">
                    Total Portfolio:
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-right">
                    {formatCurrency(totals.costBasis)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-right">
                    {formatCurrency(totals.fairValue)}
                  </td>
                  <td className={`px-6 py-4 text-sm text-right ${totals.unrealizedGain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {totals.unrealizedGain >= 0 ? '+' : ''}{formatCurrency(totals.unrealizedGain)}
                  </td>
                  <td className={`px-6 py-4 text-sm text-right ${totals.fairValue >= totals.costBasis ? 'text-green-600' : 'text-red-600'}`}>
                    {(totals.fairValue / totals.costBasis).toFixed(2)}x
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
