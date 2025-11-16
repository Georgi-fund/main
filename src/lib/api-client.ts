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

export interface SearchTransactionsRequest {
  query: string;
  limit?: number;
  threshold?: number;
}

export interface HealthResponse {
  status: string;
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
}

// Export singleton instance
export const apiClient = new APIClient();

// Export for testing with custom base URL
export function createAPIClient(baseURL: string): APIClient {
  return new APIClient(baseURL);
}

export default apiClient;
