import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { ChevronRight, Filter, Download } from 'lucide-react';

type TabType = 'partners' | 'contacts' | 'documents' | 'wire-instructions';

const partnersData = [
  {
    id: 1,
    partner: 'Partner 1',
    governedBy: 'Gradstein Ventures Fund I, LP',
    signed: 'Sep 24, 2023',
    lastConfirmed: 'May 24, 2025',
    providedBy: 'Carta Staff',
    status: 'Email sent and c...',
    statusType: 'sent',
    wireInfo: {
      bank: 'SILICON VALLEY BANK',
      account: 'Account ending in 1234',
    },
  },
  {
    id: 2,
    partner: 'Enos Watson',
    governedBy: 'Gradstein Ventures Fund II, LP\nOther Team Subs. LLC',
    signed: 'Sep 24, 2023',
    lastConfirmed: 'May 24, 2025',
    providedBy: 'Carta Staff',
    status: 'Confirmed',
    statusType: 'confirmed',
    wireInfo: {
      bank: 'SILICON VALLEY BANK',
      account: 'Account ending in 1234',
    },
  },
  {
    id: 3,
    partner: 'Lakeside Ventures LP',
    governedBy: 'Gradstein Ventures Fund I, LP',
    signed: 'Sep 24, 2023',
    lastConfirmed: null,
    providedBy: null,
    status: 'Email',
    statusType: 'email',
    wireInfo: {
      bank: 'SILICON VALLEY BANK',
      account: 'Account ending in 1234',
    },
  },
  {
    id: 4,
    partner: 'Susan Cruz',
    governedBy: 'Gradstein Ventures Fund II, LP',
    signed: 'Feb 4, 2025',
    lastConfirmed: null,
    providedBy: 'Carta Staff',
    status: 'Email',
    statusType: 'email',
    wireInfo: {
      bank: 'SILICON VALLEY BANK',
      account: 'Account ending in 1234',
    },
  },
  {
    id: 5,
    partner: 'Maria Pearson',
    governedBy: 'Gradstein Ventures Fund I, LP\nOther Team Subs. LLC',
    signed: 'May 30, 2023',
    lastConfirmed: null,
    providedBy: 'Carta Staff',
    status: 'Email sent and...',
    statusType: 'sent',
    wireInfo: {
      bank: 'SILICON VALLEY BANK',
      account: 'Account ending in 1234',
    },
  },
  {
    id: 6,
    partner: 'Rosswell University Endowment Fund',
    governedBy: 'Gradstein Ventures Fund I, LP\nGradstein Ventures Fund II, LP',
    signed: 'May 30, 2023',
    lastConfirmed: null,
    providedBy: null,
    status: 'Email sent and...',
    statusType: 'sent',
    wireInfo: {
      bank: 'SILICON VALLEY BANK',
      account: 'Account ending in 1234',
    },
  },
  {
    id: 7,
    partner: 'BCA Foundation',
    governedBy: 'Gradstein Ventures Fund I, LP',
    signed: 'May 30, 2023',
    lastConfirmed: null,
    providedBy: 'Carta Staff',
    status: 'Email sent and...',
    statusType: 'sent',
    wireInfo: {
      bank: 'WELLS FARGO BANK, NA',
      account: 'Account ending in 1234',
    },
  },
  {
    id: 8,
    partner: 'Henry Brady',
    governedBy: 'Gradstein Ventures Fund I, LP',
    signed: 'Jun 1, 2023',
    lastConfirmed: null,
    providedBy: 'Carta Staff',
    status: 'Overdue and re...',
    statusType: 'overdue',
    flag: true,
    wireInfo: {
      bank: 'JPMORGAN CHASE BANK',
      account: 'Account ending in 1234',
    },
  },
  {
    id: 9,
    partner: 'The Mohan Family LP',
    governedBy: null,
    signed: null,
    lastConfirmed: null,
    providedBy: null,
    status: 'Pending',
    statusType: 'pending',
    wireInfo: null,
  },
  {
    id: 10,
    partner: 'Sean Mazak',
    governedBy: null,
    signed: null,
    lastConfirmed: null,
    providedBy: null,
    status: 'Pending',
    statusType: 'pending',
    wireInfo: null,
  },
  {
    id: 11,
    partner: 'James Kim',
    governedBy: null,
    signed: null,
    lastConfirmed: null,
    providedBy: null,
    status: 'Pending',
    statusType: 'pending',
    wireInfo: null,
  },
  {
    id: 12,
    partner: 'Dr. Heather Hong',
    governedBy: null,
    signed: null,
    lastConfirmed: null,
    providedBy: null,
    status: 'Pending',
    statusType: 'pending',
    wireInfo: null,
  },
  {
    id: 13,
    partner: 'Catherine Morrissy',
    governedBy: null,
    signed: null,
    lastConfirmed: null,
    providedBy: null,
    status: 'Pending',
    statusType: 'pending',
    wireInfo: null,
  },
];

