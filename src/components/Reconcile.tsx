import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { CheckCircle, Circle, AlertCircle, Sparkles, Calendar } from 'lucide-react';

interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'debit' | 'credit';
  reconciled: boolean;
}

const bankTransactions: Transaction[] = [
  { id: 'BNK-001', date: '2024-11-10', description: 'Management fee payment', amount: 125000, type: 'credit', reconciled: true },
  { id: 'BNK-002', date: '2024-11-08', description: 'Wire transfer - TechFlow AI', amount: 8500000, type: 'debit', reconciled: true },
  { id: 'BNK-003', date: '2024-11-05', description: 'Capital call received', amount: 12500000, type: 'credit', reconciled: false },
  { id: 'BNK-004', date: '2024-11-03', description: 'Wire transfer - DataCore', amount: 3200000, type: 'debit', reconciled: false },
  { id: 'BNK-005', date: '2024-10-28', description: 'Legal fees payment', amount: 85000, type: 'debit', reconciled: true },
];

const ledgerTransactions: Transaction[] = [
  { id: 'JE-145', date: '2024-11-10', description: 'Management fee received', amount: 125000, type: 'debit', reconciled: true },
  { id: 'JE-144', date: '2024-11-08', description: 'Investment - TechFlow AI', amount: 8500000, type: 'credit', reconciled: true },
  { id: 'JE-143', date: '2024-11-05', description: 'Capital call - Fund III', amount: 12500000, type: 'debit', reconciled: false },
  { id: 'JE-142', date: '2024-11-03', description: 'Investment - DataCore', amount: 3200000, type: 'credit', reconciled: false },
  { id: 'JE-141', date: '2024-10-28', description: 'Legal fees Q3', amount: 85000, type: 'credit', reconciled: true },
];

