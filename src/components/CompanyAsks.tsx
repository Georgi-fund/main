import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search, Filter, Users, Briefcase, TrendingUp, Building2, Plus, CheckCircle } from 'lucide-react';

const companyAsks = [
  {
    id: 'ASK-2024-042',
    company: 'TechFlow AI',
    category: 'Hiring',
    title: 'VP of Engineering Introduction',
    description: 'Looking for introductions to experienced VP Eng candidates with AI/ML platform experience, ideally from companies like Scale AI, OpenAI, or similar.',
    requestDate: '2024-11-10',
    urgency: 'High',
    status: 'Open',
    assignedTo: 'Michael Park',
    contactsNeeded: 3,
  },
  {
    id: 'ASK-2024-041',
    company: 'DataCore Systems',
    category: 'Customer Introduction',
    title: 'Enterprise Customer Intros in Financial Services',
    description: 'Seeking warm introductions to CIOs/CTOs at mid to large financial institutions for our Series A expansion.',
    requestDate: '2024-11-08',
    urgency: 'Medium',
    status: 'In Progress',
    assignedTo: 'Sarah Chen',
    contactsNeeded: 5,
    contactsProvided: 2,
  },
  {
    id: 'ASK-2024-040',
    company: 'CloudNest Inc',
    category: 'Fundraising',
    title: 'Bridge Round Co-Investor Introductions',
    description: 'Raising $3M bridge round, looking for introductions to growth-stage VCs who can lead or participate.',
    requestDate: '2024-11-05',
    urgency: 'High',
    status: 'Open',
    assignedTo: 'Sarah Chen',
    contactsNeeded: 5,
  },
  {
    id: 'ASK-2024-039',
    company: 'FinTech Pro',
    category: 'Strategic Partnership',
    title: 'Banking Partnership Introductions',
    description: 'Looking to partner with tier-1 banks for distribution. Need intros to partnership/BD leaders.',
    requestDate: '2024-11-03',
    urgency: 'Medium',
    status: 'In Progress',
    assignedTo: 'Michael Park',
    contactsNeeded: 3,
    contactsProvided: 1,
  },
  {
    id: 'ASK-2024-038',
    company: 'HealthTech Solutions',
    category: 'Hiring',
    title: 'CFO Search - Healthcare SaaS Experience',
    description: 'Hiring CFO for Series C preparation. Looking for candidates with healthcare SaaS experience and public company readiness.',
    requestDate: '2024-10-28',
    urgency: 'High',
    status: 'Completed',
    assignedTo: 'Sarah Chen',
    contactsNeeded: 3,
    contactsProvided: 3,
  },
  {
    id: 'ASK-2024-037',
    company: 'EduLearn Platform',
    category: 'Customer Introduction',
    title: 'K-12 District Decision Maker Intros',
    description: 'Expanding into K-12 market. Need introductions to superintendents and curriculum directors.',
    requestDate: '2024-10-25',
    urgency: 'Low',
    status: 'Open',
    assignedTo: 'Michael Park',
    contactsNeeded: 10,
    contactsProvided: 4,
  },
  {
    id: 'ASK-2024-036',
    company: 'AI Analytics Co',
    category: 'Advisory',
    title: 'Go-to-Market Advisory',
    description: 'Looking for advisors with B2B SaaS GTM experience to help refine sales strategy and pricing.',
    requestDate: '2024-10-20',
    urgency: 'Medium',
    status: 'In Progress',
    assignedTo: 'Sarah Chen',
    contactsNeeded: 2,
    contactsProvided: 1,
  },
];

