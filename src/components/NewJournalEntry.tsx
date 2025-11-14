import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Plus, Trash2, Save, Check, AlertCircle } from 'lucide-react';
import { Badge } from './ui/badge';
import { useAccounting } from '../lib/AccountingContext';
import { JournalEntry, JournalLine } from '../lib/accounting-store';
import { Alert, AlertDescription } from './ui/alert';

interface FormLine {
  id: string;
  accountCode: string;
  description: string;
  company: string;
  debit: string;
  credit: string;
}

export function NewJournalEntry() {
  const { accounts, addJournalEntry, validateEntry, journalEntries } = useAccounting();
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [fund, setFund] = useState('');
  const [company, setCompany] = useState('');
  const [lines, setLines] = useState<FormLine[]>([
    { id: '1', accountCode: '', description: '', company: '', debit: '', credit: '' },
    { id: '2', accountCode: '', description: '', company: '', debit: '', credit: '' },
  ]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const addLine = () => {
    setLines([...lines, { 
      id: Date.now().toString(), 
      accountCode: '', 
      description: '', 
      company: '', 
      debit: '', 
      credit: '' 
    }]);
  };

  const removeLine = (id: string) => {
    if (lines.length > 2) {
      setLines(lines.filter(line => line.id !== id));
    }
  };

  const updateLine = (id: string, field: keyof FormLine, value: string) => {
    setLines(lines.map(line =>
      line.id === id ? { ...line, [field]: value } : line
    ));
  };

  const calculateTotals = () => {
    const totalDebits = lines.reduce((sum, line) => sum + (parseFloat(line.debit) || 0), 0);
    const totalCredits = lines.reduce((sum, line) => sum + (parseFloat(line.credit) || 0), 0);
    return { totalDebits, totalCredits, difference: totalDebits - totalCredits };
  };

  const handleSaveDraft = () => {
    const journalEntry = createJournalEntry('draft');
    const validation = validateEntry(journalEntry);
    
    if (!validation.valid) {
      setValidationError(validation.error || 'Invalid entry');
      return;
    }

    addJournalEntry(journalEntry);
    setValidationError(null);
    setSuccessMessage('Journal entry saved as draft!');
    setTimeout(() => {
      setSuccessMessage(null);
      resetForm();
    }, 2000);
  };

  const handlePost = () => {
    const journalEntry = createJournalEntry('posted');
    const validation = validateEntry(journalEntry);
    
    if (!validation.valid) {
      setValidationError(validation.error || 'Invalid entry');
      return;
    }

    addJournalEntry(journalEntry);
    setValidationError(null);
    setSuccessMessage('Journal entry posted successfully!');
    setTimeout(() => {
      setSuccessMessage(null);
      resetForm();
    }, 2000);
  };

  const createJournalEntry = (status: 'draft' | 'posted'): JournalEntry => {
    const nextNumber = journalEntries.length + 1;
    const year = new Date(entryDate).getFullYear();
    
    const journalLines: JournalLine[] = lines
      .filter(line => line.accountCode && (line.debit || line.credit))
      .map(line => {
        const account = accounts.find(a => a.code === line.accountCode);
        return {
          id: line.id,
          accountCode: line.accountCode,
          accountName: account?.name || '',
          debit: parseFloat(line.debit) || 0,
          credit: parseFloat(line.credit) || 0,
          description: line.description
        };
      });

    return {
      id: `JE-${year}-${String(nextNumber).padStart(3, '0')}`,
      date: entryDate,
      description,
      company,
      fund,
      lines: journalLines,
      status,
      createdBy: 'Sarah Chen',
      createdAt: new Date().toISOString(),
      ...(status === 'posted' && { postedAt: new Date().toISOString() })
    };
  };

  const resetForm = () => {
    setEntryDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setFund('');
    setCompany('');
    setLines([
      { id: '1', accountCode: '', description: '', company: '', debit: '', credit: '' },
      { id: '2', accountCode: '', description: '', company: '', debit: '', credit: '' },
    ]);
  };

  const totals = calculateTotals();
  const isBalanced = Math.abs(totals.difference) < 0.01;

  // Group accounts by type for better selection
  const accountsByType = accounts.reduce((acc, account) => {
    if (!acc[account.type]) {
      acc[account.type] = [];
    }
    acc[account.type].push(account);
    return acc;
  }, {} as Record<string, typeof accounts>);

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

      {validationError && (
        <Alert className="mb-6 bg-red-50 border-red-200">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">{validationError}</AlertDescription>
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
              <div className="col-span-2 text-right">Debit</div>
              <div className="col-span-2 text-right">Credit</div>
            </div>

            {lines.map((line) => (
              <div key={line.id} className="grid grid-cols-12 gap-4 items-start">
                <div className="col-span-3">
                  <Select 
                    value={line.accountCode} 
                    onValueChange={(value) => updateLine(line.id, 'accountCode', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select account" />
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
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={line.debit}
                    onChange={(e) => updateLine(line.id, 'debit', e.target.value)}
                    className="text-right"
                    step="0.01"
                  />
                </div>
                <div className="col-span-2">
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
        <Button variant="outline" onClick={handleSaveDraft}>
          <Save className="w-4 h-4 mr-2" />
          Save as Draft
        </Button>
        <Button 
          onClick={handlePost}
          disabled={!isBalanced}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Check className="w-4 h-4 mr-2" />
          Post Entry
        </Button>
        <Button variant="ghost" onClick={resetForm}>
          Clear Form
        </Button>
      </div>
    </div>
  );
}