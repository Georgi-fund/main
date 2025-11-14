import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Download, Calendar, TrendingUp, TrendingDown } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const balanceSheetData = {
  currentPeriod: '2024-11-12',
  priorPeriod: '2024-10-31',
  assets: {
    current: [
      { name: 'Cash and Cash Equivalents', current: 52300000, prior: 48175000 },
      { name: 'Management Fees Receivable', current: 8500000, prior: 7200000 },
      { name: 'Other Receivables', current: 1000000, prior: 850000 },
    ],
    nonCurrent: [
      { name: 'Investments at Fair Value', current: 425400000, prior: 412800000 },
      { name: 'Fixed Assets', current: 2100000, prior: 2200000 },
    ],
  },
  liabilities: {
    current: [
      { name: 'Accounts Payable', current: 2100000, prior: 1800000 },
      { name: 'Accrued Expenses', current: 5800000, prior: 5200000 },
      { name: 'Deferred Revenue', current: 3200000, prior: 2900000 },
    ],
    nonCurrent: [
      { name: 'Capital Commitments', current: 4100000, prior: 5500000 },
    ],
  },
  equity: [
    { name: 'Partners\' Capital', current: 450000000, prior: 435000000 },
    { name: 'Retained Earnings', current: 22000000, prior: 18625000 },
  ],
};

const trendData = [
  { period: 'Jul', assets: 468, liabilities: 14, equity: 454 },
  { period: 'Aug', assets: 475, liabilities: 14.5, equity: 460.5 },
  { period: 'Sep', assets: 478, liabilities: 14.8, equity: 463.2 },
  { period: 'Oct', assets: 481, liabilities: 15, equity: 466 },
  { period: 'Nov', assets: 489, liabilities: 15.2, equity: 473.8 },
];