export function CompanyAsks() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredAsks = companyAsks.filter(ask => {
    const matchesSearch = ask.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ask.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || ask.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || ask.status === filterStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Hiring':
        return <Users className="w-4 h-4" />;
      case 'Customer Introduction':
        return <Building2 className="w-4 h-4" />;
      case 'Fundraising':
        return <TrendingUp className="w-4 h-4" />;
      case 'Strategic Partnership':
        return <Briefcase className="w-4 h-4" />;
      case 'Advisory':
        return <Users className="w-4 h-4" />;
      default:
        return <Briefcase className="w-4 h-4" />;
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'High':
        return 'text-red-600 bg-red-50';
      case 'Medium':
        return 'text-orange-600 bg-orange-50';
      case 'Low':
        return 'text-gray-600 bg-gray-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-700';
      case 'In Progress':
        return 'bg-blue-100 text-blue-700';
      case 'Open':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const statusCounts = {
    open: companyAsks.filter(a => a.status === 'Open').length,
    inProgress: companyAsks.filter(a => a.status === 'In Progress').length,
    completed: companyAsks.filter(a => a.status === 'Completed').length,
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Company Asks</h2>
          <p className="text-gray-600">Help portfolio companies with introductions and support</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          New Ask
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Open Requests</p>
              <Badge className="bg-yellow-100 text-yellow-700">{statusCounts.open}</Badge>
            </div>
            <p className="text-2xl text-gray-900">{statusCounts.open} Asks</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">In Progress</p>
              <Badge className="bg-blue-100 text-blue-700">{statusCounts.inProgress}</Badge>
            </div>
            <p className="text-2xl text-gray-900">{statusCounts.inProgress} Asks</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Completed</p>
              <CheckCircle className="w-4 h-4 text-green-600" />
            </div>
            <p className="text-2xl text-gray-900">{statusCounts.completed} Asks</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search by company or request..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-48">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="Hiring">Hiring</SelectItem>
            <SelectItem value="Customer Introduction">Customer Introduction</SelectItem>
            <SelectItem value="Fundraising">Fundraising</SelectItem>
            <SelectItem value="Strategic Partnership">Strategic Partnership</SelectItem>
            <SelectItem value="Advisory">Advisory</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Open">Open</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Asks List */}
      <div className="space-y-4">
        {filteredAsks.map((ask) => (
          <Card key={ask.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`p-2 rounded-lg ${
                      ask.category === 'Hiring' ? 'bg-purple-100' :
                      ask.category === 'Customer Introduction' ? 'bg-blue-100' :
                      ask.category === 'Fundraising' ? 'bg-green-100' :
                      ask.category === 'Strategic Partnership' ? 'bg-orange-100' :
                      'bg-gray-100'
                    }`}>
                      {getCategoryIcon(ask.category)}
                    </div>
                    <div>
                      <h3 className="text-gray-900">{ask.company}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">{ask.category}</Badge>
                        <Badge className={`text-xs ${getUrgencyColor(ask.urgency)}`}>{ask.urgency} Urgency</Badge>
                        <Badge className={getStatusColor(ask.status)}>{ask.status}</Badge>
                      </div>
                    </div>
                  </div>
                  <h4 className="text-gray-900 mb-2">{ask.title}</h4>
                  <p className="text-sm text-gray-600 mb-4">{ask.description}</p>
                  
                  {/* Progress Bar for contacts */}
                  {ask.contactsProvided !== undefined && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                        <span>Contacts Provided</span>
                        <span>{ask.contactsProvided} / {ask.contactsNeeded}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all"
                          style={{ width: `${(ask.contactsProvided / ask.contactsNeeded) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>ID: {ask.id}</span>
                    <span>Assigned: {ask.assignedTo}</span>
                    <span>Requested: {new Date(ask.requestDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  {ask.status !== 'Completed' && (
                    <>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                        Provide Intro
                      </Button>
                      {ask.status === 'In Progress' && (
                        <Button size="sm" variant="outline">
                          Update Status
                        </Button>
                      )}
                    </>
                  )}
                  {ask.status === 'Completed' && (
                    <Button size="sm" variant="outline">
                      <CheckCircle className="w-3 h-3 mr-2" />
                      View Details
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
