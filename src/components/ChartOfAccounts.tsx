import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Search, Plus, Edit2, Download } from 'lucide-react';
import { useAccounting } from '../lib/AccountingContext';

export function ChartOfAccounts() {
  const { accounts, getAccountBalance } = useAccounting();
  const [searchTerm, setSearchTerm] = useState('');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(Math.abs(amount));
  };

  const filteredAccounts = searchTerm
    ? accounts.filter(account =>
        account.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        account.category.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : accounts;

  // Group accounts by type
  const groupedAccounts = filteredAccounts.reduce((acc, account) => {
    if (!acc[account.type]) {
      acc[account.type] = [];
    }
    acc[account.type].push(account);
    return acc;
  }, {} as Record<string, typeof accounts>);

  const typeOrder = ['asset', 'liability', 'equity', 'revenue', 'expense'];
  const typeLabels = {
    asset: 'Assets',
    liability: 'Liabilities',
    equity: 'Equity',
    revenue: 'Revenue',
    expense: 'Expenses'
  };

  const typeColors = {
    asset: 'bg-blue-100 text-blue-800',
    liability: 'bg-red-100 text-red-800',
    equity: 'bg-purple-100 text-purple-800',
    revenue: 'bg-green-100 text-green-800',
    expense: 'bg-orange-100 text-orange-800'
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Chart of Accounts</h2>
          <p className="text-gray-600">Manage your fund's accounting structure and account definitions</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Account
          </Button>
        </div>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search accounts by code, name, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Accounts by Type */}
      {typeOrder.map((type) => {
        const typeAccounts = groupedAccounts[type] || [];
        if (typeAccounts.length === 0) return null;

        return (
          <Card key={type} className="mb-6">
            <CardHeader className={`${typeColors[type as keyof typeof typeColors]} border-b`}>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-gray-900">
                    {typeLabels[type as keyof typeof typeLabels]}
                  </CardTitle>
                  <p className="text-sm text-gray-700 mt-1">
                    {typeAccounts.length} {typeAccounts.length === 1 ? 'account' : 'accounts'}
                  </p>
                </div>
                <Badge variant="secondary" className="text-sm">
                  Normal: {typeAccounts[0]?.normalBalance.toUpperCase()}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Code</th>
                      <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Account Name</th>
                      <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Category</th>
                      <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Current Balance</th>
                      <th className="text-center px-6 py-3 text-xs text-gray-600 uppercase">Status</th>
                      <th className="text-center px-6 py-3 text-xs text-gray-600 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {typeAccounts.map((account, index) => {
                      const balance = getAccountBalance(account.code);
                      return (
                        <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm text-gray-900">{account.code}</td>
                          <td className="px-6 py-4 text-sm text-gray-900">{account.name}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{account.category}</td>
                          <td className="px-6 py-4 text-sm text-right text-gray-900">
                            {balance !== 0 ? formatCurrency(balance) : '—'}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <Badge
                              variant={account.isActive ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {account.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <Button variant="ghost" size="sm">
                              <Edit2 className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* Account Numbering Guide */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-sm text-blue-900">Account Numbering Convention</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-4 text-sm">
            <div>
              <p className="text-blue-900">1000-1999</p>
              <p className="text-blue-700">Assets</p>
            </div>
            <div>
              <p className="text-blue-900">2000-2999</p>
              <p className="text-blue-700">Liabilities</p>
            </div>
            <div>
              <p className="text-blue-900">3000-3999</p>
              <p className="text-blue-700">Equity</p>
            </div>
            <div>
              <p className="text-blue-900">4000-4999</p>
              <p className="text-blue-700">Revenue</p>
            </div>
            <div>
              <p className="text-blue-900">5000-5999</p>
              <p className="text-blue-700">Expenses</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