export function BalanceSheet() {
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
    const currentAssets = [...balanceSheetData.assets.current, ...balanceSheetData.assets.nonCurrent]
      .reduce((sum, item) => sum + item.current, 0);
    const priorAssets = [...balanceSheetData.assets.current, ...balanceSheetData.assets.nonCurrent]
      .reduce((sum, item) => sum + item.prior, 0);
    
    const currentLiabilities = [...balanceSheetData.liabilities.current, ...balanceSheetData.liabilities.nonCurrent]
      .reduce((sum, item) => sum + item.current, 0);
    const priorLiabilities = [...balanceSheetData.liabilities.current, ...balanceSheetData.liabilities.nonCurrent]
      .reduce((sum, item) => sum + item.prior, 0);
    
    const currentEquity = balanceSheetData.equity.reduce((sum, item) => sum + item.current, 0);
    const priorEquity = balanceSheetData.equity.reduce((sum, item) => sum + item.prior, 0);

    return {
      currentAssets,
      priorAssets,
      currentLiabilities,
      priorLiabilities,
      currentEquity,
      priorEquity,
    };
  };

  const totals = calculateTotals();

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Balance Sheet</h2>
          <p className="text-gray-600">Statement of financial position</p>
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
      <div className="grid grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Assets</p>
              <TrendingUp className="w-4 h-4 text-green-600" />
            </div>
            <p className="text-2xl text-gray-900 mb-1">{formatCurrency(totals.currentAssets)}</p>
            <p className="text-xs text-green-600">
              +{calculateChange(totals.currentAssets, totals.priorAssets).value.toFixed(1)}% vs prior period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Liabilities</p>
              <TrendingUp className="w-4 h-4 text-orange-600" />
            </div>
            <p className="text-2xl text-gray-900 mb-1">{formatCurrency(totals.currentLiabilities)}</p>
            <p className="text-xs text-orange-600">
              +{calculateChange(totals.currentLiabilities, totals.priorLiabilities).value.toFixed(1)}% vs prior period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Equity</p>
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl text-gray-900 mb-1">{formatCurrency(totals.currentEquity)}</p>
            <p className="text-xs text-blue-600">
              +{calculateChange(totals.currentEquity, totals.priorEquity).value.toFixed(1)}% vs prior period
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Trend Chart */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Balance Sheet Trends (Last 5 Months)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip />
              <Legend />
              <Bar dataKey="assets" fill="#3b82f6" name="Assets ($M)" />
              <Bar dataKey="liabilities" fill="#f97316" name="Liabilities ($M)" />
              <Bar dataKey="equity" fill="#10b981" name="Equity ($M)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Balance Sheet Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Comparative Balance Sheet</CardTitle>
            <div className="flex gap-4 text-sm text-gray-600">
              <span>Current: {new Date(balanceSheetData.currentPeriod).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              <span>Prior: {new Date(balanceSheetData.priorPeriod).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Account</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Current Period</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Prior Period</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {/* Assets */}
                <tr className="bg-blue-50">
                  <td colSpan={4} className="px-6 py-2 text-sm text-blue-900">ASSETS</td>
                </tr>
                <tr className="bg-blue-50/50">
                  <td className="px-6 py-2 text-sm text-blue-800">Current Assets</td>
                  <td colSpan={3}></td>
                </tr>
                {balanceSheetData.assets.current.map((item) => {
                  const change = calculateChange(item.current, item.prior);
                  return (
                    <tr key={item.name} className="hover:bg-gray-50">
                      <td className="px-6 py-3 text-sm text-gray-900 pl-12">{item.name}</td>
                      <td className="px-6 py-3 text-sm text-gray-900 text-right">{formatCurrency(item.current)}</td>
                      <td className="px-6 py-3 text-sm text-gray-600 text-right">{formatCurrency(item.prior)}</td>
                      <td className={`px-6 py-3 text-sm text-right ${change.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {change.isPositive ? '+' : '-'}{change.value.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-blue-50/50">
                  <td className="px-6 py-2 text-sm text-blue-800">Non-Current Assets</td>
                  <td colSpan={3}></td>
                </tr>
                {balanceSheetData.assets.nonCurrent.map((item) => {
                  const change = calculateChange(item.current, item.prior);
                  return (
                    <tr key={item.name} className="hover:bg-gray-50">
                      <td className="px-6 py-3 text-sm text-gray-900 pl-12">{item.name}</td>
                      <td className="px-6 py-3 text-sm text-gray-900 text-right">{formatCurrency(item.current)}</td>
                      <td className="px-6 py-3 text-sm text-gray-600 text-right">{formatCurrency(item.prior)}</td>
                      <td className={`px-6 py-3 text-sm text-right ${change.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {change.isPositive ? '+' : '-'}{change.value.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-blue-100 border-t-2 border-blue-200">
                  <td className="px-6 py-3 text-sm text-blue-900">Total Assets</td>
                  <td className="px-6 py-3 text-sm text-blue-900 text-right">{formatCurrency(totals.currentAssets)}</td>
                  <td className="px-6 py-3 text-sm text-blue-900 text-right">{formatCurrency(totals.priorAssets)}</td>
                  <td className="px-6 py-3 text-sm text-green-600 text-right">
                    +{calculateChange(totals.currentAssets, totals.priorAssets).value.toFixed(1)}%
                  </td>
                </tr>

                {/* Liabilities */}
                <tr className="bg-orange-50">
                  <td colSpan={4} className="px-6 py-2 text-sm text-orange-900">LIABILITIES</td>
                </tr>
                <tr className="bg-orange-50/50">
                  <td className="px-6 py-2 text-sm text-orange-800">Current Liabilities</td>
                  <td colSpan={3}></td>
                </tr>
                {balanceSheetData.liabilities.current.map((item) => {
                  const change = calculateChange(item.current, item.prior);
                  return (
                    <tr key={item.name} className="hover:bg-gray-50">
                      <td className="px-6 py-3 text-sm text-gray-900 pl-12">{item.name}</td>
                      <td className="px-6 py-3 text-sm text-gray-900 text-right">{formatCurrency(item.current)}</td>
                      <td className="px-6 py-3 text-sm text-gray-600 text-right">{formatCurrency(item.prior)}</td>
                      <td className={`px-6 py-3 text-sm text-right ${change.isPositive ? 'text-orange-600' : 'text-green-600'}`}>
                        {change.isPositive ? '+' : '-'}{change.value.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-orange-50/50">
                  <td className="px-6 py-2 text-sm text-orange-800">Non-Current Liabilities</td>
                  <td colSpan={3}></td>
                </tr>
                {balanceSheetData.liabilities.nonCurrent.map((item) => {
                  const change = calculateChange(item.current, item.prior);
                  return (
                    <tr key={item.name} className="hover:bg-gray-50">
                      <td className="px-6 py-3 text-sm text-gray-900 pl-12">{item.name}</td>
                      <td className="px-6 py-3 text-sm text-gray-900 text-right">{formatCurrency(item.current)}</td>
                      <td className="px-6 py-3 text-sm text-gray-600 text-right">{formatCurrency(item.prior)}</td>
                      <td className={`px-6 py-3 text-sm text-right ${change.isPositive ? 'text-orange-600' : 'text-green-600'}`}>
                        {change.isPositive ? '+' : '-'}{change.value.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-orange-100 border-t-2 border-orange-200">
                  <td className="px-6 py-3 text-sm text-orange-900">Total Liabilities</td>
                  <td className="px-6 py-3 text-sm text-orange-900 text-right">{formatCurrency(totals.currentLiabilities)}</td>
                  <td className="px-6 py-3 text-sm text-orange-900 text-right">{formatCurrency(totals.priorLiabilities)}</td>
                  <td className="px-6 py-3 text-sm text-orange-600 text-right">
                    +{calculateChange(totals.currentLiabilities, totals.priorLiabilities).value.toFixed(1)}%
                  </td>
                </tr>

                {/* Equity */}
                <tr className="bg-green-50">
                  <td colSpan={4} className="px-6 py-2 text-sm text-green-900">EQUITY</td>
                </tr>
                {balanceSheetData.equity.map((item) => {
                  const change = calculateChange(item.current, item.prior);
                  return (
                    <tr key={item.name} className="hover:bg-gray-50">
                      <td className="px-6 py-3 text-sm text-gray-900 pl-12">{item.name}</td>
                      <td className="px-6 py-3 text-sm text-gray-900 text-right">{formatCurrency(item.current)}</td>
                      <td className="px-6 py-3 text-sm text-gray-600 text-right">{formatCurrency(item.prior)}</td>
                      <td className={`px-6 py-3 text-sm text-right ${change.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {change.isPositive ? '+' : '-'}{change.value.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-green-100 border-t-2 border-green-200">
                  <td className="px-6 py-3 text-sm text-green-900">Total Equity</td>
                  <td className="px-6 py-3 text-sm text-green-900 text-right">{formatCurrency(totals.currentEquity)}</td>
                  <td className="px-6 py-3 text-sm text-green-900 text-right">{formatCurrency(totals.priorEquity)}</td>
                  <td className="px-6 py-3 text-sm text-green-600 text-right">
                    +{calculateChange(totals.currentEquity, totals.priorEquity).value.toFixed(1)}%
                  </td>
                </tr>

                {/* Total Liabilities and Equity */}
                <tr className="bg-gray-100 border-t-2 border-gray-300">
                  <td className="px-6 py-4 text-sm text-gray-900">Total Liabilities and Equity</td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-right">
                    {formatCurrency(totals.currentLiabilities + totals.currentEquity)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-right">
                    {formatCurrency(totals.priorLiabilities + totals.priorEquity)}
                  </td>
                  <td className="px-6 py-4"></td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
