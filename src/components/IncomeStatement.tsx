import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Download, Calendar, TrendingUp } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const incomeStatementData = {
  period: '2024-11',
  revenue: [
    { name: 'Management Fee Income', current: 2850000, ytd: 32500000, prior: 2650000 },
    { name: 'Carried Interest', current: 1200000, ytd: 12700000, prior: 950000 },
    { name: 'Other Income', current: 150000, ytd: 1800000, prior: 120000 },
  ],
  operatingExpenses: [
    { name: 'Salaries and Benefits', current: 1350000, ytd: 15200000, prior: 1280000 },
    { name: 'Professional Fees', current: 380000, ytd: 4300000, prior: 350000 },
    { name: 'Office and Administrative', current: 185000, ytd: 2100000, prior: 175000 },
    { name: 'Travel and Entertainment', current: 142000, ytd: 1600000, prior: 135000 },
    { name: 'Marketing and Business Development', current: 95000, ytd: 1050000, prior: 88000 },
  ],
};

const monthlyTrend = [
  { month: 'Jun', revenue: 3.8, expenses: 2.0, netIncome: 1.8 },
  { month: 'Jul', revenue: 4.1, expenses: 2.1, netIncome: 2.0 },
  { month: 'Aug', revenue: 3.9, expenses: 1.9, netIncome: 2.0 },
  { month: 'Sep', revenue: 4.3, expenses: 2.2, netIncome: 2.1 },
  { month: 'Oct', revenue: 3.7, expenses: 2.0, netIncome: 1.7 },
  { month: 'Nov', revenue: 4.2, expenses: 2.2, netIncome: 2.0 },
];

