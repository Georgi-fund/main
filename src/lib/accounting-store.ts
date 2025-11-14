// Central accounting data store with proper double-entry bookkeeping

export interface JournalEntry {
  id: string;
  date: string;
  description: string;
  company?: string;
  fund?: string;
  lines: JournalLine[];
  status: 'draft' | 'posted';
  createdBy: string;
  createdAt: string;
  postedAt?: string;
}

export interface JournalLine {
  id: string;
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  description?: string;
}

export interface Account {
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  category: string;
  balance: number;
  normalBalance: 'debit' | 'credit';
  isActive: boolean;
}

export interface GeneralLedgerEntry {
  date: string;
  journalEntryId: string;
  description: string;
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
  balance: number;
  company?: string;
  fund?: string;
}

export interface TrialBalanceItem {
  accountCode: string;
  accountName: string;
  accountType: string;
  debit: number;
  credit: number;
  balance: number;
}

export interface ReconciliationItem {
  id: string;
  date: string;
  accountCode: string;
  accountName: string;
  type: 'bank' | 'investment' | 'capital';
  bankBalance: number;
  bookBalance: number;
  difference: number;
  status: 'reconciled' | 'pending' | 'variance';
  reconciliationDate?: string;
  reconciliations: {
    description: string;
    amount: number;
    type: 'bank_adjustment' | 'book_adjustment';
  }[];
}

// Sample chart of accounts for VC funds
export const chartOfAccounts: Account[] = [
  // Assets
  { code: '1000', name: 'Cash - Operating Account', type: 'asset', category: 'Current Assets', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '1010', name: 'Cash - Fund Account', type: 'asset', category: 'Current Assets', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '1020', name: 'Money Market Funds', type: 'asset', category: 'Current Assets', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '1100', name: 'Investments - Portfolio Companies', type: 'asset', category: 'Investments', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '1110', name: 'Investments - Follow-on Reserve', type: 'asset', category: 'Investments', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '1200', name: 'Due from Portfolio Companies', type: 'asset', category: 'Receivables', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '1210', name: 'Management Fee Receivable', type: 'asset', category: 'Receivables', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '1300', name: 'Prepaid Expenses', type: 'asset', category: 'Current Assets', balance: 0, normalBalance: 'debit', isActive: true },
  
  // Liabilities
  { code: '2000', name: 'Accounts Payable', type: 'liability', category: 'Current Liabilities', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '2010', name: 'Accrued Expenses', type: 'liability', category: 'Current Liabilities', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '2100', name: 'Management Fee Payable', type: 'liability', category: 'Current Liabilities', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '2200', name: 'Distributions Payable to LPs', type: 'liability', category: 'Current Liabilities', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '2300', name: 'Carried Interest Payable', type: 'liability', category: 'Current Liabilities', balance: 0, normalBalance: 'credit', isActive: true },
  
  // Equity
  { code: '3000', name: 'LP Capital Commitments', type: 'equity', category: 'Partners Capital', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '3010', name: 'LP Called Capital', type: 'equity', category: 'Partners Capital', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '3020', name: 'LP Uncalled Capital', type: 'equity', category: 'Partners Capital', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '3100', name: 'GP Capital Commitment', type: 'equity', category: 'Partners Capital', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '3200', name: 'Retained Earnings', type: 'equity', category: 'Partners Capital', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '3300', name: 'Current Period Earnings', type: 'equity', category: 'Partners Capital', balance: 0, normalBalance: 'credit', isActive: true },
  
  // Revenue
  { code: '4000', name: 'Realized Gains on Investments', type: 'revenue', category: 'Investment Income', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '4010', name: 'Unrealized Gains on Investments', type: 'revenue', category: 'Investment Income', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '4020', name: 'Dividend Income', type: 'revenue', category: 'Investment Income', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '4030', name: 'Interest Income', type: 'revenue', category: 'Investment Income', balance: 0, normalBalance: 'credit', isActive: true },
  { code: '4100', name: 'Management Fee Income', type: 'revenue', category: 'Operating Income', balance: 0, normalBalance: 'credit', isActive: true },
  
  // Expenses
  { code: '5000', name: 'Realized Losses on Investments', type: 'expense', category: 'Investment Expenses', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '5010', name: 'Unrealized Losses on Investments', type: 'expense', category: 'Investment Expenses', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '5100', name: 'Management Fees Expense', type: 'expense', category: 'Operating Expenses', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '5110', name: 'Carried Interest Expense', type: 'expense', category: 'Operating Expenses', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '5200', name: 'Professional Fees - Legal', type: 'expense', category: 'Operating Expenses', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '5210', name: 'Professional Fees - Accounting', type: 'expense', category: 'Operating Expenses', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '5220', name: 'Professional Fees - Audit', type: 'expense', category: 'Operating Expenses', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '5300', name: 'Fund Administration Fees', type: 'expense', category: 'Operating Expenses', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '5400', name: 'Insurance Expense', type: 'expense', category: 'Operating Expenses', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '5500', name: 'Travel & Entertainment', type: 'expense', category: 'Operating Expenses', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '5600', name: 'Office & Technology', type: 'expense', category: 'Operating Expenses', balance: 0, normalBalance: 'debit', isActive: true },
  { code: '5700', name: 'Bank Fees', type: 'expense', category: 'Operating Expenses', balance: 0, normalBalance: 'debit', isActive: true },
];

