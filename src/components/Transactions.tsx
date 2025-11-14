import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search, Download, Filter, Sparkles, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

const transactions = [
  {
    id: 'TXN-2024-0847',
    date: '2024-11-10',
    type: 'Investment',
    company: 'TechFlow AI',
    fund: 'Venture Fund III',
    amount: 8500000,
    status: 'Completed',
    category: 'Series B',
    aiCategory: 'Verified',
  },
  {
    id: 'TXN-2024-0846',
    date: '2024-11-08',
    type: 'Distribution',
    company: 'FinTech Pro',
    fund: 'Growth Fund II',
    amount: 2100000,
    status: 'Completed',
    category: 'Return of Capital',
    aiCategory: 'Verified',
  },
  {
    id: 'TXN-2024-0845',
    date: '2024-11-05',
    type: 'Capital Call',
    company: 'CloudNest Inc',
    fund: 'Venture Fund III',
    amount: 12500000,
    status: 'Pending',
    category: 'LP Contribution',
    aiCategory: 'Verified',
  },
  {
    id: 'TXN-2024-0844',
    date: '2024-11-03',
    type: 'Follow-on',
    company: 'DataCore Systems',
    fund: 'Venture Fund III',
    amount: 3200000,
    status: 'Completed',
    category: 'Series A',
    aiCategory: 'Verified',
  },
  {
    id: 'TXN-2024-0843',
    date: '2024-10-28',
    type: 'Management Fee',
    company: 'N/A',
    fund: 'Growth Fund II',
    amount: 1250000,
    status: 'Completed',
    category: 'Operating Expense',
    aiCategory: 'Auto-categorized',
  },
  {
    id: 'TXN-2024-0842',
    date: '2024-10-25',
    type: 'Investment',
    company: 'HealthTech Solutions',
    fund: 'Growth Fund II',
    amount: 5800000,
    status: 'Completed',
    category: 'Series B',
    aiCategory: 'Verified',
  },
  {
    id: 'TXN-2024-0841',
    date: '2024-10-20',
    type: 'Distribution',
    company: 'EduLearn Platform',
    fund: 'Venture Fund II',
    amount: 890000,
    status: 'Completed',
    category: 'Return of Capital',
    aiCategory: 'Verified',
  },
  {
    id: 'TXN-2024-0840',
    date: '2024-10-15',
    type: 'Investment',
    company: 'AI Analytics Co',
    fund: 'Venture Fund III',
    amount: 4500000,
    status: 'Completed',
    category: 'Seed',
    aiCategory: 'Verified',
  },
];

export function Transactions() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');

  const filteredTransactions = transactions.filter(txn => {
    const matchesSearch = txn.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         txn.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         txn.fund.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'all' || txn.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Transactions</h2>
          <p className="text-gray-600">All financial transactions across funds</p>
        </div>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </div>

      {/* AI Categorization Notice */}
      <Card className="mb-6 border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-sm text-gray-900">AI-Powered Categorization Active</p>
              <p className="text-xs text-gray-600">All transactions are automatically categorized and verified for compliance</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-48">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Investment">Investment</SelectItem>
            <SelectItem value="Distribution">Distribution</SelectItem>
            <SelectItem value="Capital Call">Capital Call</SelectItem>
            <SelectItem value="Follow-on">Follow-on</SelectItem>
            <SelectItem value="Management Fee">Management Fee</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Transactions Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Transaction ID</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Date</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Type</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Company</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Fund</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600">Category</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600">Amount</th>
                  <th className="text-center px-6 py-3 text-xs text-gray-600">Status</th>
                  <th className="text-center px-6 py-3 text-xs text-gray-600">AI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredTransactions.map((txn) => {
                  const isOutflow = txn.type === 'Investment' || txn.type === 'Follow-on' || txn.type === 'Management Fee';
                  
                  return (
                    <tr key={txn.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">{txn.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(txn.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {isOutflow ? (
                            <ArrowUpRight className="w-4 h-4 text-red-600" />
                          ) : (
                            <ArrowDownLeft className="w-4 h-4 text-green-600" />
                          )}
                          <span className="text-sm text-gray-900">{txn.type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{txn.company}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{txn.fund}</td>
                      <td className="px-6 py-4">
                        <Badge variant="outline" className="text-xs">{txn.category}</Badge>
                      </td>
                      <td className={`px-6 py-4 text-sm text-right ${isOutflow ? 'text-red-600' : 'text-green-600'}`}>
                        {isOutflow ? '-' : '+'}${(txn.amount / 1000000).toFixed(2)}M
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant={txn.status === 'Completed' ? 'default' : 'secondary'} className="text-xs">
                          {txn.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge 
                          variant={txn.aiCategory === 'Verified' ? 'default' : 'outline'} 
                          className={txn.aiCategory === 'Verified' ? 'bg-blue-100 text-blue-700 text-xs' : 'text-xs'}
                        >
                          {txn.aiCategory}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