export function IncomeStatement() {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateChange = (current: number, prior: number) => {
    const change = ((current - prior) / prior) * 100;
    return {
      value: Math.abs(change),
      isPositive: change >= 0,
    };
  };

  const calculateTotals = () => {
    const currentRevenue = incomeStatementData.revenue.reduce((sum, item) => sum + item.current, 0);
    const ytdRevenue = incomeStatementData.revenue.reduce((sum, item) => sum + item.ytd, 0);
    const priorRevenue = incomeStatementData.revenue.reduce((sum, item) => sum + item.prior, 0);

    const currentExpenses = incomeStatementData.operatingExpenses.reduce((sum, item) => sum + item.current, 0);
    const ytdExpenses = incomeStatementData.operatingExpenses.reduce((sum, item) => sum + item.ytd, 0);
    const priorExpenses = incomeStatementData.operatingExpenses.reduce((sum, item) => sum + item.prior, 0);

    return {
      currentRevenue,
      ytdRevenue,
      priorRevenue,
      currentExpenses,
      ytdExpenses,
      priorExpenses,
      currentNetIncome: currentRevenue - currentExpenses,
      ytdNetIncome: ytdRevenue - ytdExpenses,
      priorNetIncome: priorRevenue - priorExpenses,
    };
  };

  const totals = calculateTotals();
  const netIncomeMargin = (totals.currentNetIncome / totals.currentRevenue) * 100;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Income Statement</h2>
          <p className="text-gray-600">Statement of operations and profitability</p>
        </div>
        <div className="flex gap-3">
          <Select defaultValue="2024-11">
            <SelectTrigger className="w-48">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024-11">November 2024</SelectItem>
              <SelectItem value="2024-10">October 2024</SelectItem>
              <SelectItem value="2024-09">September 2024</SelectItem>
              <SelectItem value="2024-q3">Q3 2024</SelectItem>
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
            <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
            <p className="text-2xl text-gray-900 mb-1">{formatCurrency(totals.currentRevenue)}</p>
            <p className="text-xs text-green-600">
              +{calculateChange(totals.currentRevenue, totals.priorRevenue).value.toFixed(1)}% vs prior month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-600 mb-1">Total Expenses</p>
            <p className="text-2xl text-gray-900 mb-1">{formatCurrency(totals.currentExpenses)}</p>
            <p className="text-xs text-orange-600">
              +{calculateChange(totals.currentExpenses, totals.priorExpenses).value.toFixed(1)}% vs prior month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-600 mb-1">Net Income</p>
            <p className="text-2xl text-green-600 mb-1">{formatCurrency(totals.currentNetIncome)}</p>
            <p className="text-xs text-green-600">
              +{calculateChange(totals.currentNetIncome, totals.priorNetIncome).value.toFixed(1)}% vs prior month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-600 mb-1">Net Margin</p>
            <p className="text-2xl text-gray-900 mb-1">{netIncomeMargin.toFixed(1)}%</p>
            <div className="flex items-center gap-1 text-xs text-green-600">
              <TrendingUp className="w-3 h-3" />
              <span>Healthy margin</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trend Chart */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Revenue & Expenses Trend (Last 6 Months)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} name="Revenue ($M)" />
              <Line type="monotone" dataKey="expenses" stroke="#f97316" strokeWidth={2} name="Expenses ($M)" />
              <Line type="monotone" dataKey="netIncome" stroke="#10b981" strokeWidth={2} name="Net Income ($M)" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Income Statement Table */}
      <Card>
        <CardHeader>
          <CardTitle>Statement of Operations</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Account</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Current Month</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">YTD</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Prior Month</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {/* Revenue */}
                <tr className="bg-blue-50">
                  <td colSpan={5} className="px-6 py-2 text-sm text-blue-900">REVENUE</td>
                </tr>
                {incomeStatementData.revenue.map((item) => {
                  const change = calculateChange(item.current, item.prior);
                  return (
                    <tr key={item.name} className="hover:bg-gray-50">
                      <td className="px-6 py-3 text-sm text-gray-900 pl-12">{item.name}</td>
                      <td className="px-6 py-3 text-sm text-gray-900 text-right">{formatCurrency(item.current)}</td>
                      <td className="px-6 py-3 text-sm text-gray-600 text-right">{formatCurrency(item.ytd)}</td>
                      <td className="px-6 py-3 text-sm text-gray-600 text-right">{formatCurrency(item.prior)}</td>
                      <td className={`px-6 py-3 text-sm text-right ${change.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {change.isPositive ? '+' : '-'}{change.value.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-blue-100 border-t-2 border-blue-200">
                  <td className="px-6 py-3 text-sm text-blue-900">Total Revenue</td>
                  <td className="px-6 py-3 text-sm text-blue-900 text-right">{formatCurrency(totals.currentRevenue)}</td>
                  <td className="px-6 py-3 text-sm text-blue-900 text-right">{formatCurrency(totals.ytdRevenue)}</td>
                  <td className="px-6 py-3 text-sm text-blue-900 text-right">{formatCurrency(totals.priorRevenue)}</td>
                  <td className="px-6 py-3 text-sm text-green-600 text-right">
                    +{calculateChange(totals.currentRevenue, totals.priorRevenue).value.toFixed(1)}%
                  </td>
                </tr>

                {/* Operating Expenses */}
                <tr className="bg-orange-50">
                  <td colSpan={5} className="px-6 py-2 text-sm text-orange-900">OPERATING EXPENSES</td>
                </tr>
                {incomeStatementData.operatingExpenses.map((item) => {
                  const change = calculateChange(item.current, item.prior);
                  return (
                    <tr key={item.name} className="hover:bg-gray-50">
                      <td className="px-6 py-3 text-sm text-gray-900 pl-12">{item.name}</td>
                      <td className="px-6 py-3 text-sm text-gray-900 text-right">{formatCurrency(item.current)}</td>
                      <td className="px-6 py-3 text-sm text-gray-600 text-right">{formatCurrency(item.ytd)}</td>
                      <td className="px-6 py-3 text-sm text-gray-600 text-right">{formatCurrency(item.prior)}</td>
                      <td className={`px-6 py-3 text-sm text-right ${change.isPositive ? 'text-orange-600' : 'text-green-600'}`}>
                        {change.isPositive ? '+' : '-'}{change.value.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-orange-100 border-t-2 border-orange-200">
                  <td className="px-6 py-3 text-sm text-orange-900">Total Operating Expenses</td>
                  <td className="px-6 py-3 text-sm text-orange-900 text-right">{formatCurrency(totals.currentExpenses)}</td>
                  <td className="px-6 py-3 text-sm text-orange-900 text-right">{formatCurrency(totals.ytdExpenses)}</td>
                  <td className="px-6 py-3 text-sm text-orange-900 text-right">{formatCurrency(totals.priorExpenses)}</td>
                  <td className="px-6 py-3 text-sm text-orange-600 text-right">
                    +{calculateChange(totals.currentExpenses, totals.priorExpenses).value.toFixed(1)}%
                  </td>
                </tr>

                {/* Net Income */}
                <tr className="bg-green-100 border-t-2 border-green-200">
                  <td className="px-6 py-4 text-sm text-green-900">Net Income</td>
                  <td className="px-6 py-4 text-sm text-green-900 text-right">{formatCurrency(totals.currentNetIncome)}</td>
                  <td className="px-6 py-4 text-sm text-green-900 text-right">{formatCurrency(totals.ytdNetIncome)}</td>
                  <td className="px-6 py-4 text-sm text-green-900 text-right">{formatCurrency(totals.priorNetIncome)}</td>
                  <td className="px-6 py-4 text-sm text-green-600 text-right">
                    +{calculateChange(totals.currentNetIncome, totals.priorNetIncome).value.toFixed(1)}%
                  </td>
                </tr>

                {/* Margins */}
                <tr className="border-t border-gray-200">
                  <td className="px-6 py-3 text-sm text-gray-600 pl-12">Net Margin %</td>
                  <td className="px-6 py-3 text-sm text-gray-900 text-right">
                    {((totals.currentNetIncome / totals.currentRevenue) * 100).toFixed(1)}%
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-600 text-right">
                    {((totals.ytdNetIncome / totals.ytdRevenue) * 100).toFixed(1)}%
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-600 text-right">
                    {((totals.priorNetIncome / totals.priorRevenue) * 100).toFixed(1)}%
                  </td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