// Sample journal entries with proper double-entry bookkeeping
export const sampleJournalEntries: JournalEntry[] = [
  {
    id: 'JE-2024-001',
    date: '2024-01-15',
    description: 'Initial LP Capital Call - Venture Fund III',
    fund: 'Venture Fund III',
    status: 'posted',
    createdBy: 'Sarah Chen',
    createdAt: '2024-01-15T10:00:00Z',
    postedAt: '2024-01-15T10:30:00Z',
    lines: [
      {
        id: 'L1',
        accountCode: '1010',
        accountName: 'Cash - Fund Account',
        debit: 50000000,
        credit: 0,
        description: 'Initial capital call 20%'
      },
      {
        id: 'L2',
        accountCode: '3010',
        accountName: 'LP Called Capital',
        debit: 0,
        credit: 50000000,
        description: 'Initial capital call 20%'
      }
    ]
  },
  {
    id: 'JE-2024-002',
    date: '2024-02-20',
    description: 'Investment in TechFlow AI - Series B',
    company: 'TechFlow AI',
    fund: 'Venture Fund III',
    status: 'posted',
    createdBy: 'Sarah Chen',
    createdAt: '2024-02-20T14:00:00Z',
    postedAt: '2024-02-20T14:15:00Z',
    lines: [
      {
        id: 'L1',
        accountCode: '1100',
        accountName: 'Investments - Portfolio Companies',
        debit: 12000000,
        credit: 0,
        description: 'Series B investment - $12M'
      },
      {
        id: 'L2',
        accountCode: '1010',
        accountName: 'Cash - Fund Account',
        debit: 0,
        credit: 12000000,
        description: 'Payment for Series B shares'
      }
    ]
  },
  {
    id: 'JE-2024-003',
    date: '2024-03-15',
    description: 'Q1 Management Fee',
    fund: 'Venture Fund III',
    status: 'posted',
    createdBy: 'Michael Park',
    createdAt: '2024-03-15T09:00:00Z',
    postedAt: '2024-03-15T09:30:00Z',
    lines: [
      {
        id: 'L1',
        accountCode: '5100',
        accountName: 'Management Fees Expense',
        debit: 1250000,
        credit: 0,
        description: 'Q1 2024 - 2% annual on $250M'
      },
      {
        id: 'L2',
        accountCode: '2100',
        accountName: 'Management Fee Payable',
        debit: 0,
        credit: 1250000,
        description: 'Payable to Management Company'
      }
    ]
  },
  {
    id: 'JE-2024-004',
    date: '2024-06-30',
    description: 'Unrealized Gain - TechFlow AI Valuation',
    company: 'TechFlow AI',
    fund: 'Venture Fund III',
    status: 'posted',
    createdBy: 'Sarah Chen',
    createdAt: '2024-06-30T16:00:00Z',
    postedAt: '2024-06-30T16:30:00Z',
    lines: [
      {
        id: 'L1',
        accountCode: '1100',
        accountName: 'Investments - Portfolio Companies',
        debit: 3000000,
        credit: 0,
        description: 'Mark-to-market adjustment to $15M'
      },
      {
        id: 'L2',
        accountCode: '4010',
        accountName: 'Unrealized Gains on Investments',
        debit: 0,
        credit: 3000000,
        description: 'Q2 valuation increase'
      }
    ]
  },
  {
    id: 'JE-2024-005',
    date: '2024-09-10',
    description: 'Professional Fees - Legal Services',
    fund: 'Venture Fund III',
    status: 'posted',
    createdBy: 'Michael Park',
    createdAt: '2024-09-10T11:00:00Z',
    postedAt: '2024-09-10T11:15:00Z',
    lines: [
      {
        id: 'L1',
        accountCode: '5200',
        accountName: 'Professional Fees - Legal',
        debit: 85000,
        credit: 0,
        description: 'Portfolio company due diligence'
      },
      {
        id: 'L2',
        accountCode: '1010',
        accountName: 'Cash - Fund Account',
        debit: 0,
        credit: 85000,
        description: 'Payment to law firm'
      }
    ]
  },
  {
    id: 'JE-2024-006',
    date: '2024-10-15',
    description: 'Fund Administration Fees - Q3',
    fund: 'Venture Fund III',
    status: 'posted',
    createdBy: 'Michael Park',
    createdAt: '2024-10-15T10:00:00Z',
    postedAt: '2024-10-15T10:20:00Z',
    lines: [
      {
        id: 'L1',
        accountCode: '5300',
        accountName: 'Fund Administration Fees',
        debit: 45000,
        credit: 0,
        description: 'SS&C GlobeOp Q3 services'
      },
      {
        id: 'L2',
        accountCode: '1010',
        accountName: 'Cash - Fund Account',
        debit: 0,
        credit: 45000,
        description: 'Payment to administrator'
      }
    ]
  }
];

