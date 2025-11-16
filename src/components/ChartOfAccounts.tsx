import { useEffect, useState, ChangeEvent } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Search, Plus, Edit2, Trash2, AlertCircle } from 'lucide-react';
import { apiClient, Account, AccountIn } from '../lib/api-client';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';

export function ChartOfAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Account | null>(null);
  const [formData, setFormData] = useState<AccountIn>({
    name: '',
    code: '',
    account_type: 'Asset',
    description: '',
    is_active: true,
  });

  // Load accounts
  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiClient.listAccounts(0, 1000);
      setAccounts(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load accounts';
      setError(message);
      console.error('Error loading accounts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAccount = async () => {
    try {
      if (!formData.name || !formData.account_type) {
        setError('Name and account type are required');
        return;
      }

      if (editingAccount) {
        const updated = await apiClient.updateAccount(editingAccount.id, formData);
        setAccounts(accounts.map((a: Account) => a.id === updated.id ? updated : a));
      } else {
        const created = await apiClient.createAccount(formData);
        setAccounts([...accounts, created]);
      }

      setShowCreateDialog(false);
      setEditingAccount(null);
      setFormData({
        name: '',
        code: '',
        account_type: 'Asset',
        description: '',
        is_active: true,
      });
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save account';
      setError(message);
    }
  };

  const handleDeleteAccount = async (account: Account) => {
    try {
      await apiClient.deleteAccount(account.id);
      setAccounts(accounts.filter((a: Account) => a.id !== account.id));
      setDeleteConfirm(null);
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete account';
      setError(message);
    }
  };

  const handleEditAccount = (account: Account) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      code: account.code,
      account_type: account.account_type,
      description: account.description,
      parent_id: account.parent_id,
      is_active: account.is_active,
    });
    setShowCreateDialog(true);
  };

  const handleCreateNew = () => {
    setEditingAccount(null);
    setFormData({
      name: '',
      code: '',
      account_type: 'Asset',
      description: '',
      is_active: true,
    });
    setShowCreateDialog(true);
  };

  const formatCurrency = (amount: number | string) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(Math.abs(num));
  };

  const filteredAccounts = searchTerm
    ? accounts.filter((account: Account) =>
        (account.code?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        account.account_type.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : accounts;

  // Group accounts by type
  const groupedAccounts = filteredAccounts.reduce((acc: Record<string, Account[]>, account: Account) => {
    if (!acc[account.account_type]) {
      acc[account.account_type] = [];
    }
    acc[account.account_type].push(account);
    return acc;
  }, {} as Record<string, Account[]>);

  const typeOrder = ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'];
  const typeColors: Record<string, string> = {
    'Asset': 'bg-blue-100 text-blue-800',
    'Liability': 'bg-red-100 text-red-800',
    'Equity': 'bg-purple-100 text-purple-800',
    'Revenue': 'bg-green-100 text-green-800',
    'Expense': 'bg-orange-100 text-orange-800'
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-center">
          <p className="text-gray-600">Loading accounts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Chart of Accounts</h2>
          <p className="text-gray-600">Manage your fund's accounting structure</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={handleCreateNew}>
              <Plus className="w-4 h-4 mr-2" />
              Add Account
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingAccount ? 'Edit Account' : 'Create New Account'}</DialogTitle>
              <DialogDescription>
                {editingAccount ? 'Update account details' : 'Add a new account to the chart of accounts'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Account Name *</label>
                              <Input
                value={formData.name}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Operating Cash"
              />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Account Code</label>
                <Input
                  value={formData.code}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g., 1010"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Account Type *</label>
                <select
                  value={formData.account_type}
                  onChange={(e: ChangeEvent<HTMLSelectElement>) => setFormData({ ...formData, account_type: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="Asset">Asset</option>
                  <option value="Liability">Liability</option>
                  <option value="Equity">Equity</option>
                  <option value="Revenue">Revenue</option>
                  <option value="Expense">Expense</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <Input
                  value={formData.description}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Account description"
                />
              </div>
              <div>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Active</span>
                </label>
              </div>
              {error && (
                <div className="flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
                <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSaveAccount}>
                  {editingAccount ? 'Update' : 'Create'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search accounts by code, name, or type..."
              value={searchTerm}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {error && !showCreateDialog && (
        <Card className="mb-6 border-red-200 bg-red-50">
          <CardContent className="p-4 flex items-center gap-2 text-red-700">
            <AlertCircle className="w-4 h-4" />
            {error}
          </CardContent>
        </Card>
      )}

      {/* Accounts by Type */}
      {typeOrder.map((type) => {
        const typeAccounts = groupedAccounts[type] || [];
        if (typeAccounts.length === 0) return null;

        return (
          <Card key={type} className="mb-6">
            <CardHeader className={`${typeColors[type]} border-b`}>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-gray-900">{type}s</CardTitle>
                  <p className="text-sm text-gray-700 mt-1">
                    {typeAccounts.length} {typeAccounts.length === 1 ? 'account' : 'accounts'}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase font-semibold">Code</th>
                      <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase font-semibold">Name</th>
                      <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase font-semibold">Description</th>
                      <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase font-semibold">Balance</th>
                      <th className="text-center px-6 py-3 text-xs text-gray-600 uppercase font-semibold">Status</th>
                      <th className="text-center px-6 py-3 text-xs text-gray-600 uppercase font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {typeAccounts.map((account) => (
                      <tr key={account.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{account.code || '—'}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{account.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{account.description || '—'}</td>
                        <td className="px-6 py-4 text-sm text-right text-gray-900 font-medium">
                          {account.balance && account.balance !== 0 ? formatCurrency(account.balance) : '—'}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Badge
                            variant={account.is_active ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {account.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditAccount(account)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <AlertDialog open={deleteConfirm?.id === account.id} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => setDeleteConfirm(account)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Account</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "{account.name}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="flex gap-3 justify-end">
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-red-600 hover:bg-red-700"
                                  onClick={() => handleDeleteAccount(account)}
                                >
                                  Delete
                                </AlertDialogAction>
                              </div>
                            </AlertDialogContent>
                          </AlertDialog>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        );
      })}

      {/* Account Numbering Guide */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-sm text-blue-900">Account Numbering Convention</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-4 text-sm">
            <div>
              <p className="text-blue-900 font-medium">1000-1999</p>
              <p className="text-blue-700">Assets</p>
            </div>
            <div>
              <p className="text-blue-900 font-medium">2000-2999</p>
              <p className="text-blue-700">Liabilities</p>
            </div>
            <div>
              <p className="text-blue-900 font-medium">3000-3999</p>
              <p className="text-blue-700">Equity</p>
            </div>
            <div>
              <p className="text-blue-900 font-medium">4000-4999</p>
              <p className="text-blue-700">Revenue</p>
            </div>
            <div>
              <p className="text-blue-900 font-medium">5000-5999</p>
              <p className="text-blue-700">Expenses</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
