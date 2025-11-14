import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Download, Calendar, Users } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

const capitalAccounts = [
  {
    partner: 'Sequoia Capital LP',
    type: 'Limited Partner',
    fund: 'Venture Fund III',
    beginningBalance: 45000000,
    capitalCalls: 12500000,
    distributions: -2100000,
    managementFees: -1125000,
    profitAllocation: 3800000,
    endingBalance: 58075000,
    ownershipPercent: 18.0,
  },
  {
    partner: 'Institutional Pension Fund',
    type: 'Limited Partner',
    fund: 'Growth Fund II',
    beginningBalance: 75000000,
    capitalCalls: 8500000,
    distributions: -3200000,
    managementFees: -1875000,
    profitAllocation: 6400000,
    endingBalance: 84825000,
    ownershipPercent: 15.0,
  },
  {
    partner: 'University Endowment',
    type: 'Limited Partner',
    fund: 'Venture Fund III',
    beginningBalance: 35000000,
    capitalCalls: 9800000,
    distributions: -1500000,
    managementFees: -875000,
    profitAllocation: 2900000,
    endingBalance: 45325000,
    ownershipPercent: 14.0,
  },
  {
    partner: 'Family Office Fund',
    type: 'Limited Partner',
    fund: 'Venture Fund II',
    beginningBalance: 28000000,
    capitalCalls: 0,
    distributions: -4200000,
    managementFees: -700000,
    profitAllocation: 3100000,
    endingBalance: 26200000,
    ownershipPercent: 17.5,
  },
  {
    partner: 'General Partner',
    type: 'General Partner',
    fund: 'All Funds',
    beginningBalance: 25000000,
    capitalCalls: 5000000,
    distributions: -1200000,
    managementFees: 4575000,
    profitAllocation: 8900000,
    endingBalance: 42275000,
    ownershipPercent: 2.0,
  },
];

