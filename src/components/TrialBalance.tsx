import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAccounting } from '../lib/AccountingContext';
import { Badge } from './ui/badge';

export function TrialBalance() {
  const { getTrialBalance } = useAccounting();
  const trialBalance = getTrialBalance();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(Math.abs(amount));
  };

  // Calculate totals
  const totals = trialBalance.reduce(
    (acc, item) => ({
      debits: acc.debits + item.debit,
      credits: acc.credits + item.credit
    }),
    { debits: 0, credits: 0 }
  );

  const isBalanced = Math.abs(totals.debits - totals.credits) < 0.01;

  // Group by account type
  const groupedByType = trialBalance.reduce((acc, item) => {
    if (!acc[item.accountType]) {
      acc[item.accountType] = [];
    }
    acc[item.accountType].push(item);
    return acc;
  }, {} as Record<string, typeof trialBalance>);

  const typeOrder = ['asset', 'liability', 'equity', 'revenue', 'expense'];
  const typeLabels = {
    asset: 'Assets',
    liability: 'Liabilities',
    equity: 'Equity',
    revenue: 'Revenue',
    expense: 'Expenses'
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Trial Balance</h2>
          <p className="text-gray-600">Verify accounting accuracy with debit and credit totals</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge 
            variant={isBalanced ? 'default' : 'destructive'} 
            className="text-sm py-2 px-4"
          >
            {isBalanced ? (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                In Balance
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 mr-2" />
                Out of Balance
              </>
            )}
          </Badge>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-800 mb-1">Total Debits</p>
                <p className="text-2xl text-blue-900">{formatCurrency(totals.debits)}</p>
              </div>
              <div className="w-12 h-12 bg-blue-200 rounded-lg flex items-center justify-center">
                <span className="text-blue-700">DR</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-800 mb-1">Total Credits</p>
                <p className="text-2xl text-purple-900">{formatCurrency(totals.credits)}</p>
              </div>
              <div className="w-12 h-12 bg-purple-200 rounded-lg flex items-center justify-center">
                <span className="text-purple-700">CR</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`bg-gradient-to-br ${isBalanced ? 'from-green-50 to-green-100' : 'from-red-50 to-red-100'}`}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm ${isBalanced ? 'text-green-800' : 'text-red-800'} mb-1`}>Difference</p>
                <p className={`text-2xl ${isBalanced ? 'text-green-900' : 'text-red-900'}`}>
                  {formatCurrency(totals.debits - totals.credits)}
                </p>
              </div>
              <div className={`w-12 h-12 ${isBalanced ? 'bg-green-200' : 'bg-red-200'} rounded-lg flex items-center justify-center`}>
                {isBalanced ? (
                  <CheckCircle2 className={`w-6 h-6 ${isBalanced ? 'text-green-700' : 'text-red-700'}`} />
                ) : (
                  <AlertCircle className="w-6 h-6 text-red-700" />
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trial Balance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Account Balances</CardTitle>
          <p className="text-sm text-gray-600 mt-1">
            As of {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Account Code</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Account Name</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Debit</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Credit</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Balance</th>
                </tr>
              </thead>
              <tbody>
                {typeOrder.map((type) => {
                  const items = groupedByType[type] || [];
                  if (items.length === 0) return null;

                  const typeTotal = items.reduce(
                    (acc, item) => ({
                      debit: acc.debit + item.debit,
                      credit: acc.credit + item.credit,
                      balance: acc.balance + item.balance
                    }),
                    { debit: 0, credit: 0, balance: 0 }
                  );

                  return (
                    <tbody key={type}>
                      {/* Type Header */}
                      <tr className="bg-gray-100 border-t border-b border-gray-200">
                        <td colSpan={5} className="px-6 py-2 text-sm text-gray-900 uppercase">
                          {typeLabels[type as keyof typeof typeLabels]}
                        </td>
                      </tr>
                      
                      {/* Account Rows */}
                      {items.map((item, index) => (
                        <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-6 py-3 text-sm text-gray-600">{item.accountCode}</td>
                          <td className="px-6 py-3 text-sm text-gray-900">{item.accountName}</td>
                          <td className="px-6 py-3 text-sm text-right text-gray-900">
                            {item.debit > 0 ? formatCurrency(item.debit) : '—'}
                          </td>
                          <td className="px-6 py-3 text-sm text-right text-gray-900">
                            {item.credit > 0 ? formatCurrency(item.credit) : '—'}
                          </td>
                          <td className="px-6 py-3 text-sm text-right text-gray-900">
                            {item.balance !== 0 ? formatCurrency(item.balance) : '—'}
                          </td>
                        </tr>
                      ))}

                      {/* Type Subtotal */}
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <td colSpan={2} className="px-6 py-3 text-sm text-gray-900">
                          Total {typeLabels[type as keyof typeof typeLabels]}
                        </td>
                        <td className="px-6 py-3 text-sm text-right text-gray-900">
                          {formatCurrency(typeTotal.debit)}
                        </td>
                        <td className="px-6 py-3 text-sm text-right text-gray-900">
                          {formatCurrency(typeTotal.credit)}
                        </td>
                        <td className="px-6 py-3 text-sm text-right text-gray-900">
                          {formatCurrency(typeTotal.balance)}
                        </td>
                      </tr>
                    </tbody>
                  );
                })}

                {/* Grand Total */}
                <tr className="bg-blue-900 text-white border-t-2 border-gray-300">
                  <td colSpan={2} className="px-6 py-4 text-sm uppercase">
                    Grand Total
                  </td>
                  <td className="px-6 py-4 text-sm text-right">
                    {formatCurrency(totals.debits)}
                  </td>
                  <td className="px-6 py-4 text-sm text-right">
                    {formatCurrency(totals.credits)}
                  </td>
                  <td className="px-6 py-4 text-sm text-right">
                    {formatCurrency(totals.debits - totals.credits)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {!isBalanced && (
        <Card className="mt-6 bg-red-50 border-red-200">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-red-900">
                  <strong>Trial Balance is Out of Balance</strong>
                </p>
                <p className="text-sm text-red-700 mt-1">
                  The difference between debits and credits is {formatCurrency(Math.abs(totals.debits - totals.credits))}. 
                  Please review your journal entries to identify and correct any errors.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
