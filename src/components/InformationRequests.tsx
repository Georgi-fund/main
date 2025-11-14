import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Search, Filter, Download, Plus, Settings, MessageSquare, PieChart, CheckCircle, Clock, AlertCircle } from 'lucide-react';

const requests = [
  {
    id: 1,
    company: 'TechFlow AI',
    logo: '🤖',
    fiscalYearEnd: '12/31',
    customMetrics: false,
    progress: { completed: 11, total: 20 },
    progressPercent: 55,
    status: 'Partially Completed',
    statusType: 'partial',
    comments: 0,
    lastUpdated: '10/16/2024 2:57 PM',
    documentParsing: 33,
    contacts: [
      { name: 'T', color: 'bg-blue-600' },
      { name: 'A', color: 'bg-purple-600' },
    ],
  },
  {
    id: 2,
    company: 'DataCore Systems',
    logo: '💾',
    fiscalYearEnd: '12/31',
    customMetrics: false,
    progress: { completed: 0, total: 20 },
    progressPercent: 0,
    status: 'Past Due',
    statusType: 'overdue',
    comments: 0,
    lastUpdated: null,
    documentParsing: null,
    contacts: [],
  },
  {
    id: 3,
    company: 'CloudNest Inc',
    logo: '☁️',
    fiscalYearEnd: '12/31',
    customMetrics: false,
    progress: { completed: 20, total: 20 },
    progressPercent: 100,
    status: 'Completed',
    statusType: 'completed',
    comments: 0,
    lastUpdated: '11/22/2024 10:30 AM',
    documentParsing: 17,
    contacts: [
      { name: 'C', color: 'bg-green-600' },
      { name: 'D', color: 'bg-orange-600' },
    ],
  },
  {
    id: 4,
    company: 'FinTech Pro',
    logo: '💰',
    fiscalYearEnd: '12/31',
    customMetrics: true,
    progress: { completed: 17, total: 21 },
    progressPercent: 81,
    status: 'Partially Completed',
    statusType: 'partial',
    comments: 0,
    lastUpdated: '11/25/2024 10:26 AM',
    documentParsing: 25,
    contacts: [
      { name: 'F', color: 'bg-purple-600' },
      { name: 'G', color: 'bg-red-600' },
      { name: 'H', color: 'bg-gray-600' },
    ],
  },
  {
    id: 5,
    company: 'HealthTech Solutions',
    logo: '🏥',
    fiscalYearEnd: '12/31',
    customMetrics: false,
    progress: { completed: 20, total: 20 },
    progressPercent: 100,
    status: 'Completed',
    statusType: 'completed',
    comments: 0,
    lastUpdated: '10/10/2024 10:38 AM',
    documentParsing: 33,
    contacts: [],
  },
  {
    id: 6,
    company: 'EduLearn Platform',
    logo: '📚',
    fiscalYearEnd: '12/31',
    customMetrics: false,
    progress: { completed: 20, total: 20 },
    progressPercent: 100,
    status: 'Completed',
    statusType: 'completed',
    comments: 0,
    lastUpdated: '10/10/2024 10:56 AM',
    documentParsing: 0,
    contacts: [],
  },
];

