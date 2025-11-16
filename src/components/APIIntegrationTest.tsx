import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { apiClient, TransactionIn } from '../lib/api-client';
import { CheckCircle, AlertCircle, Loader } from 'lucide-react';

interface TestResult {
  name: string;
  status: 'pending' | 'running' | 'success' | 'error';
  message: string;
  duration: number;
}

export function APIIntegrationTest() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const updateResult = (name: string, update: Partial<TestResult>) => {
    setResults((prev) => {
      const existing = prev.find((r) => r.name === name);
      if (existing) {
        return prev.map((r) => (r.name === name ? { ...r, ...update } : r));
      }
      return [...prev, { name, status: 'pending', message: '', duration: 0, ...update }];
    });
  };

  const runTests = async () => {
    setIsRunning(true);
    setResults([]);

    // Test 1: Health Check
    updateResult('Health Check', { status: 'running', message: 'Testing /health endpoint...' });
    const t1Start = performance.now();
    try {
      const health = await apiClient.health();
      const duration = Math.round(performance.now() - t1Start);
      updateResult('Health Check', {
        status: 'success',
        message: `API is healthy: ${JSON.stringify(health)}`,
        duration,
      });
    } catch (error) {
      const duration = Math.round(performance.now() - t1Start);
      updateResult('Health Check', {
        status: 'error',
        message: `Failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        duration,
      });
      setIsRunning(false);
      return;
    }

    // Test 2: Ingest Transaction
    updateResult('Ingest Transaction', {
      status: 'running',
      message: 'Ingesting test transaction...',
    });
    const t2Start = performance.now();
    try {
      const testTransaction: TransactionIn = {
        provider: 'test_bank',
        provider_txn_id: `test_tx_${Date.now()}`,
        amount: 123.45,
        currency: 'USD',
        txn_date: new Date().toISOString(),
        description: 'Integration test transaction',
      };

      const result = await apiClient.ingestTransaction(testTransaction);
      const duration = Math.round(performance.now() - t2Start);
      updateResult('Ingest Transaction', {
        status: 'success',
        message: `Transaction ingested (ID: ${result.id})`,
        duration,
      });
    } catch (error) {
      const duration = Math.round(performance.now() - t2Start);
      updateResult('Ingest Transaction', {
        status: 'error',
        message: `Failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        duration,
      });
      setIsRunning(false);
      return;
    }

    // Test 3: Get Transaction
    updateResult('Get Transaction', {
      status: 'running',
      message: 'Fetching transaction by ID...',
    });
    const t3Start = performance.now();
    try {
      const transaction = await apiClient.getTransaction(1);
      const duration = Math.round(performance.now() - t3Start);
      updateResult('Get Transaction', {
        status: 'success',
        message: `Retrieved transaction: ${transaction.provider_txn_id || `ID ${transaction.id}`}`,
        duration,
      });
    } catch (error) {
      const duration = Math.round(performance.now() - t3Start);
      updateResult('Get Transaction', {
        status: 'error',
        message: `Failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        duration,
      });
    }

    // Test 4: Semantic Search
    updateResult('Semantic Search', {
      status: 'running',
      message: 'Searching transactions...',
    });
    const t4Start = performance.now();
    try {
      const searchResults = await apiClient.searchTransactions({
        query: 'test transaction',
        limit: 5,
      });
      const duration = Math.round(performance.now() - t4Start);
      updateResult('Semantic Search', {
        status: 'success',
        message: `Found ${searchResults.length} transaction(s) matching query`,
        duration,
      });
    } catch (error) {
      const duration = Math.round(performance.now() - t4Start);
      updateResult('Semantic Search', {
        status: 'error',
        message: `Failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        duration,
      });
    }

    setIsRunning(false);
  };

  const successCount = results.filter((r) => r.status === 'success').length;
  const errorCount = results.filter((r) => r.status === 'error').length;

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-200">
          <CardTitle className="flex items-center gap-2">
            🧪 API Integration Test
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <p className="text-sm text-gray-600">
            This test verifies end-to-end communication between the frontend and backend API.
          </p>

          <Button
            onClick={runTests}
            disabled={isRunning}
            className="w-full"
            variant={isRunning ? 'outline' : 'default'}
          >
            {isRunning ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Running Tests...
              </>
            ) : (
              'Run Tests'
            )}
          </Button>

          {results.length > 0 && (
            <div className="space-y-3">
              <div className="flex gap-4 text-sm">
                <Badge variant={successCount > 0 ? 'default' : 'secondary'}>
                  ✓ {successCount} passed
                </Badge>
                <Badge variant={errorCount > 0 ? 'destructive' : 'secondary'}>
                  ✗ {errorCount} failed
                </Badge>
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {results.map((result) => (
                  <div
                    key={result.name}
                    className={`p-3 rounded-lg border ${
                      result.status === 'success'
                        ? 'bg-green-50 border-green-200'
                        : result.status === 'error'
                          ? 'bg-red-50 border-red-200'
                          : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">
                        {result.status === 'success' && (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        )}
                        {result.status === 'error' && (
                          <AlertCircle className="w-5 h-5 text-red-600" />
                        )}
                        {result.status === 'running' && (
                          <Loader className="w-5 h-5 text-blue-600 animate-spin" />
                        )}
                        {result.status === 'pending' && (
                          <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-medium text-sm text-gray-900">
                            {result.name}
                          </h4>
                          {result.duration > 0 && (
                            <span className="text-xs text-gray-500">
                              {result.duration}ms
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1 break-words">
                          {result.message}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <p className="text-sm text-gray-700">
            <strong>Setup Required:</strong> Before running tests, ensure the backend is running
            on <code className="bg-white px-2 py-1 rounded text-xs">localhost:8003</code>
          </p>
          <p className="text-sm text-gray-600 mt-2">
            Backend start command:
            <code className="bg-white px-2 py-1 rounded text-xs block mt-1">
              cd backend && python -m uvicorn app.main:app --port 8003
            </code>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
