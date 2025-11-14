import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Search, FolderOpen, FileText, Upload, Download, ArrowLeft } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

const portfolioCompanies = [
  {
    id: 1,
    name: 'TechFlow AI',
    stage: 'Series B',
    sector: 'AI/ML',
    investmentDate: '2024-11-08',
    documentCount: 24,
    lastUpdated: '2024-11-10',
  },
  {
    id: 2,
    name: 'DataCore Systems',
    stage: 'Series A',
    sector: 'Enterprise',
    investmentDate: '2023-03-15',
    documentCount: 18,
    lastUpdated: '2024-11-08',
  },
  {
    id: 3,
    name: 'CloudNest Inc',
    stage: 'Seed',
    sector: 'Infrastructure',
    investmentDate: '2023-06-22',
    documentCount: 12,
    lastUpdated: '2024-11-05',
  },
  {
    id: 4,
    name: 'FinTech Pro',
    stage: 'Growth',
    sector: 'FinTech',
    investmentDate: '2022-01-10',
    documentCount: 42,
    lastUpdated: '2024-11-03',
  },
  {
    id: 5,
    name: 'HealthTech Solutions',
    stage: 'Series B',
    sector: 'Healthcare',
    investmentDate: '2022-08-18',
    documentCount: 28,
    lastUpdated: '2024-10-30',
  },
  {
    id: 6,
    name: 'EduLearn Platform',
    stage: 'Series A',
    sector: 'EdTech',
    investmentDate: '2021-11-05',
    documentCount: 35,
    lastUpdated: '2024-10-28',
  },
];

const companyDetails: Record<number, any> = {
  1: {
    keyMetrics: [
      { label: 'Liquidation Preferences', value: '1x Non-Participating' },
      { label: 'Valuations', value: '$85M Pre-Money' },
      { label: 'Funding Terms', value: 'Series B Preferred' },
      { label: 'Anti-Dilution', value: 'Broad-Based Weighted Average' },
      { label: 'Voting Rights', value: 'Series B: 1 vote per share' },
    ],
    coInvestors: [
      { name: 'Sequoia Capital', role: 'Lead Investor' },
      { name: 'Andreessen Horowitz', role: 'Co-Investor' },
      { name: 'Y Combinator', role: 'Previous Round' },
    ],
    legalTerms: [
      { label: 'Major Investor', value: 'Yes' },
      { label: 'Board Seat', value: 'Sarah Chen' },
      { label: 'Pro Rata Rights', value: 'Yes' },
      { label: 'Info Rights', value: 'Yes' },
      { label: 'Drag Along', value: 'Yes' },
      { label: 'ROFR/Co-Sale', value: 'Yes' },
      { label: 'QSBS', value: 'Qualified' },
    ],
    capTable: [
      { shareClass: 'Common Stock', shares: 10000000, fdShares: 12500000, ownership: 27.34, fdOwnership: 29.41 },
      { shareClass: 'Preferred Stock', shares: null, fdShares: null, ownership: null, fdOwnership: null, isHeader: true },
      { shareClass: 'Series B', shares: 5904000, fdShares: 5904000, ownership: 16.14, fdOwnership: 13.89 },
      { shareClass: 'Series A-1', shares: 4152000, fdShares: 4152000, ownership: 11.35, fdOwnership: 9.77 },
    ],
    documents: {
      legal: [
        { name: 'Series B Stock Purchase Agreement', date: '2024-11-08', size: '2.4 MB' },
        { name: 'Investors Rights Agreement', date: '2024-11-08', size: '1.8 MB' },
        { name: 'Voting Agreement', date: '2024-11-08', size: '856 KB' },
        { name: 'Right of First Refusal Agreement', date: '2024-11-08', size: '1.2 MB' },
      ],
      financial: [
        { name: 'Q3 2024 Financial Statements', date: '2024-10-15', size: '3.2 MB' },
        { name: 'Annual Budget 2024', date: '2024-01-10', size: '1.5 MB' },
        { name: 'Cap Table - Nov 2024', date: '2024-11-08', size: '245 KB' },
      ],
      governance: [
        { name: 'Board Meeting Minutes - Oct 2024', date: '2024-10-20', size: '890 KB' },
        { name: 'Amended & Restated Charter', date: '2024-11-08', size: '2.1 MB' },
        { name: 'Bylaws', date: '2024-11-08', size: '1.3 MB' },
      ],
    },
  },
  // Add simplified data for other companies
  2: {
    keyMetrics: [
      { label: 'Liquidation Preferences', value: '1x Participating' },
      { label: 'Valuations', value: '$45M Pre-Money' },
      { label: 'Funding Terms', value: 'Series A Preferred' },
      { label: 'Anti-Dilution', value: 'Full Ratchet' },
      { label: 'Voting Rights', value: 'Series A: 1 vote per share' },
    ],
    coInvestors: [
      { name: 'Accel Partners', role: 'Lead Investor' },
      { name: 'Index Ventures', role: 'Co-Investor' },
    ],
    legalTerms: [
      { label: 'Major Investor', value: 'Yes' },
      { label: 'Board Seat', value: 'Michael Park' },
      { label: 'Pro Rata Rights', value: 'Yes' },
      { label: 'Info Rights', value: 'Yes' },
      { label: 'Drag Along', value: 'Yes' },
      { label: 'ROFR/Co-Sale', value: 'Yes' },
    ],
    capTable: [
      { shareClass: 'Common Stock', shares: 8500000, fdShares: 10200000, ownership: 32.12, fdOwnership: 34.56 },
      { shareClass: 'Preferred Stock', shares: null, fdShares: null, ownership: null, fdOwnership: null, isHeader: true },
      { shareClass: 'Series A', shares: 4580000, fdShares: 4580000, ownership: 17.31, fdOwnership: 15.52 },
    ],
    documents: {
      legal: [
        { name: 'Series A Stock Purchase Agreement', date: '2023-03-15', size: '2.1 MB' },
        { name: 'Investors Rights Agreement', date: '2023-03-15', size: '1.6 MB' },
      ],
      financial: [
        { name: 'Q3 2024 Financial Statements', date: '2024-10-10', size: '2.8 MB' },
      ],
      governance: [
        { name: 'Board Meeting Minutes - Sep 2024', date: '2024-09-15', size: '750 KB' },
      ],
    },
  },
};