// Accounting calculation functions
export class AccountingEngine {
  
  // Calculate general ledger from journal entries
  static calculateGeneralLedger(
    journalEntries: JournalEntry[],
    accountFilter?: string,
    dateRange?: { start: string; end: string }
  ): GeneralLedgerEntry[] {
    const ledgerEntries: GeneralLedgerEntry[] = [];
    const accountBalances: Record<string, number> = {};

    // Filter and sort entries
    let filteredEntries = journalEntries.filter(je => je.status === 'posted');
    
    if (dateRange) {
      filteredEntries = filteredEntries.filter(je => 
        je.date >= dateRange.start && je.date <= dateRange.end
      );
    }
    
    if (accountFilter) {
      filteredEntries = filteredEntries.filter(je =>
        je.lines.some(line => line.accountCode === accountFilter)
      );
    }

    filteredEntries.sort((a, b) => a.date.localeCompare(b.date));

    // Process each entry
    for (const entry of filteredEntries) {
      for (const line of entry.lines) {
        if (accountFilter && line.accountCode !== accountFilter) continue;

        // Initialize balance if needed
        if (!(line.accountCode in accountBalances)) {
          accountBalances[line.accountCode] = 0;
        }

        // Update running balance (debit increases, credit decreases for normal debit accounts)
        const account = chartOfAccounts.find(a => a.code === line.accountCode);
        if (account?.normalBalance === 'debit') {
          accountBalances[line.accountCode] += line.debit - line.credit;
        } else {
          accountBalances[line.accountCode] += line.credit - line.debit;
        }

        ledgerEntries.push({
          date: entry.date,
          journalEntryId: entry.id,
          description: line.description || entry.description,
          accountCode: line.accountCode,
          accountName: line.accountName,
          debit: line.debit,
          credit: line.credit,
          balance: accountBalances[line.accountCode],
          company: entry.company,
          fund: entry.fund
        });
      }
    }

    return ledgerEntries;
  }

  // Calculate trial balance
  static calculateTrialBalance(journalEntries: JournalEntry[]): TrialBalanceItem[] {
    const accountTotals: Record<string, { debit: number; credit: number }> = {};

    // Sum all posted journal entries
    journalEntries
      .filter(je => je.status === 'posted')
      .forEach(entry => {
        entry.lines.forEach(line => {
          if (!(line.accountCode in accountTotals)) {
            accountTotals[line.accountCode] = { debit: 0, credit: 0 };
          }
          accountTotals[line.accountCode].debit += line.debit;
          accountTotals[line.accountCode].credit += line.credit;
        });
      });

    // Create trial balance items
    const trialBalance: TrialBalanceItem[] = [];
    
    for (const [accountCode, totals] of Object.entries(accountTotals)) {
      const account = chartOfAccounts.find(a => a.code === accountCode);
      if (!account) continue;

      const balance = totals.debit - totals.credit;
      
      trialBalance.push({
        accountCode,
        accountName: account.name,
        accountType: account.type,
        debit: totals.debit,
        credit: totals.credit,
        balance
      });
    }

    // Sort by account code
    return trialBalance.sort((a, b) => a.accountCode.localeCompare(b.accountCode));
  }

  // Validate journal entry (debits must equal credits)
  static validateJournalEntry(entry: JournalEntry): { valid: boolean; error?: string } {
    const totalDebits = entry.lines.reduce((sum, line) => sum + line.debit, 0);
    const totalCredits = entry.lines.reduce((sum, line) => sum + line.credit, 0);

    if (Math.abs(totalDebits - totalCredits) > 0.01) {
      return {
        valid: false,
        error: `Debits ($${totalDebits.toLocaleString()}) must equal Credits ($${totalCredits.toLocaleString()})`
      };
    }

    if (entry.lines.length < 2) {
      return {
        valid: false,
        error: 'Journal entry must have at least 2 lines'
      };
    }

    return { valid: true };
  }

  // Calculate account balances
  static calculateAccountBalances(journalEntries: JournalEntry[]): Map<string, number> {
    const balances = new Map<string, number>();

    journalEntries
      .filter(je => je.status === 'posted')
      .forEach(entry => {
        entry.lines.forEach(line => {
          const account = chartOfAccounts.find(a => a.code === line.accountCode);
          if (!account) return;

          const currentBalance = balances.get(line.accountCode) || 0;
          
          if (account.normalBalance === 'debit') {
            balances.set(line.accountCode, currentBalance + line.debit - line.credit);
          } else {
            balances.set(line.accountCode, currentBalance + line.credit - line.debit);
          }
        });
      });

    return balances;
  }
}
