import { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Search, Filter, Download, Plus, Settings, TrendingUp, TrendingDown } from 'lucide-react';

const portfolioCompanies = [
  {
    id: 1,
    name: 'TechFlow AI',
    logo: '🤖',
    lead: { name: 'John', avatar: 'J', color: 'bg-blue-600' },
    sector: 'AI/ML',
    cashInBank: 7265035,
    cashTrend: '+10%',
    cashTrendPositive: true,
    netBurn: -471033,
    netBurnTrend: 'LAR',
    estRunway: 15,
    runwayDate: 'Oct 2025',
    revenue: 8520552,
    revenueTrend: '+127%',
    revenueTrendPositive: true,
    grossMargin: 92.31,
    grossMarginTrend: '+5%',
    grossMarginTrendPositive: true,
  },
  {
    id: 2,
    name: 'DataCore Systems',
    logo: '💾',
    lead: { name: 'Victoria', avatar: 'V', color: 'bg-purple-600' },
    sector: 'Enterprise',
    cashInBank: 6693865,
    cashTrend: '-10%',
    cashTrendPositive: false,
    netBurn: -131255,
    netBurnTrend: 'LAR',
    estRunway: 50,
    runwayDate: 'Oct 2027',
    revenue: 12075266,
    revenueTrend: '+85%',
    revenueTrendPositive: true,
    grossMargin: 72.00,
    grossMarginTrend: '+8%',
    grossMarginTrendPositive: true,
  },
  {
    id: 3,
    name: 'CloudNest Inc',
    logo: '☁️',
    lead: { name: 'Deny', avatar: 'D', color: 'bg-yellow-600' },
    sector: 'Infrastructure',
    cashInBank: 4446359,
    cashTrend: '-2%',
    cashTrendPositive: false,
    netBurn: -245910,
    netBurnTrend: 'LAR',
    estRunway: 18,
    runwayDate: 'Jan 2026',
    revenue: 3763918,
    revenueTrend: '+68%',
    revenueTrendPositive: true,
    grossMargin: 64.70,
    grossMarginTrend: '+10%',
    grossMarginTrendPositive: true,
  },
  {
    id: 4,
    name: 'FinTech Pro',
    logo: '💰',
    lead: { name: 'Louis', avatar: 'L', color: 'bg-green-600' },
    sector: 'FinTech',
    cashInBank: 18799324,
    cashTrend: '+12%',
    cashTrendPositive: true,
    netBurn: -430980,
    netBurnTrend: 'LAR',
    estRunway: 43,
    runwayDate: 'Aug 2027',
    revenue: 45246294,
    revenueTrend: '+95%',
    revenueTrendPositive: true,
    grossMargin: 68.20,
    grossMarginTrend: '+12%',
    grossMarginTrendPositive: true,
  },
  {
    id: 5,
    name: 'HealthTech Solutions',
    logo: '🏥',
    lead: { name: 'Martin', avatar: 'M', color: 'bg-indigo-600' },
    sector: 'Healthcare',
    cashInBank: 12081068,
    cashTrend: '+5%',
    cashTrendPositive: true,
    netBurn: -501200,
    netBurnTrend: 'LAR',
    estRunway: 24,
    runwayDate: 'Nov 2025',
    revenue: 28453383,
    revenueTrend: '+78%',
    revenueTrendPositive: true,
    grossMargin: 75.00,
    grossMarginTrend: '+6%',
    grossMarginTrendPositive: true,
  },
  {
    id: 6,
    name: 'EduLearn Platform',
    logo: '📚',
    lead: { name: 'Victoria', avatar: 'V', color: 'bg-purple-600' },
    sector: 'EdTech',
    cashInBank: 5770565,
    cashTrend: '-8%',
    cashTrendPositive: false,
    netBurn: -207916,
    netBurnTrend: 'LAR',
    estRunway: 27,
    runwayDate: 'Feb 2026',
    revenue: 9552348,
    revenueTrend: '+42%',
    revenueTrendPositive: true,
    grossMargin: 57.60,
    grossMarginTrend: '-1%',
    grossMarginTrendPositive: false,
  },
  {
    id: 7,
    name: 'AI Analytics Co',
    logo: '📊',
    lead: { name: 'Justin', avatar: 'J', color: 'bg-blue-600' },
    sector: 'AI/ML',
    cashInBank: 4412311,
    cashTrend: '+2%',
    cashTrendPositive: true,
    netBurn: -243000,
    netBurnTrend: 'LAR',
    estRunway: 18,
    runwayDate: 'Jan 2026',
    revenue: 2359493,
    revenueTrend: '+156%',
    revenueTrendPositive: true,
    grossMargin: 88.00,
    grossMarginTrend: '+15%',
    grossMarginTrendPositive: true,
  },
];

