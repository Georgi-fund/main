import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search, Download, Filter } from 'lucide-react';
import { useAccounting } from '../lib/AccountingContext';

export function GeneralLedger() {
  const { accounts, getGeneralLedger, getAccountBalance } = useAccounting();
  const [selectedAccount, setSelectedAccount] = useState<string>('');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [searchTerm, setSearchTerm] = useState('');

  const ledgerEntries = selectedAccount 
    ? getGeneralLedger(selectedAccount, { start: startDate, end: endDate })
    : getGeneralLedger(undefined, { start: startDate, end: endDate });

  const filteredEntries = searchTerm
    ? ledgerEntries.filter(entry =>
        entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.journalEntryId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.accountName.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : ledgerEntries;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Group by account for better organization
  const accountsByType = accounts.reduce((acc, account) => {
    if (!acc[account.type]) {
      acc[account.type] = [];
    }
    acc[account.type].push(account);
    return acc;
  }, {} as Record<string, typeof accounts>);

  const selectedAccountData = selectedAccount 
    ? accounts.find(a => a.code === selectedAccount)
    : null;

  const endingBalance = selectedAccount ? getAccountBalance(selectedAccount) : 0;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="text-gray-900 mb-2">General Ledger</h2>
        <p className="text-gray-600">View detailed transaction history and account balances</p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-sm">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-4">
            <div className="col-span-2">
              <Label>Account</Label>
              <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                <SelectTrigger>
                  <SelectValue placeholder="All Accounts" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(accountsByType).map(([type, accts]) => (
                    <div key={type}>
                      <div className="px-2 py-1.5 text-xs text-gray-500 uppercase">{type}s</div>
                      {accts.map((account) => (
                        <SelectItem key={account.code} value={account.code}>
                          {account.code} - {account.name}
                        </SelectItem>
                      ))}
                    </div>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div>
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search entries..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Summary (when single account selected) */}
      {selectedAccountData && (
        <Card className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50">
          <CardContent className="p-6">
            <div className="grid grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">Account</p>
                <p className="text-gray-900">{selectedAccountData.code}</p>
                <p className="text-sm text-gray-600">{selectedAccountData.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Type</p>
                <p className="text-gray-900 capitalize">{selectedAccountData.type}</p>
                <p className="text-sm text-gray-600">{selectedAccountData.category}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Normal Balance</p>
                <p className="text-gray-900 capitalize">{selectedAccountData.normalBalance}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Current Balance</p>
                <p className="text-gray-900">{formatCurrency(endingBalance)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ledger Entries */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Ledger Entries</CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'}
              </p>
            </div>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredEntries.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Date</th>
                    <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">JE #</th>
                    <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Account</th>
                    <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Description</th>
                    <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Fund/Company</th>
                    <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Debit</th>
                    <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Credit</th>
                    <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.map((entry, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {formatDate(entry.date)}
                      </td>
                      <td className="px-6 py-4 text-sm text-blue-600">
                        {entry.journalEntryId}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div className="text-gray-900">{entry.accountCode}</div>
                        <div className="text-xs text-gray-500">{entry.accountName}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                        {entry.description}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {entry.fund && <div className="text-xs">{entry.fund}</div>}
                        {entry.company && <div className="text-xs text-gray-500">{entry.company}</div>}
                      </td>
                      <td className="px-6 py-4 text-sm text-right text-gray-900">
                        {entry.debit > 0 ? formatCurrency(entry.debit) : '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-right text-gray-900">
                        {entry.credit > 0 ? formatCurrency(entry.credit) : '—'}
                      </td>
                      <td className="px-6 py-4 text-sm text-right text-gray-900">
                        {formatCurrency(entry.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <Filter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No entries found matching your filters</p>
              <p className="text-sm text-gray-500 mt-2">Try adjusting your search criteria</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}