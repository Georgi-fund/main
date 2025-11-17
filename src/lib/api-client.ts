import axios, { AxiosInstance, AxiosError } from 'axios';

// API Response Types
export interface TransactionIn {
  provider: string;
  provider_txn_id: string;
  amount?: number;
  currency?: string;
  txn_date?: string; // ISO 8601 datetime string
  description?: string;
  raw_payload?: Record<string, any>;
  provenance?: Record<string, any>;
}

export interface Transaction extends TransactionIn {
  id: number;
  idempotency_key?: string;
}

export interface VectorSearchResult {
  id: number;
  provider: string;
  provider_tx_id: string;
  amount: number;
  currency: string;
  timestamp: string;
  description?: string;
  similarity_score: number;
}

export interface AccountIn {
  name: string;
  code?: string;
  account_type: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
  description?: string;
  parent_id?: number | null;
  is_active?: boolean;
  meta?: Record<string, any>;
}

export interface Account extends AccountIn {
  id: number;
  balance: number | string;
  created_at: string;
  updated_at: string;
}

export interface ImportResult {
  status: 'success' | 'partial';
  imported_count: number;
  error_count: number;
  imported_accounts: Array<{
    id: number;
    name: string;
    code?: string;
    account_type: string;
  }>;
  errors: string[];
}

export interface TemplateAccount {
  code: string;
  name: string;
  account_type: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
  description?: string;
  parent_code?: string;
}

export interface AccountTemplateIn {
  name: string;
  description?: string;
  category?: string;
  accounts: TemplateAccount[];
  is_active?: boolean;
}

export interface AccountTemplate extends AccountTemplateIn {
  id: number;
  created_at: string;
  updated_at: string;
}

export interface ApplyTemplateResult {
  status: 'success' | 'partial';
  created_count: number;
  error_count: number;
  created_accounts: Account[];
  errors: string[];
}

export interface SearchTransactionsRequest {
  query: string;
  limit?: number;
  threshold?: number;
}

export interface HealthResponse {
  status: string;
}

export interface JournalEntryLineInput {
  line_number?: number;
  account_id: number;
  debit?: number;
  credit?: number;
  memo?: string;
  source_transaction_ids?: number[];
  source_reference?: string;
}

export interface JournalEntryLine extends JournalEntryLineInput {
  line_number: number;
}

export interface JournalEntryCreate {
  description?: string;
  entry_date: string;
  fund?: string;
  company?: string;
  reference?: string;
  status?: string;
  lines: JournalEntryLineInput[];
}

export interface JournalEntry extends JournalEntryCreate {
  id: number;
  status: string;
  posted: boolean;
  posted_at?: string;
  approved_by?: string;
  approved_at?: string;
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
  lines: JournalEntryLine[];
}

export interface LedgerPagination {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
}

export interface LedgerFilters {
  account_id?: number | null;
  account_code?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  fund?: string | null;
  company?: string | null;
  status?: string | null;
  posted_only?: boolean | null;
  search?: string | null;
  posting_state?: 'posted' | 'unposted' | null;
}

export interface LedgerDrillTransaction {
  id: number;
  provider?: string | null;
  provider_txn_id?: string | null;
  amount?: number | null;
  currency?: string | null;
  txn_date?: string | null;
  description?: string | null;
}

export interface LedgerDrillJournalEntry {
  id: number;
  entry_date: string;
  status: string;
  posted: boolean;
  posted_at?: string | null;
  reference?: string | null;
  fund?: string | null;
  company?: string | null;
}

export interface LedgerDrilldownMetadata {
  journal_entry: LedgerDrillJournalEntry;
  transactions: LedgerDrillTransaction[];
}

export interface GeneralLedgerEntryResponse {
  line_id: string;
  line_number: number;
  date: string;
  journal_entry_id: number;
  account_id: number;
  account_code?: string | null;
  account_name?: string | null;
  description?: string | null;
  memo?: string | null;
  fund?: string | null;
  company?: string | null;
  reference?: string | null;
  status: string;
  posted: boolean;
  debit: number;
  credit: number;
  balance: number;
  drilldown: LedgerDrilldownMetadata;
}

export interface GeneralLedgerResponse {
  entries: GeneralLedgerEntryResponse[];
  total_debits: number;
  total_credits: number;
  pagination: LedgerPagination;
  filters: LedgerFilters;
}

