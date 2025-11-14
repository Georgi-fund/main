import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { TrendingUp, DollarSign, Building2, Target, Download, Calendar } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart } from 'recharts';

const fundData: Record<string, any> = {
  'venture-iii': {
    name: 'Venture Fund III',
    vintage: 2022,
    fundSize: 250000000,
    aum: 250000000,
    deployedCapital: 160000000,
    remainingCapital: 90000000,
    investmentCount: 18,
    activeInvestments: 18,
    exitedInvestments: 0,
    grossIRR: 42.3,
    netIRR: 34.2,
    moic: 1.67,
    dpi: 0.35,
    tvpi: 1.42,
    status: 'Active - Investing',
    lpCount: 42,
    performanceData: [
      { quarter: 'Q1 22', nav: 45, deployed: 45, tvpi: 1.0 },
      { quarter: 'Q2 22', nav: 52, deployed: 68, tvpi: 1.05 },
      { quarter: 'Q3 22', nav: 58, deployed: 92, tvpi: 1.12 },
      { quarter: 'Q4 22', nav: 64, deployed: 110, tvpi: 1.18 },
      { quarter: 'Q1 23', nav: 72, deployed: 125, tvpi: 1.25 },
      { quarter: 'Q2 23', nav: 78, deployed: 140, tvpi: 1.32 },
      { quarter: 'Q3 23', nav: 82, deployed: 152, tvpi: 1.36 },
      { quarter: 'Q4 23', nav: 88, deployed: 160, tvpi: 1.40 },
      { quarter: 'Q1 24', nav: 92, deployed: 160, tvpi: 1.41 },
      { quarter: 'Q2 24', nav: 98, deployed: 160, tvpi: 1.42 },
    ],
    portfolioAllocation: [
      { name: 'Seed', value: 15, amount: 24, color: '#3b82f6' },
      { name: 'Series A', value: 35, amount: 56, color: '#8b5cf6' },
      { name: 'Series B', value: 50, amount: 80, color: '#ec4899' },
    ],
    topInvestments: [
      { company: 'TechFlow AI', stage: 'Series B', invested: 8.5, value: 14.2, moic: 1.67 },
      { company: 'DataCore Systems', stage: 'Series A', invested: 8.4, value: 8.9, moic: 1.06 },
      { company: 'AI Analytics Co', stage: 'Seed', invested: 4.5, value: 4.5, moic: 1.00 },
      { company: 'CloudNest Inc', stage: 'Seed', invested: 2.5, value: 2.3, moic: 0.92 },
    ],
    cashFlowData: [
      { quarter: 'Q1 23', capitalCalls: 18, distributions: 2, netCashFlow: -16 },
      { quarter: 'Q2 23', capitalCalls: 15, distributions: 3, netCashFlow: -12 },
      { quarter: 'Q3 23', capitalCalls: 12, distributions: 4, netCashFlow: -8 },
      { quarter: 'Q4 23', capitalCalls: 8, distributions: 8, netCashFlow: 0 },
      { quarter: 'Q1 24', capitalCalls: 0, distributions: 6, netCashFlow: 6 },
      { quarter: 'Q2 24', capitalCalls: 0, distributions: 4, netCashFlow: 4 },
    ],
  },
  'growth-ii': {
    name: 'Growth Fund II',
    vintage: 2021,
    fundSize: 500000000,
    aum: 500000000,
    deployedCapital: 385000000,
    remainingCapital: 115000000,
    investmentCount: 14,
    activeInvestments: 13,
    exitedInvestments: 1,
    grossIRR: 52.8,
    netIRR: 42.5,
    moic: 2.17,
    dpi: 0.58,
    tvpi: 1.68,
    status: 'Active - Growth',
    lpCount: 38,
    performanceData: [
      { quarter: 'Q1 21', nav: 85, deployed: 85, tvpi: 1.0 },
      { quarter: 'Q2 21', nav: 95, deployed: 165, tvpi: 1.08 },
      { quarter: 'Q3 21', nav: 108, deployed: 245, tvpi: 1.15 },
      { quarter: 'Q4 21', nav: 122, deployed: 310, tvpi: 1.23 },
      { quarter: 'Q1 22', nav: 138, deployed: 350, tvpi: 1.32 },
      { quarter: 'Q2 22', nav: 152, deployed: 370, tvpi: 1.42 },
      { quarter: 'Q3 22', nav: 165, deployed: 380, tvpi: 1.52 },
      { quarter: 'Q4 22', nav: 175, deployed: 385, tvpi: 1.58 },
      { quarter: 'Q1 23', nav: 182, deployed: 385, tvpi: 1.62 },
      { quarter: 'Q2 23', nav: 195, deployed: 385, tvpi: 1.68 },
    ],
    portfolioAllocation: [
      { name: 'Series B', value: 30, amount: 115.5, color: '#3b82f6' },
      { name: 'Series C', value: 45, amount: 173.25, color: '#8b5cf6' },
      { name: 'Growth', value: 25, amount: 96.25, color: '#10b981' },
    ],
    topInvestments: [
      { company: 'FinTech Pro', stage: 'Growth', invested: 15.0, value: 32.5, moic: 2.17 },
      { company: 'HealthTech Solutions', stage: 'Series B', invested: 12.3, value: 18.7, moic: 1.52 },
      { company: 'MedTech Innovations', stage: 'Series C', invested: 25.0, value: 42.0, moic: 1.68 },
      { company: 'InsurTech Platform', stage: 'Series C', invested: 22.0, value: 35.0, moic: 1.59 },
    ],
    cashFlowData: [
      { quarter: 'Q1 23', capitalCalls: 5, distributions: 18, netCashFlow: 13 },
      { quarter: 'Q2 23', capitalCalls: 3, distributions: 22, netCashFlow: 19 },
      { quarter: 'Q3 23', capitalCalls: 0, distributions: 28, netCashFlow: 28 },
      { quarter: 'Q4 23', capitalCalls: 0, distributions: 35, netCashFlow: 35 },
      { quarter: 'Q1 24', capitalCalls: 0, distributions: 25, netCashFlow: 25 },
      { quarter: 'Q2 24', capitalCalls: 0, distributions: 30, netCashFlow: 30 },
    ],
  },
  'venture-ii': {
    name: 'Venture Fund II',
    vintage: 2019,
    fundSize: 150000000,
    aum: 150000000,
    deployedCapital: 148000000,
    remainingCapital: 2000000,
    investmentCount: 22,
    activeInvestments: 15,
    exitedInvestments: 7,
    grossIRR: 68.5,
    netIRR: 56.2,
    moic: 2.85,
    dpi: 1.23,
    tvpi: 2.45,
    status: 'Harvesting',
    lpCount: 35,
    performanceData: [
      { quarter: 'Q1 19', nav: 28, deployed: 28, tvpi: 1.0 },
      { quarter: 'Q2 19', nav: 35, deployed: 68, tvpi: 1.12 },
      { quarter: 'Q3 19', nav: 42, deployed: 95, tvpi: 1.25 },
      { quarter: 'Q4 19', nav: 52, deployed: 120, tvpi: 1.38 },
      { quarter: 'Q1 20', nav: 62, deployed: 135, tvpi: 1.52 },
      { quarter: 'Q2 20', nav: 75, deployed: 145, tvpi: 1.68 },
      { quarter: 'Q3 20', nav: 88, deployed: 148, tvpi: 1.85 },
      { quarter: 'Q4 20', nav: 102, deployed: 148, tvpi: 2.05 },
      { quarter: 'Q1 21', nav: 115, deployed: 148, tvpi: 2.28 },
      { quarter: 'Q2 21', nav: 128, deployed: 148, tvpi: 2.45 },
    ],
    portfolioAllocation: [
      { name: 'Seed', value: 20, amount: 29.6, color: '#3b82f6' },
      { name: 'Series A', value: 45, amount: 66.6, color: '#8b5cf6' },
      { name: 'Series B', value: 35, amount: 51.8, color: '#ec4899' },
    ],
    topInvestments: [
      { company: 'EduLearn Platform', stage: 'Series A', invested: 4.8, value: 6.2, moic: 1.29 },
      { company: 'LogiTech Solutions', stage: 'Series B', invested: 8.2, value: 18.5, moic: 2.26 },
      { company: 'SmartCity Platform', stage: 'Series A', invested: 6.5, value: 22.0, moic: 3.38 },
      { company: 'GreenTech Energy', stage: 'Seed', invested: 3.2, value: 12.5, moic: 3.91 },
    ],
    cashFlowData: [
      { quarter: 'Q1 23', capitalCalls: 0, distributions: 45, netCashFlow: 45 },
      { quarter: 'Q2 23', capitalCalls: 0, distributions: 38, netCashFlow: 38 },
      { quarter: 'Q3 23', capitalCalls: 0, distributions: 52, netCashFlow: 52 },
      { quarter: 'Q4 23', capitalCalls: 0, distributions: 48, netCashFlow: 48 },
      { quarter: 'Q1 24', capitalCalls: 0, distributions: 42, netCashFlow: 42 },
      { quarter: 'Q2 24', capitalCalls: 0, distributions: 55, netCashFlow: 55 },
    ],
  },
};

