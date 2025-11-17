import { useEffect, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search, Download, Filter, Loader2, Eye, FileText, Printer } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Badge } from './ui/badge';
import { useAccounting } from '../lib/AccountingContext';
import apiClient, { GeneralLedgerEntryResponse } from '../lib/api-client';
import { useVirtualizer } from '@tanstack/react-virtual';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function GeneralLedger() {
  const { accounts } = useAccounting();
  const fallbackFunds = ['Venture Fund III', 'Growth Fund II', 'Venture Fund II'];
  const fallbackCompanies = [
    'TechFlow AI',
    'DataCore Systems',
    'CloudNest Inc',
    'FinTech Pro',
    'HealthTech Solutions',
    'EduLearn Platform',
  ];
  const [selectedAccount, setSelectedAccount] = useState<string>('');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFund, setSelectedFund] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [entityOptions, setEntityOptions] = useState<{ funds: string[]; companies: string[] }>({ funds: fallbackFunds, companies: fallbackCompanies });
  const [postingState, setPostingState] = useState<'all' | 'posted' | 'unposted'>('posted');
  const [ledgerEntries, setLedgerEntries] = useState<GeneralLedgerEntryResponse[]>([]);
  const [totals, setTotals] = useState<{ debit: number; credit: number }>({ debit: 0, credit: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drillEntry, setDrillEntry] = useState<GeneralLedgerEntryResponse | null>(null);
  const [isDrillOpen, setIsDrillOpen] = useState(false);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadEntities = async () => {
      try {
        const options = await apiClient.getLedgerEntityOptions();
        setEntityOptions(options);
      } catch (err) {
        console.warn('Ledger entity endpoint unavailable, using fallback options', err);
        setEntityOptions({ funds: fallbackFunds, companies: fallbackCompanies });
      }
    };
    loadEntities();
  }, []);

  useEffect(() => {
    if (!selectedFund.trim() && !selectedCompany.trim()) {
      setLedgerEntries([]);
      setTotals({ debit: 0, credit: 0 });
      return;
    }

    const fetchLedger = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const params = {
          account_code: selectedAccount || undefined,
          start_date: startDate ? `${startDate}T00:00:00` : undefined,
          end_date: endDate ? `${endDate}T23:59:59` : undefined,
          fund: selectedFund || undefined,
          company: selectedCompany || undefined,
          posting_state: postingState === 'all' ? undefined : postingState,
          page_size: 500,
        };
        const data = await apiClient.getGeneralLedger(params);
        setLedgerEntries(data.entries);
        setTotals({ debit: data.total_debits, credit: data.total_credits });
      } catch (err: any) {
        const detail = err?.response?.data?.detail || 'Unable to load general ledger data';
        setError(detail);
        setLedgerEntries([]);
        setTotals({ debit: 0, credit: 0 });
      } finally {
        setIsLoading(false);
      }
    };

    fetchLedger();
  }, [selectedFund, selectedCompany, selectedAccount, startDate, endDate, postingState]);

  const filteredEntries = useMemo(() => {
    if (!searchTerm) {
      return ledgerEntries;
    }
    const term = searchTerm.toLowerCase();
    return ledgerEntries.filter((entry) => {
      const description = entry.description?.toLowerCase() || '';
      const accountName = entry.account_name?.toLowerCase() || '';
      const jeId = String(entry.journal_entry_id).toLowerCase();
      const reference = entry.reference?.toLowerCase() || '';
      const fund = entry.fund?.toLowerCase() || '';
      const company = entry.company?.toLowerCase() || '';
      return (
        description.includes(term) ||
        accountName.includes(term) ||
        jeId.includes(term) ||
        reference.includes(term) ||
        fund.includes(term) ||
        company.includes(term)
      );
    });
  }, [ledgerEntries, searchTerm]);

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

  const rowVirtualizer = useVirtualizer({
    count: filteredEntries.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 64,
    overscan: 12,
  });
  const virtualRows = rowVirtualizer.getVirtualItems();
  const paddingTop = virtualRows.length > 0 ? virtualRows[0].start : 0;
  const paddingBottom =
    virtualRows.length > 0
      ? rowVirtualizer.getTotalSize() - virtualRows[virtualRows.length - 1].end
      : 0;
  const skeletonRows = useMemo(() => Array.from({ length: 8 }), []);
  const exportFilenameBase = useMemo(() => {
    const entity = selectedFund || selectedCompany || 'general-ledger';
    const sanitizedEntity = entity.replace(/\s+/g, '-').toLowerCase();
    return `${sanitizedEntity}-${startDate || 'start'}-${endDate || 'end'}`;
  }, [selectedFund, selectedCompany, startDate, endDate]);

  const handleExportCSV = () => {
    if (!filteredEntries.length) {
      return;
    }
    const headers = [
      'Date',
      'Journal Entry',
      'Account Code',
      'Account Name',
      'Description',
      'Fund',
      'Company',
      'Debit',
      'Credit',
      'Balance',
      'Status'
    ];
    const escapeValue = (value: string | number | null | undefined) => {
      const str = value === null || value === undefined ? '' : String(value);
      if (str.includes(',') || str.includes('"')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };
    const rows = filteredEntries.map((entry) => [
      formatDate(entry.date),
      entry.journal_entry_id,
      entry.account_code || '',
      entry.account_name || '',
      entry.description || '',
      entry.fund || '',
      entry.company || '',
      entry.debit.toFixed(2),
      entry.credit.toFixed(2),
      entry.balance.toFixed(2),
      entry.posted ? 'Posted' : entry.status || 'Unposted'
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeValue).join(','))
      .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${exportFilenameBase}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    if (!filteredEntries.length) {
      return;
    }
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(14);
    doc.text('General Ledger Export', 14, 16);
    doc.setFontSize(10);
    const contextLine = `Fund: ${selectedFund || 'All'} | Company: ${selectedCompany || 'All'} | Dates: ${startDate || '—'} to ${endDate || '—'}`;
    doc.text(contextLine, 14, 24);
    autoTable(doc, {
      startY: 30,
      head: [[
        'Date',
        'JE #',
        'Account',
        'Description',
        'Fund',
        'Company',
        'Debit',
        'Credit',
        'Balance',
        'Status'
      ]],
      body: filteredEntries.map((entry) => [
        formatDate(entry.date),
        entry.journal_entry_id,
        `${entry.account_code || ''} ${entry.account_name ? '· ' + entry.account_name : ''}`.trim(),
        entry.description || '—',
        entry.fund || '—',
        entry.company || '—',
        formatCurrency(entry.debit),
        formatCurrency(entry.credit),
        formatCurrency(entry.balance),
        entry.posted ? 'Posted' : entry.status || 'Unposted'
      ]),
      styles: { fontSize: 8, cellPadding: 2, lineColor: [230, 230, 230], lineWidth: 0.2 },
      headStyles: { fillColor: [243, 244, 246], textColor: 33 },
    });
    doc.save(`${exportFilenameBase}.pdf`);
  };

  const handlePrint = () => {
    if (!filteredEntries.length) {
      return;
    }
    const printWindow = window.open('', '_blank', 'width=1200,height=800');
    if (!printWindow) {
      return;
    }
    const rowsHtml = filteredEntries
      .map((entry) => `
        <tr>
          <td>${formatDate(entry.date)}</td>
          <td>${entry.journal_entry_id}</td>
          <td>${entry.account_code || ''}</td>
          <td>${entry.account_name || ''}</td>
          <td>${entry.description || ''}</td>
          <td>${entry.fund || ''}</td>
          <td>${entry.company || ''}</td>
          <td style="text-align:right;">${entry.debit > 0 ? formatCurrency(entry.debit) : ''}</td>
          <td style="text-align:right;">${entry.credit > 0 ? formatCurrency(entry.credit) : ''}</td>
          <td style="text-align:right;">${formatCurrency(entry.balance)}</td>
        </tr>
      `)
      .join('');
    const totalsHtml = `
      <div class="totals">
        <div><strong>Total Debits:</strong> ${formatCurrency(totals.debit)}</div>
        <div><strong>Total Credits:</strong> ${formatCurrency(totals.credit)}</div>
      </div>
    `;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>General Ledger Print</title>
          <style>
            body { font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif; margin: 40px; color: #111827; }
            h1 { font-size: 20px; margin-bottom: 8px; }
            .meta { font-size: 12px; color: #6b7280; margin-bottom: 24px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border: 1px solid #e5e7eb; padding: 8px; }
            th { background: #f3f4f6; text-align: left; text-transform: uppercase; font-size: 11px; }
            tr:nth-child(even) { background: #f9fafb; }
            .totals { margin-top: 16px; display: flex; gap: 24px; font-size: 13px; }
            @media print {
              body { margin: 10mm; }
            }
          </style>
        </head>
        <body>
          <h1>General Ledger</h1>
          <div class="meta">Fund: ${selectedFund || 'All'} | Company: ${selectedCompany || 'All'} | Dates: ${startDate || '—'} to ${endDate || '—'}</div>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>JE #</th>
                <th>Account Code</th>
                <th>Account Name</th>
                <th>Description</th>
                <th>Fund</th>
                <th>Company</th>
                <th>Debit</th>
                <th>Credit</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          ${totalsHtml}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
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
 
  const endingBalance = selectedAccount
    ? [...ledgerEntries]
        .reverse()
        .find((entry) => entry.account_code === selectedAccount)?.balance || 0
    : 0;

  const handleClearFilters = () => {
    setSelectedFund('');
    setSelectedCompany('');
    setPostingState('posted');
    setSelectedAccount('');
    setSearchTerm('');
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="text-gray-900 mb-2">General Ledger</h2>
        <p className="text-gray-600">View detailed transaction history and account balances</p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Filters</CardTitle>
            <Button variant="ghost" size="sm" onClick={handleClearFilters}>
              Reset
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-6 gap-4">
            <div className="col-span-2">
              <Label>Fund</Label>
              <Select
                value={selectedFund || undefined}
                onValueChange={(value) => setSelectedFund(value === '__all__' ? '' : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All funds" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All funds</SelectItem>
                  {entityOptions.funds.map((fund) => (
                    <SelectItem key={fund} value={fund}>
                      {fund}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="col-span-2">
              <Label>Company</Label>
              <Select
                value={selectedCompany || undefined}
                onValueChange={(value) => setSelectedCompany(value === '__all__' ? '' : value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All companies" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All companies</SelectItem>
                  {entityOptions.companies.map((company) => (
                    <SelectItem key={company} value={company}>
                      {company}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Posting State</Label>
              <Select
                value={postingState}
                onValueChange={(value) => setPostingState(value as 'all' | 'posted' | 'unposted')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Posting" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="posted">Posted only</SelectItem>
                  <SelectItem value="unposted">Unposted only</SelectItem>
                </SelectContent>
              </Select>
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
            <div className="col-span-2">
              <Label>Account</Label>
              <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                <SelectTrigger>
                  <SelectValue placeholder="All accounts" />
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
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={!filteredEntries.length}>
                <Download className="w-4 h-4 mr-2" />
                CSV
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportPDF} disabled={!filteredEntries.length}>
                <FileText className="w-4 h-4 mr-2" />
                PDF
              </Button>
              <Button variant="outline" size="sm" onClick={handlePrint} disabled={!filteredEntries.length}>
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {!selectedFund && !selectedCompany ? (
            <div className="p-12 text-center">
              <Filter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Select a fund or company to load ledger activity.</p>
              <p className="text-sm text-gray-500 mt-2">Ledger results are scoped to a single entity context.</p>
            </div>
          ) : error ? (
            <Alert variant="destructive" className="m-6">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : isLoading ? (
            <div className="p-6">
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
                <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                Loading ledger entries…
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px]">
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
                      <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {skeletonRows.map((_, idx) => (
                      <tr key={`skeleton-${idx}`} className="border-b border-gray-100">
                        <td className="px-6 py-4">
                          <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-20 bg-gray-100 rounded animate-pulse" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-32 bg-gray-100 rounded animate-pulse" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-48 bg-gray-100 rounded animate-pulse" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-28 bg-gray-100 rounded animate-pulse" />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="h-4 w-16 bg-gray-100 rounded animate-pulse ml-auto" />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="h-4 w-16 bg-gray-100 rounded animate-pulse ml-auto" />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="h-4 w-20 bg-gray-100 rounded animate-pulse ml-auto" />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="h-8 w-16 bg-gray-100 rounded animate-pulse ml-auto" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : filteredEntries.length > 0 ? (
            <div ref={tableContainerRef} className="max-h-[600px] overflow-auto">
              <table className="w-full min-w-[1100px]">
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
                    <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {paddingTop > 0 && (
                    <tr>
                      <td style={{ height: paddingTop }} colSpan={9} />
                    </tr>
                  )}
                  {virtualRows.map((virtualRow) => {
                    const entry = filteredEntries[virtualRow.index];
                    return (
                      <tr
                        key={entry.line_id}
                        data-index={virtualRow.index}
                        ref={(node) => {
                          if (node) {
                            rowVirtualizer.measureElement(node);
                          }
                        }}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {formatDate(entry.date)}
                      </td>
                      <td className="px-6 py-4 text-sm text-blue-600">
                        <div className="flex items-center gap-2">
                          <span>{entry.journal_entry_id}</span>
                          <Badge variant={entry.posted ? 'default' : 'secondary'} className="capitalize">
                            {entry.posted ? 'posted' : entry.status}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div className="text-gray-900">{entry.account_code || '—'}</div>
                        <div className="text-xs text-gray-500">{entry.account_name || '—'}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                        {entry.description || '—'}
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
                      <td className="px-6 py-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setDrillEntry(entry);
                            setIsDrillOpen(true);
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                      </td>
                    </tr>
                    );
                  })}
                  {paddingBottom > 0 && (
                    <tr>
                      <td style={{ height: paddingBottom }} colSpan={9} />
                    </tr>
                  )}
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

      <Dialog
        open={isDrillOpen}
        onOpenChange={(open) => {
          setIsDrillOpen(open);
          if (!open) {
            setDrillEntry(null);
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          {drillEntry && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base">
                  Journal Entry #{drillEntry.journal_entry_id}
                </DialogTitle>
                <p className="text-xs text-gray-500">
                  Line {drillEntry.line_number} • {formatDate(drillEntry.date)}
                </p>
              </DialogHeader>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs uppercase text-gray-500 mb-1">Account</p>
                    <p className="text-gray-900">
                      {drillEntry.account_code || '—'} · {drillEntry.account_name || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase text-gray-500 mb-1">Status</p>
                    <div className="flex items-center gap-2">
                      <Badge variant={drillEntry.posted ? 'default' : 'secondary'} className="capitalize">
                        {drillEntry.posted ? 'posted' : drillEntry.status}
                      </Badge>
                      {drillEntry.drilldown.journal_entry.reference && (
                        <span className="text-xs text-gray-500">
                          Ref: {drillEntry.drilldown.journal_entry.reference}
                        </span>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs uppercase text-gray-500 mb-1">Fund</p>
                    <p className="text-gray-900">{drillEntry.fund || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase text-gray-500 mb-1">Company</p>
                    <p className="text-gray-900">{drillEntry.company || '—'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs uppercase text-gray-500 mb-2">Linked Transactions</p>
                  {drillEntry.drilldown.transactions.length > 0 ? (
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                      {drillEntry.drilldown.transactions.map((txn) => (
                        <div key={txn.id} className="rounded-lg border border-gray-100 p-3 text-sm">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-gray-900">
                                {txn.provider || 'Transaction'} · #{txn.provider_txn_id || txn.id}
                              </p>
                              <p className="text-xs text-gray-500">
                                {txn.txn_date ? formatDate(txn.txn_date) : 'Date unavailable'}
                              </p>
                            </div>
                            {typeof txn.amount === 'number' && (
                              <span className="text-sm text-gray-900">{formatCurrency(txn.amount)}</span>
                            )}
                          </div>
                          {txn.description && (
                            <p className="text-xs text-gray-600 mt-2">{txn.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No transactions linked to this ledger line.</p>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}