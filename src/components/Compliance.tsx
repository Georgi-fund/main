import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Calendar, AlertCircle, CheckCircle, Clock, FileText, Shield, TrendingUp, Users, Building2, Scale } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';

export function Compliance() {
  const upcomingDeadlines = [
    { id: 1, task: 'Form PF Filing', dueDate: 'Nov 20, 2025', fund: 'All Funds', status: 'pending', priority: 'high', category: 'SEC Reporting' },
    { id: 2, task: 'Form ADV Annual Update', dueDate: 'Dec 31, 2025', fund: 'Firm-wide', status: 'pending', priority: 'high', category: 'SEC Reporting' },
    { id: 3, task: 'Annual Audit Completion', dueDate: 'Jan 15, 2026', fund: 'Venture Fund III', status: 'in-progress', priority: 'high', category: 'Audit' },
    { id: 4, task: 'Portfolio Valuation Review', dueDate: 'Dec 31, 2025', fund: 'All Funds', status: 'pending', priority: 'medium', category: 'Valuation' },
    { id: 5, task: 'K-1 Distribution to LPs', dueDate: 'Mar 15, 2026', fund: 'All Funds', status: 'not-started', priority: 'medium', category: 'Tax Reporting' },
    { id: 6, task: 'ILPA Template Update', dueDate: 'Dec 15, 2025', fund: 'Growth Fund II', status: 'pending', priority: 'medium', category: 'LP Reporting' },
    { id: 7, task: 'Quarterly Compliance Certification', dueDate: 'Nov 30, 2025', fund: 'Firm-wide', status: 'pending', priority: 'high', category: 'Internal' },
    { id: 8, task: 'ERISA Filing (if applicable)', dueDate: 'Feb 28, 2026', fund: 'All Funds', status: 'not-started', priority: 'low', category: 'Regulatory' },
  ];

  const complianceAreas = [
    { 
      name: 'SEC Reporting', 
      status: 'compliant', 
      lastReview: 'Oct 15, 2025', 
      nextReview: 'Jan 15, 2026',
      icon: FileText,
      items: ['Form ADV current', 'Form PF on schedule', 'No deficiencies']
    },
    { 
      name: 'Valuation Policy', 
      status: 'compliant', 
      lastReview: 'Sep 30, 2025', 
      nextReview: 'Dec 31, 2025',
      icon: TrendingUp,
      items: ['Fair value methodology approved', 'Quarterly reviews complete', 'Third-party valuations current']
    },
    { 
      name: 'LP Reporting', 
      status: 'action-required', 
      lastReview: 'Oct 30, 2025', 
      nextReview: 'Nov 15, 2025',
      icon: Users,
      items: ['Q3 reports sent', 'ILPA template pending', 'Annual report in draft']
    },
    { 
      name: 'Code of Ethics', 
      status: 'compliant', 
      lastReview: 'Aug 1, 2025', 
      nextReview: 'Feb 1, 2026',
      icon: Shield,
      items: ['Annual acknowledgments complete', 'Holdings reports current', 'No conflicts identified']
    },
    { 
      name: 'Portfolio Monitoring', 
      status: 'compliant', 
      lastReview: 'Nov 1, 2025', 
      nextReview: 'Dec 1, 2025',
      icon: Building2,
      items: ['ESG metrics tracked', 'Board representation documented', 'Material events logged']
    },
    { 
      name: 'Regulatory Compliance', 
      status: 'compliant', 
      lastReview: 'Oct 1, 2025', 
      nextReview: 'Jan 1, 2026',
      icon: Scale,
      items: ['Custody rule compliant', 'Marketing rule compliant', 'Books & records current']
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'in-progress':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">In Progress</Badge>;
      case 'not-started':
        return <Badge variant="outline">Not Started</Badge>;
      case 'compliant':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Compliant</Badge>;
      case 'action-required':
        return <Badge variant="destructive">Action Required</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge variant="destructive">High</Badge>;
      case 'medium':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Medium</Badge>;
      case 'low':
        return <Badge variant="outline">Low</Badge>;
      default:
        return <Badge variant="outline">{priority}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'action-required':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-gray-900 mb-2">Compliance Center</h1>
        <p className="text-gray-600">Manage regulatory compliance, filings, and reporting requirements</p>
      </div>

      {/* Compliance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Upcoming Deadlines</p>
                <p className="text-2xl text-gray-900">5</p>
              </div>
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Action Required</p>
                <p className="text-2xl text-gray-900">1</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Compliant Areas</p>
                <p className="text-2xl text-gray-900">5/6</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Last Review</p>
                <p className="text-sm text-gray-900">Nov 1, 2025</p>
              </div>
              <Shield className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Compliance Calendar */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Compliance Calendar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Fund/Scope</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {upcomingDeadlines.map((deadline) => (
                <TableRow key={deadline.id}>
                  <TableCell className="text-gray-900">{deadline.task}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {deadline.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-600">{deadline.fund}</TableCell>
                  <TableCell className="text-gray-900">{deadline.dueDate}</TableCell>
                  <TableCell>{getPriorityBadge(deadline.priority)}</TableCell>
                  <TableCell>{getStatusBadge(deadline.status)}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">View</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Compliance Areas */}
      <div className="mb-8">
        <h2 className="text-gray-900 mb-4">Compliance Areas</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {complianceAreas.map((area, index) => {
            const Icon = area.icon;
            return (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="w-5 h-5 text-blue-600" />
                      <CardTitle className="text-base">{area.name}</CardTitle>
                    </div>
                    {getStatusIcon(area.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {getStatusBadge(area.status)}
                    
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Key Items:</p>
                      <ul className="space-y-1">
                        {area.items.map((item, idx) => (
                          <li key={idx} className="text-xs text-gray-800 flex items-start gap-1">
                            <span className="text-green-600 mt-0.5">✓</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2 border-t border-gray-200">
                      <p className="text-xs text-gray-600">
                        Last Review: <span className="text-gray-900">{area.lastReview}</span>
                      </p>
                      <p className="text-xs text-gray-600">
                        Next Review: <span className="text-gray-900">{area.nextReview}</span>
                      </p>
                    </div>

                    <Button variant="outline" size="sm" className="w-full mt-2">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Additional Resources */}
      <Card>
        <CardHeader>
          <CardTitle>Compliance Resources</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <FileText className="w-5 h-5 text-blue-600 mb-2" />
              <p className="text-sm text-gray-900 mb-1">Compliance Manual</p>
              <p className="text-xs text-gray-600">Latest version: v2024.3</p>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <Shield className="w-5 h-5 text-purple-600 mb-2" />
              <p className="text-sm text-gray-900 mb-1">Policies & Procedures</p>
              <p className="text-xs text-gray-600">Last updated: Oct 2025</p>
            </div>
            <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <Scale className="w-5 h-5 text-green-600 mb-2" />
              <p className="text-sm text-gray-900 mb-1">Regulatory Updates</p>
              <p className="text-xs text-gray-600">3 new updates available</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