interface FundDashboardProps {
  fundId: string;
}

export function FundDashboard({ fundId }: FundDashboardProps) {
  const fund = fundData[fundId];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const deploymentPercentage = (fund.deployedCapital / fund.fundSize) * 100;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-gray-900">{fund.name}</h2>
            <Badge variant="outline">Vintage {fund.vintage}</Badge>
            <Badge className={
              fund.status === 'Active - Investing' ? 'bg-blue-600' :
              fund.status === 'Active - Growth' ? 'bg-green-600' :
              'bg-purple-600'
            }>
              {fund.status}
            </Badge>
          </div>
          <p className="text-gray-600">{fund.lpCount} Limited Partners</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Calendar className="w-4 h-4 mr-2" />
            Q2 2024
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-5 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">Fund Size</CardTitle>
            <DollarSign className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-gray-900">{formatCurrency(fund.fundSize)}</div>
            <p className="text-xs text-gray-500 mt-1">{fund.lpCount} LPs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">Deployed Capital</CardTitle>
            <Target className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-gray-900">{formatCurrency(fund.deployedCapital)}</div>
            <p className="text-xs text-gray-500 mt-1">{deploymentPercentage.toFixed(1)}% deployed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">Investments</CardTitle>
            <Building2 className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-gray-900">{fund.investmentCount}</div>
            <p className="text-xs text-gray-500 mt-1">{fund.activeInvestments} active, {fund.exitedInvestments} exited</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">Gross IRR</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-green-600">{fund.grossIRR.toFixed(1)}%</div>
            <p className="text-xs text-gray-500 mt-1">Net: {fund.netIRR.toFixed(1)}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm text-gray-600">TVPI</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-blue-600">{fund.tvpi.toFixed(2)}x</div>
            <p className="text-xs text-gray-500 mt-1">DPI: {fund.dpi.toFixed(2)}x</p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics Row */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-600">MOIC (Multiple)</p>
              <TrendingUp className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-3xl text-purple-600 mb-1">{fund.moic.toFixed(2)}x</p>
            <p className="text-xs text-gray-500">Money-on-Invested Capital</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-600">DPI (Realized)</p>
              <DollarSign className="w-4 h-4 text-green-600" />
            </div>
            <p className="text-3xl text-green-600 mb-1">{fund.dpi.toFixed(2)}x</p>
            <p className="text-xs text-gray-500">Distributions to Paid-In</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-600">Remaining Capital</p>
              <DollarSign className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-3xl text-blue-600 mb-1">{formatCurrency(fund.remainingCapital)}</p>
            <p className="text-xs text-gray-500">{((fund.remainingCapital / fund.fundSize) * 100).toFixed(1)}% undeployed</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* NAV and TVPI Performance */}
        <Card>
          <CardHeader>
            <CardTitle>NAV & TVPI Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={fund.performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="quarter" stroke="#888" />
                <YAxis yAxisId="left" stroke="#888" />
                <YAxis yAxisId="right" orientation="right" stroke="#888" domain={[0.8, 'auto']} />
                <Tooltip />
                <Legend />
                <Area yAxisId="left" type="monotone" dataKey="nav" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} name="NAV ($M)" />
                <Line yAxisId="right" type="monotone" dataKey="tvpi" stroke="#10b981" strokeWidth={2} name="TVPI" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Portfolio Allocation */}
        <Card>
          <CardHeader>
            <CardTitle>Portfolio Allocation by Stage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <ResponsiveContainer width="60%" height={300}>
                <PieChart>
                  <Pie
                    data={fund.portfolioAllocation}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {fund.portfolioAllocation.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {fund.portfolioAllocation.map((item: any) => (
                  <div key={item.name}>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm text-gray-900">{item.name}</span>
                    </div>
                    <p className="text-xs text-gray-600 ml-5">{formatCurrency(item.amount * 1000000)}</p>
                    <p className="text-xs text-gray-500 ml-5">{item.value}%</p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cash Flow */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Cash Flow Activity (Last 6 Quarters)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={fund.cashFlowData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="quarter" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip />
              <Legend />
              <Bar dataKey="capitalCalls" fill="#f97316" name="Capital Calls ($M)" />
              <Bar dataKey="distributions" fill="#10b981" name="Distributions ($M)" />
              <Bar dataKey="netCashFlow" fill="#3b82f6" name="Net Cash Flow ($M)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Investments */}
      <Card>
        <CardHeader>
          <CardTitle>Top Investments</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Company</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Stage</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Invested</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Current Value</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">MOIC</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Unrealized Gain</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {fund.topInvestments.map((investment: any, index: number) => {
                  const unrealizedGain = investment.value - investment.invested;
                  return (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">{investment.company}</td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className="text-xs">{investment.stage}</Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-right">
                        {formatCurrency(investment.invested * 1000000)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 text-right">
                        {formatCurrency(investment.value * 1000000)}
                      </td>
                      <td className={`px-6 py-4 text-sm text-right ${investment.moic >= 1 ? 'text-green-600' : 'text-red-600'}`}>
                        {investment.moic.toFixed(2)}x
                      </td>
                      <td className={`px-6 py-4 text-sm text-right ${unrealizedGain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {unrealizedGain >= 0 ? '+' : ''}{formatCurrency(unrealizedGain * 1000000)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
