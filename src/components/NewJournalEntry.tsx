import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, Trash2, Save, Check, AlertCircle, Link2, ChevronsUpDown } from 'lucide-react';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './ui/command';
import { Checkbox } from './ui/checkbox';
import { ScrollArea } from './ui/scroll-area';
import { apiClient, Account, JournalEntry, JournalEntryCreate, Transaction } from '../lib/api-client';

interface FormLine {
  id: string;
  accountId: number | null;
  description: string;
  company: string;
  debit: string;
  credit: string;
  linkedTransactionIds: number[];
}

interface TransactionMultiSelectProps {
  transactions: Transaction[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  isLoading?: boolean;
}

function TransactionMultiSelect({ transactions, selectedIds, onChange, isLoading }: TransactionMultiSelectProps) {
  const [open, setOpen] = useState(false);

  const toggleId = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((existing) => existing !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  const selectedLabels = transactions.filter((txn) => selectedIds.includes(txn.id));

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full justify-between"
            disabled={isLoading}
          >
            <span className="flex items-center gap-2">
              <Link2 className="w-4 h-4" />
              {selectedIds.length > 0
                ? `${selectedIds.length} linked`
                : isLoading
                  ? 'Loading transactions...'
                  : 'Link transactions'}
            </span>
            <ChevronsUpDown className="w-4 h-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-0" align="start">
          <Command>
            <CommandInput placeholder="Search transactions" />
            <CommandList>
              <CommandEmpty>No transactions found.</CommandEmpty>
              <CommandGroup>
                <ScrollArea className="max-h-60">
                  {transactions.map((txn) => (
                    <CommandItem key={txn.id} onSelect={() => toggleId(txn.id)}>
                      <Checkbox checked={selectedIds.includes(txn.id)} className="mr-2" />
                      <div>
                        <p className="text-sm text-gray-900">
                          #{txn.id} · {txn.provider || 'Txn'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {txn.description || 'No description'}
                        </p>
                      </div>
                    </CommandItem>
                  ))}
                </ScrollArea>
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {selectedLabels.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedLabels.map((txn) => (
            <Badge key={txn.id} variant="secondary" className="text-xs">
              #{txn.id} · {txn.provider || 'Txn'}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

export function NewJournalEntry() {
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [fund, setFund] = useState('');
  const [company, setCompany] = useState('');
  const [lines, setLines] = useState<FormLine[]>([
    { id: '1', accountId: null, description: '', company: '', debit: '', credit: '', linkedTransactionIds: [] },
    { id: '2', accountId: null, description: '', company: '', debit: '', credit: '', linkedTransactionIds: [] },
  ]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isTxnLoading, setIsTxnLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastEntry, setLastEntry] = useState<JournalEntry | null>(null);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const data = await apiClient.listAccounts(0, 1000);
        setAccounts(data);
      } catch (err) {
        console.error('Failed to load accounts for journal entry form', err);
        setValidationError('Unable to load accounts. Please try again later.');
      }
    };

    const fetchTransactions = async () => {
      try {
        setIsTxnLoading(true);
        const data = await apiClient.getTransactions(100, 0);
        setTransactions(data);
      } catch (err) {
        console.error('Failed to load transactions for linking', err);
      } finally {
        setIsTxnLoading(false);
      }
    };

    fetchAccounts();
    fetchTransactions();
  }, []);

  const addLine = () => {
    setLines([...lines, { 
      id: Date.now().toString(), 
      accountId: null, 
      description: '', 
      company: '', 
      debit: '', 
      credit: '',
      linkedTransactionIds: [],
    }]);
  };

  const removeLine = (id: string) => {
    if (lines.length > 2) {
      setLines(lines.filter(line => line.id !== id));
    }
  };

  const updateLine = (id: string, field: keyof FormLine, value: string | number | number[] | null) => {
    setLines(lines.map(line =>
      line.id === id ? { ...line, [field]: value } : line
    ));
  };

  const calculateTotals = () => {
    const totalDebits = lines.reduce((sum, line) => sum + (parseFloat(line.debit) || 0), 0);
    const totalCredits = lines.reduce((sum, line) => sum + (parseFloat(line.credit) || 0), 0);
    return { totalDebits, totalCredits, difference: totalDebits - totalCredits };
  };

  const buildPayload = (status: 'draft' | 'posted'): JournalEntryCreate | null => {
    if (!fund && !company) {
      setValidationError('Please select a fund or company before saving the journal entry.');
      return null;
    }

    const preparedLines = lines
      .filter(line => line.accountId && (line.debit || line.credit))
      .map((line, index) => {
        const parsedIds = Array.isArray(line.linkedTransactionIds)
          ? line.linkedTransactionIds.filter((val) => typeof val === 'number' && val > 0)
          : [];

        return {
          line_number: index + 1,
          account_id: line.accountId as number,
          debit: line.debit ? parseFloat(line.debit) : undefined,
          credit: line.credit ? parseFloat(line.credit) : undefined,
          memo: line.description || undefined,
          source_transaction_ids: parsedIds.length ? parsedIds : undefined,
        };
      });

    if (preparedLines.length < 2) {
      setValidationError('Journal entry must have at least two lines with accounts selected.');
      return null;
    }

    return {
      description: description || undefined,
      entry_date: new Date(entryDate).toISOString(),
      fund: fund || undefined,
      company: company || undefined,
      status,
      lines: preparedLines,
    };
  };

  const submitEntry = async (status: 'draft' | 'posted') => {
    const payload = buildPayload(status);
    if (!payload) {
      return;
    }

    setIsSubmitting(true);
    setValidationError(null);
    try {
      const response = await apiClient.createJournalEntry(payload);
      setSuccessMessage(status === 'draft' ? 'Journal entry saved as draft!' : 'Journal entry posted successfully!');
      setLastEntry(response);
      setTimeout(() => {
        setSuccessMessage(null);
        resetForm();
      }, 2000);
    } catch (err: any) {
      const message = err?.response?.data?.detail || err?.message || 'Unable to save journal entry';
      setValidationError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setEntryDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setFund('');
    setCompany('');
    setLines([
      { id: '1', accountId: null, description: '', company: '', debit: '', credit: '', linkedTransactionIds: [] },
      { id: '2', accountId: null, description: '', company: '', debit: '', credit: '', linkedTransactionIds: [] },
    ]);
  };

  const totals = calculateTotals();
  const isBalanced = Math.abs(totals.difference) < 0.01;
  const hasEntityContext = Boolean(fund || company);

  const entityWarning = !hasEntityContext
    ? 'Select a fund or company—journal entries must be tied to an entity.'
    : null;

  const balanceWarning = !isBalanced && lines.some(line => line.debit || line.credit)
    ? `Entry is out of balance by $${Math.abs(totals.difference).toFixed(2)}. Debits must equal credits before posting.`
    : null;

  const accountsByType = useMemo(() => {
    return accounts.reduce((acc, account) => {
      const key = account.account_type;
      if (!acc[key]) {
        acc[key] = [] as Account[];
      }
      acc[key].push(account);
      return acc;
    }, {} as Record<string, Account[]>);
  }, [accounts]);

  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="text-gray-900 mb-2">New Journal Entry</h2>
        <p className="text-gray-600">Create a new accounting journal entry with proper double-entry bookkeeping</p>
      </div>

      {successMessage && (
        <Alert className="mb-6 bg-green-50 border-green-200">
          <Check className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">{successMessage}</AlertDescription>
        </Alert>
      )}

      {(validationError || entityWarning || balanceWarning) && (
        <Alert className="mb-6 bg-red-50 border-red-200">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            {validationError || entityWarning || balanceWarning}
          </AlertDescription>
        </Alert>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Entry Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div>
              <Label htmlFor="date">Entry Date</Label>
              <Input
                id="date"
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="fund">Fund</Label>
              <Select value={fund} onValueChange={setFund}>
                <SelectTrigger>
                  <SelectValue placeholder="Select fund" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Venture Fund III">Venture Fund III</SelectItem>
                  <SelectItem value="Growth Fund II">Growth Fund II</SelectItem>
                  <SelectItem value="Venture Fund II">Venture Fund II</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="company">Company (Optional)</Label>
              <Select value={company} onValueChange={setCompany}>
                <SelectTrigger>
                  <SelectValue placeholder="Select company" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TechFlow AI">TechFlow AI</SelectItem>
                  <SelectItem value="DataCore Systems">DataCore Systems</SelectItem>
                  <SelectItem value="CloudNest Inc">CloudNest Inc</SelectItem>
                  <SelectItem value="FinTech Pro">FinTech Pro</SelectItem>
                  <SelectItem value="HealthTech Solutions">HealthTech Solutions</SelectItem>
                  <SelectItem value="EduLearn Platform">EduLearn Platform</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-4">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter journal entry description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Journal Entry Lines</CardTitle>
            <Badge variant={isBalanced ? 'default' : 'destructive'}>
              {isBalanced ? 'Balanced' : 'Out of Balance'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-12 gap-4 text-sm text-gray-600 pb-2 border-b">
              <div className="col-span-3">Account</div>
              <div className="col-span-3">Description</div>
              <div className="col-span-2">Company</div>
              <div className="col-span-2">Linked Transactions</div>
              <div className="col-span-1 text-right">Debit</div>
              <div className="col-span-1 text-right">Credit</div>
            </div>

            {lines.map((line) => (
              <div key={line.id} className="grid grid-cols-12 gap-4 items-start">
                <div className="col-span-3">
                  <Select 
                    value={line.accountId ? String(line.accountId) : undefined} 
                    onValueChange={(value) => updateLine(line.id, 'accountId', Number(value))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(accountsByType).map(([type, accts]) => (
                        <div key={type}>
                          <div className="px-2 py-1.5 text-xs text-gray-500 uppercase">{type}s</div>
                          {accts.map((account) => (
                            <SelectItem key={account.id} value={String(account.id)}>
                              {account.code || account.id} - {account.name}
                            </SelectItem>
                          ))}
                        </div>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-3">
                  <Input
                    placeholder="Line description"
                    value={line.description}
                    onChange={(e) => updateLine(line.id, 'description', e.target.value)}
                  />
                </div>
                <div className="col-span-2">
                  <Select 
                    value={line.company} 
                    onValueChange={(value) => updateLine(line.id, 'company', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Company" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TechFlow AI">TechFlow AI</SelectItem>
                      <SelectItem value="DataCore Systems">DataCore Systems</SelectItem>
                      <SelectItem value="CloudNest Inc">CloudNest Inc</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <TransactionMultiSelect
                    transactions={transactions}
                    selectedIds={line.linkedTransactionIds}
                    onChange={(ids) => updateLine(line.id, 'linkedTransactionIds', ids)}
                    isLoading={isTxnLoading}
                  />
                </div>
                <div className="col-span-1">
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={line.debit}
                    onChange={(e) => updateLine(line.id, 'debit', e.target.value)}
                    className="text-right"
                    step="0.01"
                  />
                </div>
                <div className="col-span-1">
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={line.credit}
                    onChange={(e) => updateLine(line.id, 'credit', e.target.value)}
                    className="text-right"
                    step="0.01"
                  />
                </div>
                {lines.length > 2 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeLine(line.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}

            <Button
              variant="outline"
              onClick={addLine}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Line
            </Button>

            {/* Totals */}
            <div className="grid grid-cols-12 gap-4 pt-4 border-t">
              <div className="col-span-8 text-right text-gray-900">Totals:</div>
              <div className="col-span-2 text-right text-gray-900">
                ${totals.totalDebits.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="col-span-2 text-right text-gray-900">
                ${totals.totalCredits.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>

            {!isBalanced && (
              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-8 text-right text-red-600">Difference:</div>
                <div className="col-span-4 text-right text-red-600">
                  ${Math.abs(totals.difference).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button variant="outline" onClick={() => submitEntry('draft')} disabled={!hasEntityContext || isSubmitting}>
          <Save className="w-4 h-4 mr-2" />
          Save as Draft
        </Button>
        <Button 
          onClick={() => submitEntry('posted')}
          disabled={!isBalanced || !hasEntityContext || isSubmitting}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Check className="w-4 h-4 mr-2" />
          Post Entry
        </Button>
        <Button variant="ghost" onClick={resetForm}>
          Clear Form
        </Button>
      </div>

      {lastEntry && (
        <div className="mt-6 text-sm text-gray-600">
          Last entry ID: JE#{lastEntry.id} ({lastEntry.status})
        </div>
      )}
    </div>
  );
}