export function CapitalAccountStatement() {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateTotals = () => {
    return capitalAccounts.reduce(
      (totals, account) => ({
        beginningBalance: totals.beginningBalance + account.beginningBalance,
        capitalCalls: totals.capitalCalls + account.capitalCalls,
        distributions: totals.distributions + account.distributions,
        managementFees: totals.managementFees + account.managementFees,
        profitAllocation: totals.profitAllocation + account.profitAllocation,
        endingBalance: totals.endingBalance + account.endingBalance,
      }),
      {
        beginningBalance: 0,
        capitalCalls: 0,
        distributions: 0,
        managementFees: 0,
        profitAllocation: 0,
        endingBalance: 0,
      }
    );
  };

  const totals = calculateTotals();
  const lpCount = capitalAccounts.filter(a => a.type === 'Limited Partner').length;
  const gpCount = capitalAccounts.filter(a => a.type === 'General Partner').length;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Capital Account Statement</h2>
          <p className="text-gray-600">Partner capital account activity and balances</p>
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
              <SelectItem value="2024-q3">Q3 2024</SelectItem>
              <SelectItem value="2024-ytd">YTD 2024</SelectItem>
              <SelectItem value="2023-fy">FY 2023</SelectItem>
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
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Partners</p>
              <Users className="w-4 h-4 text-gray-600" />
            </div>
            <p className="text-2xl text-gray-900 mb-1">{capitalAccounts.length}</p>
            <p className="text-xs text-gray-600">{lpCount} LPs, {gpCount} GP</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-600 mb-1">Beginning Balance</p>
            <p className="text-2xl text-gray-900">{formatCurrency(totals.beginningBalance)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-600 mb-1">Net Activity</p>
            <p className="text-2xl text-blue-600">
              {formatCurrency(totals.endingBalance - totals.beginningBalance)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-600 mb-1">Ending Balance</p>
            <p className="text-2xl text-green-600">{formatCurrency(totals.endingBalance)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Activity Summary */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-600 mb-1">Total Capital Calls</p>
            <p className="text-lg text-gray-900">{formatCurrency(totals.capitalCalls)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-600 mb-1">Total Distributions</p>
            <p className="text-lg text-gray-900">{formatCurrency(Math.abs(totals.distributions))}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-600 mb-1">Management Fees</p>
            <p className="text-lg text-gray-900">{formatCurrency(Math.abs(totals.managementFees))}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-gray-600 mb-1">Profit Allocation</p>
            <p className="text-lg text-green-600">{formatCurrency(totals.profitAllocation)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Capital Account Table */}
      <Card>
        <CardHeader>
          <CardTitle>Partner Capital Accounts - Period Activity</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Partner</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Type</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Fund</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Beginning Balance</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Capital Calls</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Distributions</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Mgmt Fees</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Profit/(Loss)</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Ending Balance</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Ownership %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {/* Limited Partners */}
                <tr className="bg-blue-50">
                  <td colSpan={10} className="px-6 py-2 text-sm text-blue-900">LIMITED PARTNERS</td>
                </tr>
                {capitalAccounts.filter(a => a.type === 'Limited Partner').map((account) => (
                  <tr key={account.partner} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{account.partner}</td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className="text-xs">LP</Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{account.fund}</td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">
                      {formatCurrency(account.beginningBalance)}
                    </td>
                    <td className="px-6 py-4 text-sm text-green-600 text-right">
                      {account.capitalCalls > 0 ? formatCurrency(account.capitalCalls) : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-red-600 text-right">
                      {account.distributions < 0 ? formatCurrency(Math.abs(account.distributions)) : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-orange-600 text-right">
                      {account.managementFees < 0 ? formatCurrency(Math.abs(account.managementFees)) : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-green-600 text-right">
                      {formatCurrency(account.profitAllocation)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">
                      {formatCurrency(account.endingBalance)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 text-right">
                      {account.ownershipPercent.toFixed(1)}%
                    </td>
                  </tr>
                ))}

                {/* General Partners */}
                <tr className="bg-purple-50">
                  <td colSpan={10} className="px-6 py-2 text-sm text-purple-900">GENERAL PARTNERS</td>
                </tr>
                {capitalAccounts.filter(a => a.type === 'General Partner').map((account) => (
                  <tr key={account.partner} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{account.partner}</td>
                    <td className="px-6 py-4">
                      <Badge variant="default" className="text-xs bg-purple-600">GP</Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{account.fund}</td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">
                      {formatCurrency(account.beginningBalance)}
                    </td>
                    <td className="px-6 py-4 text-sm text-green-600 text-right">
                      {account.capitalCalls > 0 ? formatCurrency(account.capitalCalls) : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-red-600 text-right">
                      {account.distributions < 0 ? formatCurrency(Math.abs(account.distributions)) : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-green-600 text-right">
                      {formatCurrency(account.managementFees)}
                    </td>
                    <td className="px-6 py-4 text-sm text-green-600 text-right">
                      {formatCurrency(account.profitAllocation)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 text-right">
                      {formatCurrency(account.endingBalance)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 text-right">
                      {account.ownershipPercent.toFixed(1)}%
                    </td>
                  </tr>
                ))}

                {/* Totals */}
                <tr className="bg-gray-100 border-t-2 border-gray-300">
                  <td colSpan={3} className="px-6 py-4 text-sm text-gray-900">Total All Partners</td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-right">
                    {formatCurrency(totals.beginningBalance)}
                  </td>
                  <td className="px-6 py-4 text-sm text-green-600 text-right">
                    {formatCurrency(totals.capitalCalls)}
                  </td>
                  <td className="px-6 py-4 text-sm text-red-600 text-right">
                    {formatCurrency(Math.abs(totals.distributions))}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-right">
                    {formatCurrency(Math.abs(totals.managementFees))}
                  </td>
                  <td className="px-6 py-4 text-sm text-green-600 text-right">
                    {formatCurrency(totals.profitAllocation)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-right">
                    {formatCurrency(totals.endingBalance)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 text-right">100.0%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
