import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { FileText, Download, Calendar, Sparkles, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const quarterlyData = [
  { quarter: 'Q1 23', nav: 385, distributions: 12, capitalCalls: 45 },
  { quarter: 'Q2 23', nav: 412, distributions: 8, capitalCalls: 38 },
  { quarter: 'Q3 23', nav: 438, distributions: 15, capitalCalls: 28 },
  { quarter: 'Q4 23', nav: 465, distributions: 22, capitalCalls: 52 },
  { quarter: 'Q1 24', nav: 487, distributions: 18, capitalCalls: 35 },
  { quarter: 'Q2 24', nav: 512, distributions: 11, capitalCalls: 41 },
];

const reports = [
  {
    id: 1,
    name: 'Q3 2024 LP Report',
    type: 'Quarterly',
    date: '2024-10-15',
    fund: 'All Funds',
    status: 'Published',
    aiGenerated: true,
  },
  {
    id: 2,
    name: 'September 2024 Performance',
    type: 'Monthly',
    date: '2024-10-01',
    fund: 'Venture Fund III',
    status: 'Published',
    aiGenerated: true,
  },
  {
    id: 3,
    name: 'Annual Tax Package 2023',
    type: 'Annual',
    date: '2024-03-15',
    fund: 'All Funds',
    status: 'Published',
    aiGenerated: false,
  },
  {
    id: 4,
    name: 'Q2 2024 Valuation Report',
    type: 'Quarterly',
    date: '2024-07-15',
    fund: 'Growth Fund II',
    status: 'Published',
    aiGenerated: true,
  },
  {
    id: 5,
    name: 'Portfolio Company Update - Oct 2024',
    type: 'Monthly',
    date: '2024-11-01',
    fund: 'All Funds',
    status: 'Draft',
    aiGenerated: true,
  },
];

export function LPReports() {
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-gray-900 mb-2">LP Reports</h2>
          <p className="text-gray-600">AI-generated reports for limited partners</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Sparkles className="w-4 h-4 mr-2" />
          Generate AI Report
        </Button>
      </div>

      {/* AI Report Generation Info */}
      <Card className="mb-6 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-gray-900 mb-1">AI Report Generation</h3>
              <p className="text-sm text-gray-600 mb-3">
                Our AI automatically generates comprehensive LP reports, compliance documents, and performance analytics. All reports are reviewed for accuracy and compliance.
              </p>
              <div className="flex gap-2">
                <Badge variant="secondary" className="bg-white">Auto-Generated</Badge>
                <Badge variant="secondary" className="bg-white">Compliance Verified</Badge>
                <Badge variant="secondary" className="bg-white">Customizable</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Overview Chart */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Fund Performance Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={quarterlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="quarter" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip />
              <Bar dataKey="nav" fill="#3b82f6" radius={[4, 4, 0, 0]} name="NAV ($M)" />
              <Bar dataKey="distributions" fill="#10b981" radius={[4, 4, 0, 0]} name="Distributions ($M)" />
              <Bar dataKey="capitalCalls" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Capital Calls ($M)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Reports Generated (YTD)</p>
                <p className="text-2xl text-gray-900">127</p>
              </div>
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">AI Automation Rate</p>
                <p className="text-2xl text-gray-900">94%</p>
              </div>
              <Sparkles className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Time Saved (Hours)</p>
                <p className="text-2xl text-gray-900">1,243</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reports List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent LP Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {reports.map((report) => (
              <div key={report.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm text-gray-900">{report.name}</h4>
                      {report.aiGenerated && (
                        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-xs">
                          <Sparkles className="w-3 h-3 mr-1" />
                          AI Generated
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(report.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span>{report.type}</span>
                      <span>{report.fund}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={report.status === 'Published' ? 'default' : 'secondary'}>
                    {report.status}
                  </Badge>
                  <Button variant="outline" size="sm">
                    <Download className="w-3 h-3 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