export function InformationRequests() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedQuarter, setSelectedQuarter] = useState('Q2 2024');
  const [selectedRequests, setSelectedRequests] = useState<number[]>([]);

  const completedCount = requests.filter(r => r.status === 'Completed').length;
  const partialCount = requests.filter(r => r.status === 'Partially Completed').length;
  const pastDueCount = requests.filter(r => r.status === 'Past Due').length;
  const totalCompanies = requests.length;
  const avgDocParsing = Math.round(
    requests.filter(r => r.documentParsing !== null)
      .reduce((sum, r) => sum + (r.documentParsing || 0), 0) / 
    requests.filter(r => r.documentParsing !== null).length
  );
  const parsingInProgress = requests.filter(r => r.documentParsing !== null && r.documentParsing < 100).length;

  const filteredRequests = requests.filter(request =>
    request.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleRequest = (id: number) => {
    setSelectedRequests(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    setSelectedRequests(
      selectedRequests.length === filteredRequests.length
        ? []
        : filteredRequests.map(r => r.id)
    );
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Select value={selectedQuarter} onValueChange={setSelectedQuarter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Q1 2024">Q1 2024</SelectItem>
              <SelectItem value="Q2 2024">Q2 2024</SelectItem>
              <SelectItem value="Q3 2024">Q3 2024</SelectItem>
              <SelectItem value="Q4 2024">Q4 2024</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="link" className="text-blue-600 p-0">Add request</Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-gray-600 mb-1">DUE DATE</div>
            <div className="text-sm text-gray-900">2024-10-31</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-gray-600 mb-1">PROGRESS</div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-900">50%</span>
              <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-green-600" style={{ width: '50%' }} />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl text-gray-900 mb-1">{completedCount}</div>
            <div className="text-xs text-gray-600">COMPLETED</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl text-gray-900 mb-1">{partialCount}</div>
            <div className="text-xs text-gray-600">PARTIALLY COMPLETED</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl text-gray-900 mb-1">{pastDueCount}</div>
            <div className="text-xs text-gray-600">PAST DUE</div>
            <Clock className="w-4 h-4 text-gray-400 inline ml-1" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl text-gray-900 mb-1">{totalCompanies}</div>
            <div className="text-xs text-gray-600">TOTAL COMPANIES</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <PieChart className="w-8 h-8 text-green-600" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl text-gray-900">{avgDocParsing}%</span>
                  <span className="text-orange-600">⚠️ {parsingInProgress}</span>
                </div>
                <div className="text-xs text-gray-600">DOCUMENT PARSING</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Actions */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">Add companies</Button>
          <Button variant="outline" size="sm">
            Export
            <Download className="w-4 h-4 ml-2" />
          </Button>
          <Button variant="outline" size="sm">
            Configure
            <Settings className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <Checkbox
                      checked={selectedRequests.length === filteredRequests.length}
                      onCheckedChange={toggleAll}
                    />
                  </th>
                  <th className="text-left px-4 py-3 text-xs text-gray-600 uppercase">Company</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-600 uppercase">Fiscal Year End</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-600 uppercase">Custom Metrics</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-600 uppercase">Progress</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-600 uppercase">Status</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-600 uppercase">Comment</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-600 uppercase">Last Updated</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-600 uppercase">Document Parsing</th>
                  <th className="text-left px-4 py-3 text-xs text-gray-600 uppercase">Contacts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <Checkbox
                        checked={selectedRequests.includes(request.id)}
                        onCheckedChange={() => toggleRequest(request.id)}
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{request.logo}</span>
                        <span className="text-sm text-blue-600">{request.company}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-900">{request.fiscalYearEnd}</td>
                    <td className="px-4 py-4 text-center">
                      {request.customMetrics && <CheckCircle className="w-4 h-4 text-green-600 inline" />}
                      {!request.customMetrics && <span className="text-gray-400">-</span>}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${
                              request.progressPercent === 100 ? 'bg-green-600' :
                              request.progressPercent === 0 ? 'bg-gray-300' :
                              'bg-green-600'
                            }`}
                            style={{ width: `${request.progressPercent}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-600">
                          {request.progress.completed}/{request.progress.total}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <Badge
                        className={
                          request.statusType === 'completed'
                            ? 'bg-green-100 text-green-700 hover:bg-green-100'
                            : request.statusType === 'partial'
                            ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100'
                            : 'bg-red-100 text-red-700 hover:bg-red-100'
                        }
                      >
                        {request.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1 text-gray-600">
                        <MessageSquare className="w-4 h-4" />
                        <span className="text-xs">{request.comments}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs text-gray-600">
                      {request.lastUpdated || '-'}
                    </td>
                    <td className="px-4 py-4">
                      {request.documentParsing !== null ? (
                        <div className="flex items-center gap-2">
                          <div className="relative w-6 h-6">
                            <svg className="w-6 h-6 transform -rotate-90">
                              <circle
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="#e5e7eb"
                                strokeWidth="3"
                                fill="none"
                              />
                              <circle
                                cx="12"
                                cy="12"
                                r="10"
                                stroke={request.documentParsing === 0 ? '#e5e7eb' : '#10b981'}
                                strokeWidth="3"
                                fill="none"
                                strokeDasharray={`${request.documentParsing * 0.628} 62.8`}
                              />
                            </svg>
                          </div>
                          <span className="text-xs text-gray-900">{request.documentParsing}%</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {request.contacts.length > 0 ? (
                        <div className="flex -space-x-1">
                          {request.contacts.map((contact, idx) => (
                            <div
                              key={idx}
                              className={`w-7 h-7 ${contact.color} rounded-full flex items-center justify-center text-white text-xs border-2 border-white`}
                            >
                              {contact.name}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="text-gray-400 text-xs">+</span>
                        </div>
                      )}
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