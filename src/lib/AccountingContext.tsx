import { createContext, useContext, useState, ReactNode } from 'react';
import {
  JournalEntry,
  Account,
  GeneralLedgerEntry,
  TrialBalanceItem,
  ReconciliationItem,
  chartOfAccounts,
  sampleJournalEntries,
  AccountingEngine
} from './accounting-store';

interface AccountingContextType {
  // Journal Entries
  journalEntries: JournalEntry[];
  addJournalEntry: (entry: JournalEntry) => void;
  updateJournalEntry: (id: string, entry: JournalEntry) => void;
  postJournalEntry: (id: string) => void;
  deleteJournalEntry: (id: string) => void;
  
  // Chart of Accounts
  accounts: Account[];
  addAccount: (account: Account) => void;
  updateAccount: (code: string, account: Account) => void;
  
  // Calculated Data
  getGeneralLedger: (accountCode?: string, dateRange?: { start: string; end: string }) => GeneralLedgerEntry[];
  getTrialBalance: () => TrialBalanceItem[];
  validateEntry: (entry: JournalEntry) => { valid: boolean; error?: string };
  getAccountBalance: (accountCode: string) => number;
}

const AccountingContext = createContext<AccountingContextType | undefined>(undefined);

export function AccountingProvider({ children }: { children: ReactNode }) {
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(sampleJournalEntries);
  const [accounts, setAccounts] = useState<Account[]>(chartOfAccounts);

  const addJournalEntry = (entry: JournalEntry) => {
    setJournalEntries(prev => [...prev, entry]);
  };

  const updateJournalEntry = (id: string, entry: JournalEntry) => {
    setJournalEntries(prev => prev.map(je => je.id === id ? entry : je));
  };

  const postJournalEntry = (id: string) => {
    setJournalEntries(prev =>
      prev.map(je =>
        je.id === id
          ? { ...je, status: 'posted', postedAt: new Date().toISOString() }
          : je
      )
    );
  };

  const deleteJournalEntry = (id: string) => {
    setJournalEntries(prev => prev.filter(je => je.id !== id));
  };

  const addAccount = (account: Account) => {
    setAccounts(prev => [...prev, account]);
  };

  const updateAccount = (code: string, account: Account) => {
    setAccounts(prev => prev.map(a => a.code === code ? account : a));
  };

  const getGeneralLedger = (accountCode?: string, dateRange?: { start: string; end: string }) => {
    return AccountingEngine.calculateGeneralLedger(journalEntries, accountCode, dateRange);
  };

  const getTrialBalance = () => {
    return AccountingEngine.calculateTrialBalance(journalEntries);
  };

  const validateEntry = (entry: JournalEntry) => {
    return AccountingEngine.validateJournalEntry(entry);
  };

  const getAccountBalance = (accountCode: string) => {
    const balances = AccountingEngine.calculateAccountBalances(journalEntries);
    return balances.get(accountCode) || 0;
  };

  return (
    <AccountingContext.Provider
      value={{
        journalEntries,
        addJournalEntry,
        updateJournalEntry,
        postJournalEntry,
        deleteJournalEntry,
        accounts,
        addAccount,
        updateAccount,
        getGeneralLedger,
        getTrialBalance,
        validateEntry,
        getAccountBalance
      }}
    >
      {children}
    </AccountingContext.Provider>
  );
}

export function useAccounting() {
  const context = useContext(AccountingContext);
  if (!context) {
    throw new Error('useAccounting must be used within AccountingProvider');
  }
  return context;
}