export function DocumentManagement() {
  const [selectedCompany, setSelectedCompany] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCompanies = portfolioCompanies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.sector.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  if (selectedCompany) {
    const company = portfolioCompanies.find(c => c.id === selectedCompany);
    const details = companyDetails[selectedCompany];

    if (!company || !details) return null;

    return (
      <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            onClick={() => setSelectedCompany(null)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Companies
          </Button>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-gray-900">{company.name}</h2>
              <Badge variant="outline">{company.stage}</Badge>
              <Badge variant="secondary">{company.sector}</Badge>
            </div>
            <p className="text-gray-600">Investment Date: {new Date(company.investmentDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Upload className="w-4 h-4 mr-2" />
            Upload Document
          </Button>
        </div>

        {/* Key Information Cards */}
        <div className="grid grid-cols-3 gap-6 mb-6">
          {/* Key Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Key Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {details.keyMetrics.map((metric: any, index: number) => (
                  <div key={index} className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-xs text-gray-600">{metric.label}</p>
                      <p className="text-sm text-gray-900">{metric.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Co-Investors */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Co-Investors</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {details.coInvestors.map((investor: any, index: number) => (
                  <div key={index} className="flex items-start gap-2">
                    <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-xs text-gray-600">{investor.name.charAt(0)}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{investor.name}</p>
                      <p className="text-xs text-gray-500">{investor.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Legal Terms */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Legal Terms</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {details.legalTerms.map((term: any, index: number) => (
                  <div key={index} className="flex items-center justify-between">
                    <p className="text-sm text-gray-600">{term.label}</p>
                    <p className="text-sm text-gray-900">{term.value}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Cap Table */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Cap Table</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-blue-900 text-white">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs uppercase">Common</th>
                    <th className="text-left px-6 py-3 text-xs uppercase">Series B</th>
                    <th className="text-left px-6 py-3 text-xs uppercase">@ A1</th>
                    <th className="text-left px-6 py-3 text-xs uppercase">@ A</th>
                    <th className="text-left px-6 py-3 text-xs uppercase">S3</th>
                    <th className="text-left px-6 py-3 text-xs uppercase">S2</th>
                    <th className="text-left px-6 py-3 text-xs uppercase">S1</th>
                    <th className="text-left px-6 py-3 text-xs uppercase">IV</th>
                    <th className="text-left px-6 py-3 text-xs uppercase">S4</th>
                    <th className="text-left px-6 py-3 text-xs uppercase">CONV</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-200">
                    <td className="px-6 py-3 text-sm text-gray-900">Security</td>
                    <td colSpan={9} className="px-6 py-3 text-sm text-gray-600">Shares</td>
                  </tr>
                  <tr className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-6 py-3 text-sm text-gray-900">Common Stock</td>
                    <td className="px-6 py-3 text-sm text-gray-900">10,000,000</td>
                    <td className="px-6 py-3 text-sm text-gray-600">27.34%</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">No FD%</td>
                  </tr>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <td className="px-6 py-3 text-sm text-gray-900">Preferred Stock</td>
                    <td colSpan={9}></td>
                  </tr>
                  <tr className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-6 py-3 text-sm text-gray-900 pl-12">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-blue-600 rounded-sm" />
                        Series B
                      </div>
                    </td>
                    <td className="px-6 py-3 text-sm text-gray-900">14,153,650</td>
                    <td className="px-6 py-3 text-sm text-gray-600">42.74%</td>
                    <td className="px-6 py-3 text-sm text-gray-900">1,607,365</td>
                    <td className="px-6 py-3 text-sm text-gray-600">4.72%</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                  </tr>
                  <tr className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-6 py-3 text-sm text-gray-900 pl-12">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-purple-600 rounded-sm" />
                        Series A-1
                      </div>
                    </td>
                    <td className="px-6 py-3 text-sm text-gray-900">4,152,000</td>
                    <td className="px-6 py-3 text-sm text-gray-600">11.92%</td>
                    <td className="px-6 py-3 text-sm text-gray-900">642,746</td>
                    <td className="px-6 py-3 text-sm text-gray-600">1.89%</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                    <td className="px-6 py-3 text-sm text-gray-600">—</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Documents Section */}
        <Card>
          <CardHeader>
            <CardTitle>Documents</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="legal">
              <TabsList>
                <TabsTrigger value="legal">Legal ({details.documents.legal.length})</TabsTrigger>
                <TabsTrigger value="financial">Financial ({details.documents.financial.length})</TabsTrigger>
                <TabsTrigger value="governance">Governance ({details.documents.governance.length})</TabsTrigger>
              </TabsList>
              
              <TabsContent value="legal" className="mt-4">
                <div className="space-y-2">
                  {details.documents.legal.map((doc: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <div>
                          <p className="text-sm text-gray-900">{doc.name}</p>
                          <p className="text-xs text-gray-500">{new Date(doc.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • {doc.size}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="financial" className="mt-4">
                <div className="space-y-2">
                  {details.documents.financial.map((doc: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-green-600" />
                        <div>
                          <p className="text-sm text-gray-900">{doc.name}</p>
                          <p className="text-xs text-gray-500">{new Date(doc.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • {doc.size}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="governance" className="mt-4">
                <div className="space-y-2">
                  {details.documents.governance.map((doc: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-purple-600" />
                        <div>
                          <p className="text-sm text-gray-900">{doc.name}</p>
                          <p className="text-xs text-gray-500">{new Date(doc.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • {doc.size}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">Document Management</h2>
          <p className="text-gray-600">Manage portfolio company documents and records</p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search companies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Companies Grid */}
      <div className="grid grid-cols-3 gap-6">
        {filteredCompanies.map((company) => (
          <Card
            key={company.id}
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setSelectedCompany(company.id)}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FolderOpen className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="text-xs">{company.stage}</Badge>
                </div>
              </div>
              <h3 className="text-gray-900 mb-1">{company.name}</h3>
              <p className="text-sm text-gray-600 mb-4">{company.sector}</p>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{company.documentCount} documents</span>
                <span>Updated {new Date(company.lastUpdated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}