export interface GeneralLedgerParams {
  account_id?: number;
  account_code?: string;
  start_date?: string;
  end_date?: string;
  fund?: string;
  company?: string;
  status?: string;
  posted_only?: boolean;
  posting_state?: 'posted' | 'unposted';
  search?: string;
  page?: number;
  page_size?: number;
}

export interface LedgerEntityOptions {
  funds: string[];
  companies: string[];
}

// API Client Configuration
// In GitHub Codespaces, use relative paths that Vite will proxy to backend
// Locally, use explicit localhost URLs
function getApiBaseUrl(): string {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }

  // GitHub Codespaces: use relative paths with /api prefix (proxied by Vite)
  if (window.location.hostname.includes('github.dev')) {
    return '/api';
  }

  // Local development: use localhost
  return 'http://localhost:8003';
}

const API_BASE_URL = getApiBaseUrl();

class APIClient {
  private axiosInstance: AxiosInstance;

  constructor(baseURL: string = API_BASE_URL) {
    this.axiosInstance = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: false,
    });

    // Add response interceptor for error handling
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        console.error('API Error:', error.message);
        if (error.response?.status === 404) {
          console.error('Resource not found');
        } else if (error.response?.status === 500) {
          console.error('Server error');
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Check API health
   */
  async health(): Promise<HealthResponse> {
    const response = await this.axiosInstance.get<HealthResponse>('/health');
    return response.data;
  }

  /**
   * Ingest a transaction
   */
  async ingestTransaction(transaction: TransactionIn): Promise<Transaction> {
    const response = await this.axiosInstance.post<Transaction>(
      '/ingest/transaction',
      transaction
    );
    return response.data;
  }

  /**
   * Get transaction by ID
   */
  async getTransaction(id: number): Promise<Transaction> {
    const response = await this.axiosInstance.get<Transaction>(
      `/transactions/${id}`
    );
    return response.data;
  }

  /**
   * Get all transactions
   */
  async getTransactions(limit: number = 50, offset: number = 0): Promise<Transaction[]> {
    const response = await this.axiosInstance.get<Transaction[]>(
      '/transactions',
      { params: { limit, offset } }
    );
    return response.data;
  }

  /**
   * Semantic search transactions
   */
  async searchTransactions(request: SearchTransactionsRequest): Promise<VectorSearchResult[]> {
    const response = await this.axiosInstance.post<VectorSearchResult[]>(
      '/search/transactions',
      request
    );
    return response.data;
  }

  /**
   * List accounts
   */
  async listAccounts(skip: number = 0, limit: number = 100, accountType?: string): Promise<Account[]> {
    const response = await this.axiosInstance.get<Account[]>(
      '/accounts',
      { params: { skip, limit, account_type: accountType } }
    );
    return response.data;
  }

  /**
   * Get account by ID
   */
  async getAccount(id: number): Promise<Account> {
    const response = await this.axiosInstance.get<Account>(`/accounts/${id}`);
    return response.data;
  }

  /**
   * Create account
   */
  async createAccount(account: AccountIn): Promise<Account> {
    const response = await this.axiosInstance.post<Account>('/accounts', account);
    return response.data;
  }

  /**
   * Update account
   */
  async updateAccount(id: number, account: AccountIn): Promise<Account> {
    const response = await this.axiosInstance.put<Account>(`/accounts/${id}`, account);
    return response.data;
  }

  /**
   * Delete account
   */
  async deleteAccount(id: number): Promise<{ detail: string }> {
    const response = await this.axiosInstance.delete<{ detail: string }>(
      `/accounts/${id}`
    );
    return response.data;
  }

  /**
   * Get account hierarchy
   */
  async getAccountHierarchy(id: number): Promise<{ account: Account; children: Account[] }> {
    const response = await this.axiosInstance.get<{ account: Account; children: Account[] }>(
      `/accounts/${id}/hierarchy`
    );
    return response.data;
  }

  /**
   * Export accounts as CSV
   */
  async exportAccountsCSV(accountType?: string): Promise<Blob> {
    const response = await this.axiosInstance.get('/accounts/export/csv', {
      params: accountType ? { account_type: accountType } : {},
      responseType: 'blob',
    });
    return response.data;
  }

  /**
   * Export accounts as JSON
   */
  async exportAccountsJSON(accountType?: string): Promise<Blob> {
    const response = await this.axiosInstance.get('/accounts/export/json', {
      params: accountType ? { account_type: accountType } : {},
      responseType: 'blob',
    });
    return response.data;
  }

  /**
   * Import accounts from CSV
   */
  async importAccountsCSV(file: File): Promise<ImportResult> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await this.axiosInstance.post<ImportResult>(
      '/accounts/import/csv',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }

  /**
   * Import accounts from JSON
   */
  async importAccountsJSON(file: File): Promise<ImportResult> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await this.axiosInstance.post<ImportResult>(
      '/accounts/import/json',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }

  // ===== ACCOUNT TEMPLATES =====

  /**
   * Get all active account templates
   */
  async getTemplates(): Promise<AccountTemplate[]> {
    const response = await this.axiosInstance.get<AccountTemplate[]>(
      '/templates'
    );
    return response.data;
  }

  /**
   * Get a specific template by ID
   */
  async getTemplate(templateId: number): Promise<AccountTemplate> {
    const response = await this.axiosInstance.get<AccountTemplate>(
      `/templates/${templateId}`
    );
    return response.data;
  }

  /**
   * Create a new account template
   */
  async createTemplate(template: AccountTemplateIn): Promise<AccountTemplate> {
    const response = await this.axiosInstance.post<AccountTemplate>(
      '/templates',
      template
    );
    return response.data;
  }

  /**
   * Update an account template
   */
  async updateTemplate(
    templateId: number,
    template: AccountTemplateIn
  ): Promise<AccountTemplate> {
    const response = await this.axiosInstance.put<AccountTemplate>(
      `/templates/${templateId}`,
      template
    );
    return response.data;
  }

  /**
   * Delete an account template
   */
  async deleteTemplate(templateId: number): Promise<{ message: string }> {
    const response = await this.axiosInstance.delete<{ message: string }>(
      `/templates/${templateId}`
    );
    return response.data;
  }

  /**
   * Apply a template to create accounts
   */
  async applyTemplate(templateId: number): Promise<ApplyTemplateResult> {
    const response = await this.axiosInstance.post<ApplyTemplateResult>(
      `/templates/${templateId}/apply`
    );
    return response.data;
  }

  // ===== JOURNAL ENTRIES =====

  async listJournalEntries(params?: { skip?: number; limit?: number; status?: string }): Promise<JournalEntry[]> {
    const response = await this.axiosInstance.get<JournalEntry[]>(`/journal-entries`, {
      params,
    });
    return response.data;
  }

  async getJournalEntry(id: number): Promise<JournalEntry> {
    const response = await this.axiosInstance.get<JournalEntry>(`/journal-entries/${id}`);
    return response.data;
  }

  async createJournalEntry(payload: JournalEntryCreate): Promise<JournalEntry> {
    const response = await this.axiosInstance.post<JournalEntry>('/journal-entries', payload);
    return response.data;
  }

  async updateJournalEntry(id: number, payload: Partial<JournalEntryCreate>): Promise<JournalEntry> {
    const response = await this.axiosInstance.put<JournalEntry>(`/journal-entries/${id}`, payload);
    return response.data;
  }

  async deleteJournalEntry(id: number): Promise<{ detail: string }> {
    const response = await this.axiosInstance.delete<{ detail: string }>(`/journal-entries/${id}`);
    return response.data;
  }

  async postJournalEntry(id: number): Promise<JournalEntry> {
    const response = await this.axiosInstance.post<JournalEntry>(`/journal-entries/${id}/post`);
    return response.data;
  }

  async getLedgerEntityOptions(): Promise<LedgerEntityOptions> {
    const response = await this.axiosInstance.get<LedgerEntityOptions>('/general-ledger/entities');
    return response.data;
  }

  async getGeneralLedger(params: GeneralLedgerParams): Promise<GeneralLedgerResponse> {
    const response = await this.axiosInstance.get<GeneralLedgerResponse>('/general-ledger', {
      params,
    });
    return response.data;
  }
}

// Export singleton instance
export const apiClient = new APIClient();

// Export for testing with custom base URL
export function createAPIClient(baseURL: string): APIClient {
  return new APIClient(baseURL);
}

export default apiClient;

