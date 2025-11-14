import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { FileText, Download, Calendar, DollarSign, TrendingUp, Percent } from 'lucide-react';
import { Button } from './ui/button';

const fundDocuments = [
  {
    id: 1,
    fundName: 'Venture Fund III',
    fundSize: '$250M',
    vintage: 2023,
    status: 'Active',
    managementFee: {
      base: '2.0%',
      stepDown: [
        { period: 'Years 1-5', rate: '2.0%', basis: 'Committed Capital' },
        { period: 'Years 6-10', rate: '1.5%', basis: 'Invested Capital' },
        { period: 'Years 11+', rate: '1.0%', basis: 'Invested Capital' },
      ]
    },
    fundLife: {
      investment: '5 years',
      total: '10 years',
      extensions: '2x 1-year extensions available'
    },
    carry: {
      rate: '20%',
      hurdle: '8% preferred return',
      catchup: 'Full catch-up after hurdle',
      distribution: 'Deal-by-deal with clawback'
    },
    keyTerms: [
      { label: 'GP Commitment', value: '2% of fund size ($5M)' },
      { label: 'Target Portfolio', value: '20-25 companies' },
      { label: 'Check Size', value: '$5M - $15M initial' },
      { label: 'Reserved Capital', value: '50% for follow-ons' },
      { label: 'Management Company', value: 'Kaleidos Management LLC' },
      { label: 'Administrator', value: 'SS&C GlobeOp' },
    ],
    documents: [
      { name: 'Limited Partnership Agreement', date: '2023-01-15', size: '4.2 MB' },
      { name: 'Private Placement Memorandum', date: '2023-01-15', size: '3.8 MB' },
      { name: 'Subscription Agreement', date: '2023-01-15', size: '1.5 MB' },
      { name: 'Side Letter Template', date: '2023-01-15', size: '890 KB' },
    ]
  },
  {
    id: 2,
    fundName: 'Growth Fund II',
    fundSize: '$400M',
    vintage: 2022,
    status: 'Active',
    managementFee: {
      base: '1.75%',
      stepDown: [
        { period: 'Years 1-5', rate: '1.75%', basis: 'Committed Capital' },
        { period: 'Years 6-10', rate: '1.25%', basis: 'Invested Capital' },
        { period: 'Years 11+', rate: '0.75%', basis: 'Invested Capital' },
      ]
    },
    fundLife: {
      investment: '5 years',
      total: '10 years',
      extensions: '2x 1-year extensions available'
    },
    carry: {
      rate: '20%',
      hurdle: '8% preferred return',
      catchup: 'Full catch-up after hurdle',
      distribution: 'Whole fund waterfall'
    },
    keyTerms: [
      { label: 'GP Commitment', value: '2% of fund size ($8M)' },
      { label: 'Target Portfolio', value: '15-20 companies' },
      { label: 'Check Size', value: '$15M - $30M initial' },
      { label: 'Reserved Capital', value: '40% for follow-ons' },
      { label: 'Management Company', value: 'Kaleidos Management LLC' },
      { label: 'Administrator', value: 'SS&C GlobeOp' },
    ],
    documents: [
      { name: 'Limited Partnership Agreement', date: '2022-03-20', size: '4.5 MB' },
      { name: 'Private Placement Memorandum', date: '2022-03-20', size: '4.1 MB' },
      { name: 'Subscription Agreement', date: '2022-03-20', size: '1.6 MB' },
      { name: 'Side Letter Template', date: '2022-03-20', size: '920 KB' },
    ]
  },
  {
    id: 3,
    fundName: 'Venture Fund II',
    fundSize: '$150M',
    vintage: 2020,
    status: 'Harvesting',
    managementFee: {
      base: '2.0%',
      stepDown: [
        { period: 'Years 1-5', rate: '2.0%', basis: 'Committed Capital' },
        { period: 'Years 6-10', rate: '1.5%', basis: 'Invested Capital' },
        { period: 'Years 11+', rate: '1.0%', basis: 'Invested Capital' },
      ]
    },
    fundLife: {
      investment: '5 years',
      total: '10 years',
      extensions: '2x 1-year extensions available'
    },
    carry: {
      rate: '20%',
      hurdle: '8% preferred return',
      catchup: 'Full catch-up after hurdle',
      distribution: 'Deal-by-deal with clawback'
    },
    keyTerms: [
      { label: 'GP Commitment', value: '2% of fund size ($3M)' },
      { label: 'Target Portfolio', value: '20-25 companies' },
      { label: 'Check Size', value: '$3M - $10M initial' },
      { label: 'Reserved Capital', value: '50% for follow-ons' },
      { label: 'Management Company', value: 'Kaleidos Management LLC' },
      { label: 'Administrator', value: 'SS&C GlobeOp' },
    ],
    documents: [
      { name: 'Limited Partnership Agreement', date: '2020-02-10', size: '3.9 MB' },
      { name: 'Private Placement Memorandum', date: '2020-02-10', size: '3.5 MB' },
      { name: 'Subscription Agreement', date: '2020-02-10', size: '1.4 MB' },
      { name: 'Side Letter Template', date: '2020-02-10', size: '850 KB' },
    ]
  }
];

