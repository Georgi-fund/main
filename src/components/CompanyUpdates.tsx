import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search, Filter, TrendingUp, Users, DollarSign, Target, Calendar } from 'lucide-react';

const companyUpdates = [
  {
    id: 1,
    company: 'TechFlow AI',
    date: '2024-11-10',
    category: 'Financial',
    title: 'Q3 Results: Revenue up 127% YoY',
    summary: 'Strong quarter with $8.5M ARR, expanding customer base to 125 enterprise clients. Gross margins improved to 78%.',
    metrics: [
      { label: 'ARR', value: '$8.5M', change: '+127%' },
      { label: 'Customers', value: '125', change: '+45%' },
      { label: 'Gross Margin', value: '78%', change: '+8pts' },
    ],
    impact: 'Positive',
    readStatus: 'Unread',
  },
  {
    id: 2,
    company: 'DataCore Systems',
    date: '2024-11-08',
    category: 'Product',
    title: 'Major Product Launch: DataCore 3.0',
    summary: 'Launched next-generation platform with AI capabilities. Early customer feedback exceptional, targeting 40% of pipeline for upgrade.',
    metrics: [
      { label: 'Pipeline Impact', value: '$12M', change: '+40%' },
      { label: 'Beta Customers', value: '28', change: 'New' },
    ],
    impact: 'Positive',
    readStatus: 'Unread',
  },
  {
    id: 3,
    company: 'CloudNest Inc',
    date: '2024-11-05',
    category: 'Financial',
    title: 'Burn Rate Review: Runway Extension Needed',
    summary: 'Current burn rate at $850K/month. Recommend bridge round or cost reduction to extend runway beyond 14 months.',
    metrics: [
      { label: 'Runway', value: '14 mo', change: 'Watch' },
      { label: 'Monthly Burn', value: '$850K', change: '+12%' },
      { label: 'Cash', value: '$11.9M', change: '-8%' },
    ],
    impact: 'Caution',
    readStatus: 'Read',
  },
  {
    id: 4,
    company: 'FinTech Pro',
    date: '2024-11-03',
    category: 'Team',
    title: 'Executive Hire: New CFO Onboarded',
    summary: 'Successfully recruited experienced CFO from public fintech company. Strong background in scaling operations and IPO preparation.',
    metrics: [
      { label: 'Team Size', value: '156', change: '+8' },
    ],
    impact: 'Positive',
    readStatus: 'Read',
  },
  {
    id: 5,
    company: 'HealthTech Solutions',
    date: '2024-10-30',
    category: 'Funding',
    title: 'Series C Planning: $50M Target',
    summary: 'Preparing for Series C raise. Lead investor interest confirmed, targeting $50M at $350M valuation. Expected close Q1 2025.',
    metrics: [
      { label: 'Target Raise', value: '$50M', change: 'New' },
      { label: 'Valuation', value: '$350M', change: '+87%' },
    ],
    impact: 'Positive',
    readStatus: 'Read',
  },
  {
    id: 6,
    company: 'EduLearn Platform',
    date: '2024-10-28',
    category: 'Customer',
    title: 'Major Enterprise Win: 10K+ User Deal',
    summary: 'Closed largest enterprise deal with Fortune 500 company. $2.5M ARR contract with expansion potential to $8M.',
    metrics: [
      { label: 'Deal Size', value: '$2.5M', change: 'New' },
      { label: 'Users', value: '10,000+', change: 'New' },
    ],
    impact: 'Positive',
    readStatus: 'Read',
  },
];

export function CompanyUpdates() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const filteredUpdates = companyUpdates.filter(update => {
    const matchesSearch = update.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         update.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || update.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Financial':
        return <DollarSign className="w-4 h-4" />;
      case 'Product':
        return <Target className="w-4 h-4" />;
      case 'Team':
        return <Users className="w-4 h-4" />;
      case 'Funding':
        return <TrendingUp className="w-4 h-4" />;
      case 'Customer':
        return <Users className="w-4 h-4" />;
      default:
        return <Target className="w-4 h-4" />;
    }
  };

  const categoryCounts = {
    financial: companyUpdates.filter(u => u.category === 'Financial').length,
    product: companyUpdates.filter(u => u.category === 'Product').length,
    team: companyUpdates.filter(u => u.category === 'Team').length,
    funding: companyUpdates.filter(u => u.category === 'Funding').length,
  };

  const unreadCount = companyUpdates.filter(u => u.readStatus === 'Unread').length;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Company Updates</h2>
          <p className="text-gray-600">Latest news and updates from portfolio companies</p>
        </div>
        {unreadCount > 0 && (
          <Badge className="bg-blue-600">{unreadCount} Unread</Badge>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Financial Updates</p>
              <DollarSign className="w-4 h-4 text-green-600" />
            </div>
            <p className="text-2xl text-gray-900">{categoryCounts.financial}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Product Updates</p>
              <Target className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl text-gray-900">{categoryCounts.product}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Team Updates</p>
              <Users className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-2xl text-gray-900">{categoryCounts.team}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Funding Updates</p>
              <TrendingUp className="w-4 h-4 text-orange-600" />
            </div>
            <p className="text-2xl text-gray-900">{categoryCounts.funding}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search by company or title..."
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
            <SelectItem value="Financial">Financial</SelectItem>
            <SelectItem value="Product">Product</SelectItem>
            <SelectItem value="Team">Team</SelectItem>
            <SelectItem value="Funding">Funding</SelectItem>
            <SelectItem value="Customer">Customer</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Updates Feed */}
      <div className="space-y-4">
        {filteredUpdates.map((update) => (
          <Card 
            key={update.id} 
            className={`hover:shadow-md transition-shadow ${update.readStatus === 'Unread' ? 'border-l-4 border-l-blue-600' : ''}`}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`p-2 rounded-lg ${
                      update.category === 'Financial' ? 'bg-green-100' :
                      update.category === 'Product' ? 'bg-blue-100' :
                      update.category === 'Team' ? 'bg-purple-100' :
                      update.category === 'Funding' ? 'bg-orange-100' :
                      'bg-gray-100'
                    }`}>
                      {getCategoryIcon(update.category)}
                    </div>
                    <div>
                      <h3 className="text-gray-900">{update.company}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">{update.category}</Badge>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(update.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        {update.readStatus === 'Unread' && (
                          <Badge className="bg-blue-600 text-xs">New</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <h4 className="text-gray-900 mb-2">{update.title}</h4>
                  <p className="text-sm text-gray-600 mb-4">{update.summary}</p>
                  
                  {/* Metrics */}
                  {update.metrics && update.metrics.length > 0 && (
                    <div className="grid grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                      {update.metrics.map((metric, index) => (
                        <div key={index}>
                          <p className="text-xs text-gray-600 mb-1">{metric.label}</p>
                          <p className="text-sm text-gray-900">{metric.value}</p>
                          <p className={`text-xs ${
                            metric.change.includes('+') ? 'text-green-600' :
                            metric.change === 'Watch' ? 'text-orange-600' :
                            metric.change.includes('-') ? 'text-red-600' :
                            'text-blue-600'
                          }`}>
                            {metric.change}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="ml-4">
                  <Badge 
                    className={
                      update.impact === 'Positive' ? 'bg-green-100 text-green-700' :
                      update.impact === 'Caution' ? 'bg-orange-100 text-orange-700' :
                      'bg-gray-100 text-gray-700'
                    }
                  >
                    {update.impact}
                  </Badge>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">View Details</Button>
                <Button variant="outline" size="sm">Add Note</Button>
                {update.readStatus === 'Unread' && (
                  <Button variant="ghost" size="sm">Mark as Read</Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