export function PortfolioCompanies() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSector, setFilterSector] = useState('all');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const filteredCompanies = portfolioCompanies.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSector = filterSector === 'all' || company.sector === filterSector;
    return matchesSearch && matchesSector;
  });

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Portfolio Companies</h2>
          <p className="text-gray-600">Monitor key metrics across all portfolio companies</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Settings className="w-4 h-4 mr-2" />
            Manage Columns
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Company
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search companies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterSector} onValueChange={setFilterSector}>
          <SelectTrigger className="w-48">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="All Sectors" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sectors</SelectItem>
            <SelectItem value="SaaS">SaaS</SelectItem>
            <SelectItem value="B2B">B2B</SelectItem>
            <SelectItem value="BioTech">BioTech</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Companies Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Company</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Investment Lead</th>
                  <th className="text-left px-6 py-3 text-xs text-gray-600 uppercase">Sector</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Cash in Bank</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Net Burn</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Est. Runway</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Revenue</th>
                  <th className="text-right px-6 py-3 text-xs text-gray-600 uppercase">Gross Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCompanies.map((company) => (
                  <tr key={company.id} className="hover:bg-gray-50">
                    {/* Company */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded flex items-center justify-center text-lg">
                          {company.logo}
                        </div>
                        <span className="text-sm text-gray-900">{company.name}</span>
                      </div>
                    </td>

                    {/* Investment Lead */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 ${company.lead.color} rounded-full flex items-center justify-center text-white text-xs`}>
                          {company.lead.avatar}
                        </div>
                        <span className="text-sm text-gray-900">{company.lead.name}</span>
                      </div>
                    </td>

                    {/* Sector */}
                    <td className="px-6 py-4">
                      <Badge 
                        variant="outline"
                        className={
                          company.sector === 'SaaS' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          company.sector === 'B2B' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                          'bg-green-50 text-green-700 border-green-200'
                        }
                      >
                        {company.sector}
                      </Badge>
                    </td>

                    {/* Cash in Bank */}
                    <td className="px-6 py-4">
                      <div className="text-right">
                        <div className="text-sm text-gray-900">{formatCurrency(company.cashInBank)}</div>
                        <div className="text-xs flex items-center justify-end gap-1">
                          <span className={company.cashTrendPositive ? 'text-green-600' : 'text-red-600'}>
                            {company.cashTrend}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Net Burn */}
                    <td className="px-6 py-4">
                      <div className="text-right">
                        <div className="text-sm text-red-600">{formatCurrency(company.netBurn)}</div>
                        <div className="text-xs text-gray-500">{company.netBurnTrend}</div>
                      </div>
                    </td>

                    {/* Est. Runway */}
                    <td className="px-6 py-4">
                      <div className="text-right">
                        <div className="text-sm text-gray-900">{company.estRunway} months</div>
                        <div className="text-xs text-gray-500">({company.runwayDate})</div>
                      </div>
                    </td>

                    {/* Revenue */}
                    <td className="px-6 py-4">
                      <div className="text-right">
                        <div className="text-sm text-gray-900">{formatCurrency(company.revenue)}</div>
                        <div className="text-xs flex items-center justify-end gap-1">
                          <span className={company.revenueTrendPositive ? 'text-green-600' : 'text-red-600'}>
                            {company.revenueTrend}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Gross Margin */}
                    <td className="px-6 py-4">
                      <div className="text-right">
                        <div className="text-sm text-gray-900">{company.grossMargin.toFixed(2)}%</div>
                        <div className="text-xs flex items-center justify-end gap-1">
                          <span className={company.grossMarginTrendPositive ? 'text-green-600' : 'text-red-600'}>
                            {company.grossMarginTrend}
                          </span>
                        </div>
                      </div>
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