export function Partners() {
  const [activeTab, setActiveTab] = useState<TabType>('wire-instructions');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPartners = partnersData.filter(partner =>
    partner.partner.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadgeColor = (statusType: string) => {
    switch (statusType) {
      case 'confirmed':
        return 'bg-green-100 text-green-700 hover:bg-green-100';
      case 'sent':
        return 'bg-gray-100 text-gray-700 hover:bg-gray-100';
      case 'email':
        return 'bg-blue-100 text-blue-700 hover:bg-blue-100';
      case 'overdue':
        return 'bg-orange-100 text-orange-700 hover:bg-orange-100';
      case 'pending':
        return 'bg-gray-100 text-gray-700 hover:bg-gray-100';
      default:
        return 'bg-gray-100 text-gray-700 hover:bg-gray-100';
    }
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-gray-900 mb-2">Partners</h2>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-gray-200 mb-6">
        <button
          className={`pb-3 text-sm ${
            activeTab === 'partners'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
          onClick={() => setActiveTab('partners')}
        >
          Partners
        </button>
        <button
          className={`pb-3 text-sm ${
            activeTab === 'contacts'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
          onClick={() => setActiveTab('contacts')}
        >
          Contacts
        </button>
        <button
          className={`pb-3 text-sm ${
            activeTab === 'documents'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
          onClick={() => setActiveTab('documents')}
        >
          Documents
        </button>
        <button
          className={`pb-3 text-sm ${
            activeTab === 'wire-instructions'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
          onClick={() => setActiveTab('wire-instructions')}
        >
          Wire instructions
        </button>
      </div>

      {/* Filters and Export */}
      <div className="flex items-center justify-between mb-4">
        <Button variant="outline" size="sm">
          <Filter className="w-4 h-4 mr-2" />
          Filters
        </Button>
        <Button variant="outline" size="sm">
          Export
          <Download className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Partner #</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Governed by</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Signed</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Last confirmed date #</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Provided by #</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Status</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Wire info</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredPartners.map((partner) => (
                  <tr key={partner.id} className="hover:bg-gray-50">
                    {/* Partner */}
                    <td className="px-6 py-4">
                      <span className="text-sm text-blue-600">{partner.partner}</span>
                    </td>

                    {/* Governed by */}
                    <td className="px-6 py-4">
                      {partner.governedBy ? (
                        <div className="text-sm text-gray-900 whitespace-pre-line">
                          {partner.governedBy}
                        </div>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>

                    {/* Signed */}
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {partner.signed || '—'}
                    </td>

                    {/* Last confirmed date */}
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {partner.lastConfirmed || '—'}
                    </td>

                    {/* Provided by */}
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {partner.providedBy || '—'}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusBadgeColor(partner.statusType)}>
                          {partner.status}
                        </Badge>
                        {partner.flag && <span className="text-orange-600">⚠️</span>}
                      </div>
                    </td>

                    {/* Wire info */}
                    <td className="px-6 py-4">
                      {partner.wireInfo ? (
                        <div className="text-sm text-gray-900">
                          <div>{partner.wireInfo.bank}</div>
                          <div className="text-gray-600">{partner.wireInfo.account}</div>
                        </div>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>

                    {/* View details */}
                    <td className="px-6 py-4">
                      <button className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
                        View details
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