export function FundDocs() {
  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="text-gray-900 mb-2">Fund Documentation</h2>
        <p className="text-gray-600">Key fund terms, fee structures, and governing documents</p>
      </div>

      <div className="space-y-8">
        {fundDocuments.map((fund) => (
          <Card key={fund.id} className="overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="mb-2">{fund.fundName}</CardTitle>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      {fund.fundSize}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Vintage {fund.vintage}
                    </span>
                    <Badge variant={fund.status === 'Active' ? 'default' : 'secondary'}>
                      {fund.status}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-6 mb-6">
                {/* Management Fee Structure */}
                <Card className="bg-blue-50 border-blue-200">
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Percent className="w-4 h-4 text-blue-600" />
                      Management Fee Structure
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-blue-200">
                        <span className="text-sm text-gray-600">Base Rate</span>
                        <span className="text-sm text-gray-900">{fund.managementFee.base}</span>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-2">Step-Down Mechanics:</p>
                        <div className="space-y-2">
                          {fund.managementFee.stepDown.map((step, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1 flex-shrink-0" />
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-gray-900">{step.period}</span>
                                  <span className="text-gray-900">{step.rate}</span>
                                </div>
                                <p className="text-gray-500 text-xs">on {step.basis}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Fund Life */}
                <Card className="bg-purple-50 border-purple-200">
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-purple-600" />
                      Fund Life
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Investment Period</span>
                        <span className="text-sm text-gray-900">{fund.fundLife.investment}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Total Fund Life</span>
                        <span className="text-sm text-gray-900">{fund.fundLife.total}</span>
                      </div>
                      <div className="pt-2 border-t border-purple-200">
                        <p className="text-xs text-gray-600 mb-1">Extensions:</p>
                        <p className="text-xs text-gray-900">{fund.fundLife.extensions}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Carry Calculation */}
                <Card className="bg-green-50 border-green-200">
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      Carry Calculation
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Carry Rate</span>
                        <span className="text-sm text-gray-900">{fund.carry.rate}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Hurdle Rate</span>
                        <span className="text-sm text-gray-900">{fund.carry.hurdle}</span>
                      </div>
                      <div className="flex items-start justify-between">
                        <span className="text-sm text-gray-600">Catch-up</span>
                        <span className="text-sm text-gray-900 text-right">{fund.carry.catchup}</span>
                      </div>
                      <div className="pt-2 border-t border-green-200">
                        <p className="text-xs text-gray-600 mb-1">Distribution:</p>
                        <p className="text-xs text-gray-900">{fund.carry.distribution}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Key Terms */}
                <Card className="bg-orange-50 border-orange-200">
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center gap-2">
                      <FileText className="w-4 h-4 text-orange-600" />
                      Key Terms
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {fund.keyTerms.map((term, idx) => (
                        <div key={idx} className="flex items-start justify-between text-xs">
                          <span className="text-gray-600">{term.label}</span>
                          <span className="text-gray-900 text-right ml-2">{term.value}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Fund Documents */}
              <div>
                <h3 className="text-sm text-gray-900 mb-3">Fund Documents</h3>
                <div className="grid grid-cols-2 gap-3">
                  {fund.documents.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
                        <div>
                          <p className="text-sm text-gray-900">{doc.name}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(doc.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • {doc.size}
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