export function Reconcile() {
  const [selectedAccount, setSelectedAccount] = useState('1100');
  const [statementDate, setStatementDate] = useState('2024-11-12');
  const [statementBalance, setStatementBalance] = useState('52300000');
  const [selectedBankTxns, setSelectedBankTxns] = useState<Set<string>>(new Set(['BNK-001', 'BNK-002', 'BNK-005']));
  const [selectedLedgerTxns, setSelectedLedgerTxns] = useState<Set<string>>(new Set(['JE-145', 'JE-144', 'JE-141']));

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const toggleBankTransaction = (id: string) => {
    const newSet = new Set(selectedBankTxns);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedBankTxns(newSet);
  };

  const toggleLedgerTransaction = (id: string) => {
    const newSet = new Set(selectedLedgerTxns);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedLedgerTxns(newSet);
  };

  const calculateBalances = () => {
    const bankBalance = bankTransactions.reduce((sum, txn) => {
      if (selectedBankTxns.has(txn.id)) {
        return sum + (txn.type === 'credit' ? txn.amount : -txn.amount);
      }
      return sum;
    }, 0);

    const ledgerBalance = ledgerTransactions.reduce((sum, txn) => {
      if (selectedLedgerTxns.has(txn.id)) {
        return sum + (txn.type === 'debit' ? txn.amount : -txn.amount);
      }
      return sum;
    }, 0);

    const difference = Math.abs(bankBalance - ledgerBalance);
    const reconciled = difference < 0.01;

    return { bankBalance, ledgerBalance, difference, reconciled };
  };

  const { bankBalance, ledgerBalance, difference, reconciled } = calculateBalances();

  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="text-gray-900 mb-2">Bank Reconciliation</h2>
        <p className="text-gray-600">Match bank statements with general ledger entries</p>
      </div>

      {/* AI Assistant Banner */}
      <Card className="mb-6 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-gray-900 mb-1">AI Reconciliation Assistant</p>
              <p className="text-xs text-gray-600">Our AI will automatically match transactions and suggest reconciliation adjustments. It found 3 matches automatically.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="col-span-2 space-y-6">
          {/* Reconciliation Setup */}
          <Card>
            <CardHeader>
              <CardTitle>Reconciliation Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="account">Account</Label>
                  <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                    <SelectTrigger id="account">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1100">1100 - Cash</SelectItem>
                      <SelectItem value="1200">1200 - Investments</SelectItem>
                      <SelectItem value="1300">1300 - Receivables</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="statement-date">Statement Date</Label>
                  <div className="relative">
                    <Input
                      id="statement-date"
                      type="date"
                      value={statementDate}
                      onChange={(e) => setStatementDate(e.target.value)}
                    />
                    <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="statement-balance">Statement Balance</Label>
                  <Input
                    id="statement-balance"
                    type="number"
                    value={statementBalance}
                    onChange={(e) => setStatementBalance(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bank Statement Transactions */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Bank Statement</CardTitle>
                <Badge variant="secondary">{selectedBankTxns.size} selected</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {bankTransactions.map((txn) => (
                  <div
                    key={txn.id}
                    className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedBankTxns.has(txn.id) ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => toggleBankTransaction(txn.id)}
                  >
                    <Checkbox
                      checked={selectedBankTxns.has(txn.id)}
                      onCheckedChange={() => toggleBankTransaction(txn.id)}
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-900">{txn.description}</span>
                        <span className={`text-sm ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
                          {txn.type === 'credit' ? '+' : '-'}{formatCurrency(txn.amount)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">{txn.id}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(txn.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        {txn.reconciled && (
                          <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Matched
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Ledger Transactions */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>General Ledger</CardTitle>
                <Badge variant="secondary">{selectedLedgerTxns.size} selected</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {ledgerTransactions.map((txn) => (
                  <div
                    key={txn.id}
                    className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedLedgerTxns.has(txn.id) ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => toggleLedgerTransaction(txn.id)}
                  >
                    <Checkbox
                      checked={selectedLedgerTxns.has(txn.id)}
                      onCheckedChange={() => toggleLedgerTransaction(txn.id)}
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-900">{txn.description}</span>
                        <span className={`text-sm ${txn.type === 'debit' ? 'text-green-600' : 'text-red-600'}`}>
                          {txn.type === 'debit' ? '+' : '-'}{formatCurrency(txn.amount)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">{txn.id}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(txn.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        {txn.reconciled && (
                          <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Matched
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button className="bg-blue-600 hover:bg-blue-700" disabled={!reconciled}>
              Complete Reconciliation
            </Button>
            <Button variant="outline">Save Draft</Button>
            <Button variant="ghost">Cancel</Button>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          <Card className={`${reconciled ? 'border-green-200 bg-green-50' : 'border-orange-200 bg-orange-50'}`}>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                {reconciled ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-orange-600" />
                )}
                Reconciliation Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Bank Balance</span>
                  <span className="text-gray-900">{formatCurrency(bankBalance)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Ledger Balance</span>
                  <span className="text-gray-900">{formatCurrency(ledgerBalance)}</span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm ${reconciled ? 'text-green-700' : 'text-orange-700'}`}>
                      Difference
                    </span>
                    <span className={`${reconciled ? 'text-green-600' : 'text-orange-600'}`}>
                      {formatCurrency(difference)}
                    </span>
                  </div>
                </div>
              </div>
              {reconciled && (
                <div className="pt-2 border-t">
                  <Badge variant="default" className="w-full justify-center bg-green-600">
                    ✓ Ready to Complete
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Reconciliation Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Bank Items</span>
                <span className="text-gray-900">{bankTransactions.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Ledger Items</span>
                <span className="text-gray-900">{ledgerTransactions.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Matched</span>
                <span className="text-green-600">3</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Unmatched</span>
                <span className="text-orange-600">2</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-purple-200 bg-purple-50">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                AI Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-gray-700">
                <p>• BNK-003 likely matches JE-143 (Capital call)</p>
                <p>• BNK-004 likely matches JE-142 (DataCore)</p>
                <p>• Consider reviewing timing differences</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
