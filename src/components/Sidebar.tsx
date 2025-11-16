import { LayoutDashboard, Briefcase, Wallet, Receipt, FileText, Sparkles, ChevronDown, ChevronRight, Plus, BookOpen, List, Scale, CheckCircle, BarChart3, DollarSign, TrendingUp, Building2, FileSpreadsheet, HelpCircle, Bell, MessageSquare, FolderOpen, LineChart, Layers, TrendingDown, Users, Send, Shield, Search } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
}

interface Message {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function Sidebar({ activeView, onViewChange }: SidebarProps) {
  const [portfolioExpanded, setPortfolioExpanded] = useState(false);
  const [fundsExpanded, setFundsExpanded] = useState(false);
  const [accountingExpanded, setAccountingExpanded] = useState(true);
  const [partnersExpanded, setPartnersExpanded] = useState(false);
  const [reportsExpanded, setReportsExpanded] = useState(false);
  const [analyticsExpanded, setAnalyticsExpanded] = useState(false);
  const [documentsExpanded, setDocumentsExpanded] = useState(false);
  const [chatMessages, setChatMessages] = useState<Message[]>([
    {
      id: 1,
      role: 'assistant',
      content: 'Hi! I\'m your Georgi AI assistant. How can I help you today?',
      timestamp: new Date()
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatExpanded, setChatExpanded] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'api-test', label: 'API Integration Test', icon: Search },
  ];

  const fundsItems = [
    { id: 'fund-venture-iii', label: 'Venture Fund III', icon: Wallet },
    { id: 'fund-growth-ii', label: 'Growth Fund II', icon: Wallet },
    { id: 'fund-venture-ii', label: 'Venture Fund II', icon: Wallet },
  ];

  const portfolioItems = [
    { id: 'portfolio-companies', label: 'Portfolio Companies', icon: Building2 },
    { id: 'information-requests', label: 'Information Requests', icon: HelpCircle },
    { id: 'company-updates', label: 'Company Updates', icon: Bell },
    { id: 'company-asks', label: 'Company Asks', icon: MessageSquare },
  ];

  const accountingItems = [
    { id: 'journal-entry', label: 'New Journal Entry', icon: Plus },
    { id: 'chart-of-accounts', label: 'Chart of Accounts', icon: List },
    { id: 'general-ledger', label: 'General Ledger', icon: BookOpen },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'trial-balance', label: 'Trial Balance', icon: Scale },
    { id: 'reconcile', label: 'Reconcile', icon: CheckCircle },
  ];

  const partnersItems = [
    { id: 'partners', label: 'Partners', icon: Users },
    { id: 'lp-reports', label: 'LP Reports', icon: FileText },
  ];

  const reportsItems = [
    { id: 'schedule-investments', label: 'Schedule of Investments', icon: FileSpreadsheet },
    { id: 'balance-sheet', label: 'Balance Sheet', icon: BarChart3 },
    { id: 'income-statement', label: 'Income Statement', icon: TrendingUp },
    { id: 'capital-account', label: 'Capital Account Statement', icon: DollarSign },
  ];

  const analyticsItems = [
    { id: 'waterfall-modeling', label: 'Waterfall Modeling', icon: TrendingDown },
    { id: 'scenario-modeling', label: 'Scenario Modeling', icon: Layers },
    { id: 'valuation', label: 'Valuation', icon: LineChart },
  ];

  const documentsItems = [
    { id: 'fund-docs', label: 'Fund Docs', icon: FileText },
    { id: 'investment-docs', label: 'Investment Docs', icon: FolderOpen },
  ];

  const handleChatSend = () => {
    if (chatInput.trim()) {
      const newMessage: Message = {
        id: Date.now(),
        role: 'user',
        content: chatInput,
        timestamp: new Date()
      };
      
      const userInput = chatInput.toLowerCase();
      setChatInput('');

      // Simulate AI response based on user input
      setTimeout(() => {
        let aiResponseContent = '';
        
        if (userInput.includes('metric') || userInput.includes('show')) {
          aiResponseContent = 'Your Venture Fund III shows:\n• IRR: 32.5%\n• MOIC: 2.8x\n• DPI: 1.2x\n• TVPI: 3.1x\n\nWould you like details on any specific metric?';
        } else if (userInput.includes('performance') || userInput.includes('fund')) {
          aiResponseContent = 'Fund performance is strong across the board. Venture Fund III is outperforming benchmarks with a 32.5% IRR. Growth Fund II shows stable 28.3% returns. Would you like a detailed breakdown?';
        } else if (userInput.includes('activity') || userInput.includes('recent')) {
          aiResponseContent = 'Recent activity:\n• New investment in TechFlow AI ($5M)\n• Q3 capital call completed\n• 3 portfolio updates received\n• 2 pending journal entries\n\nNeed more details on any of these?';
        } else if (userInput.includes('portfolio') || userInput.includes('companies')) {
          aiResponseContent = 'You have 6 active portfolio companies. Top performers: TechFlow AI (Series B), FinTech Pro (Growth). Would you like to see detailed metrics or updates?';
        } else if (userInput.includes('help')) {
          aiResponseContent = 'I can help you with:\n• Fund performance metrics\n• Portfolio company updates\n• Accounting guidance\n• Report generation\n• Compliance questions\n\nWhat would you like to know?';
        } else {
          aiResponseContent = 'I\'m here to help! I can provide fund metrics, portfolio insights, accounting guidance, and more. What would you like to know?';
        }

        const aiResponse: Message = {
          id: Date.now() + 1,
          role: 'assistant',
          content: aiResponseContent,
          timestamp: new Date()
        };
        
        setChatMessages(prev => [...prev, newMessage, aiResponse]);
      }, 800);
    }
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo and Branding */}
      <div className="px-6 py-3 border-b border-gray-200">
        <div>
          {/* Logo with Full Branding */}
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-white text-lg">G</span>
            </div>
            <div>
              <h1 className="text-gray-900">Georgi AI</h1>
              <p className="text-xs text-gray-500">All-in-one OS for VCs</p>
            </div>
          </div>

          {/* Client Firm Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full justify-between gap-2">
                <span className="text-sm text-gray-900 truncate">Kaleidos Ventures</span>
                <ChevronDown className="w-4 h-4 flex-shrink-0" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel>Select Client Firm</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer bg-gray-50">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span>Kaleidos Ventures</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">
                Sequoia Capital
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">
                Andreessen Horowitz
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">
                Benchmark Capital
              </DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">
                Accel Partners
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer text-blue-600">
                + Add New Client
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <Button
                key={item.id}
                variant={isActive ? 'secondary' : 'ghost'}
                className="w-full justify-start"
                onClick={() => onViewChange(item.id)}
              >
                <Icon className="w-4 h-4 mr-3" />
                {item.label}
              </Button>
            );
          })}

          {/* Funds Section */}
          <div className="pt-2">
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-900"
              onClick={() => setFundsExpanded(!fundsExpanded)}
            >
              <Wallet className="w-4 h-4 mr-3" />
              Funds
              {fundsExpanded ? (
                <ChevronDown className="w-4 h-4 ml-auto" />
              ) : (
                <ChevronRight className="w-4 h-4 ml-auto" />
              )}
            </Button>
            
            {fundsExpanded && (
              <div className="ml-4 mt-1 space-y-1">
                {fundsItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <Button
                      key={item.id}
                      variant={isActive ? 'secondary' : 'ghost'}
                      className="w-full justify-start text-sm"
                      onClick={() => onViewChange(item.id)}
                    >
                      <Icon className="w-3.5 h-3.5 mr-3" />
                      {item.label}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Portfolio Section */}
          <div className="pt-2">
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-900"
              onClick={() => setPortfolioExpanded(!portfolioExpanded)}
            >
              <Briefcase className="w-4 h-4 mr-3" />
              Portfolio
              {portfolioExpanded ? (
                <ChevronDown className="w-4 h-4 ml-auto" />
              ) : (
                <ChevronRight className="w-4 h-4 ml-auto" />
              )}
            </Button>
            
            {portfolioExpanded && (
              <div className="ml-4 mt-1 space-y-1">
                {portfolioItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <Button
                      key={item.id}
                      variant={isActive ? 'secondary' : 'ghost'}
                      className="w-full justify-start text-sm"
                      onClick={() => onViewChange(item.id)}
                    >
                      <Icon className="w-3.5 h-3.5 mr-3" />
                      {item.label}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Accounting Section */}
          <div className="pt-2">
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-900"
              onClick={() => setAccountingExpanded(!accountingExpanded)}
            >
              <Receipt className="w-4 h-4 mr-3" />
              Accounting
              {accountingExpanded ? (
                <ChevronDown className="w-4 h-4 ml-auto" />
              ) : (
                <ChevronRight className="w-4 h-4 ml-auto" />
              )}
            </Button>
            
            {accountingExpanded && (
              <div className="ml-4 mt-1 space-y-1">
                {accountingItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <Button
                      key={item.id}
                      variant={isActive ? 'secondary' : 'ghost'}
                      className="w-full justify-start text-sm"
                      onClick={() => onViewChange(item.id)}
                    >
                      <Icon className="w-3.5 h-3.5 mr-3" />
                      {item.label}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Partners Section */}
          <div className="pt-2">
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-900"
              onClick={() => setPartnersExpanded(!partnersExpanded)}
            >
              <Users className="w-4 h-4 mr-3" />
              Partners
              {partnersExpanded ? (
                <ChevronDown className="w-4 h-4 ml-auto" />
              ) : (
                <ChevronRight className="w-4 h-4 ml-auto" />
              )}
            </Button>
            
            {partnersExpanded && (
              <div className="ml-4 mt-1 space-y-1">
                {partnersItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <Button
                      key={item.id}
                      variant={isActive ? 'secondary' : 'ghost'}
                      className="w-full justify-start text-sm"
                      onClick={() => onViewChange(item.id)}
                    >
                      <Icon className="w-3.5 h-3.5 mr-3" />
                      {item.label}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Financial Reporting Section */}
          <div className="pt-2">
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-900"
              onClick={() => setReportsExpanded(!reportsExpanded)}
            >
              <FileText className="w-4 h-4 mr-3" />
              Financial Reporting
              {reportsExpanded ? (
                <ChevronDown className="w-4 h-4 ml-auto" />
              ) : (
                <ChevronRight className="w-4 h-4 ml-auto" />
              )}
            </Button>
            
            {reportsExpanded && (
              <div className="ml-4 mt-1 space-y-1">
                {reportsItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <Button
                      key={item.id}
                      variant={isActive ? 'secondary' : 'ghost'}
                      className="w-full justify-start text-sm"
                      onClick={() => onViewChange(item.id)}
                    >
                      <Icon className="w-3.5 h-3.5 mr-3" />
                      {item.label}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Analytics & Modeling Section */}
          <div className="pt-2">
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-900"
              onClick={() => setAnalyticsExpanded(!analyticsExpanded)}
            >
              <LineChart className="w-4 h-4 mr-3" />
              Analytics & Modeling
              {analyticsExpanded ? (
                <ChevronDown className="w-4 h-4 ml-auto" />
              ) : (
                <ChevronRight className="w-4 h-4 ml-auto" />
              )}
            </Button>
            
            {analyticsExpanded && (
              <div className="ml-4 mt-1 space-y-1">
                {analyticsItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <Button
                      key={item.id}
                      variant={isActive ? 'secondary' : 'ghost'}
                      className="w-full justify-start text-sm"
                      onClick={() => onViewChange(item.id)}
                    >
                      <Icon className="w-3.5 h-3.5 mr-3" />
                      {item.label}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Documents Section */}
          <div className="pt-2">
            <Button
              variant="ghost"
              className="w-full justify-start text-gray-900"
              onClick={() => setDocumentsExpanded(!documentsExpanded)}
            >
              <FolderOpen className="w-4 h-4 mr-3" />
              Documents
              {documentsExpanded ? (
                <ChevronDown className="w-4 h-4 ml-auto" />
              ) : (
                <ChevronRight className="w-4 h-4 ml-auto" />
              )}
            </Button>
            
            {documentsExpanded && (
              <div className="ml-4 mt-1 space-y-1">
                {documentsItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <Button
                      key={item.id}
                      variant={isActive ? 'secondary' : 'ghost'}
                      className="w-full justify-start text-sm"
                      onClick={() => onViewChange(item.id)}
                    >
                      <Icon className="w-3.5 h-3.5 mr-3" />
                      {item.label}
                    </Button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Compliance */}
          <div className="pt-2">
            <Button
              variant={activeView === 'compliance' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => onViewChange('compliance')}
            >
              <Shield className="w-4 h-4 mr-3" />
              Compliance
            </Button>
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border border-blue-100 overflow-hidden">
          {/* Chat Header */}
          <div 
            className="p-3 flex items-center justify-between cursor-pointer hover:bg-blue-100/50 transition-colors"
            onClick={() => setChatExpanded(!chatExpanded)}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <p className="text-sm text-gray-900">AI Assistant</p>
            </div>
            {chatExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-600" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-600" />
            )}
          </div>

          {/* Chat Messages */}
          {chatExpanded && (
            <div className="border-t border-blue-200">
              <div className="p-3 space-y-2 max-h-64 overflow-y-auto bg-white">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-2 rounded-lg text-xs ${
                      msg.role === 'user' 
                        ? 'bg-blue-100 border border-blue-200 ml-4' 
                        : 'bg-purple-50 border border-purple-200 mr-4'
                    }`}
                  >
                    <div className="flex items-center gap-1 mb-1">
                      {msg.role === 'assistant' && (
                        <Sparkles className="w-2.5 h-2.5 text-purple-600" />
                      )}
                      <p className="text-xs text-gray-900">
                        {msg.role === 'user' ? 'You' : 'Georgi AI'}
                      </p>
                    </div>
                    <p className="text-xs text-gray-800 whitespace-pre-line leading-relaxed">{msg.content}</p>
                  </div>
                ))}
              </div>
              
              {/* Chat Input */}
              <div className="p-3 bg-white border-t border-blue-200">
                <div className="flex items-center gap-2">
                  <Input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleChatSend();
                      }
                    }}
                    placeholder="Ask me anything..."
                    className="flex-1 h-8 text-xs bg-white"
                  />
                  <Button
                    variant="default"
                    size="sm"
                    onClick={handleChatSend}
                    className="h-8 w-8 p-0 bg-blue-600 hover:bg-blue-700"
                  >
                    <Send className="w-3 h-3" />
                  </Button>
                </div>
                
                {/* Quick Questions */}
                <div className="flex flex-wrap gap-1 mt-2">
                  {[
                    'Show metrics',
                    'Fund performance',
                    'Recent activity'
                  ].map((question) => (
                    <Badge
                      key={question}
                      variant="outline"
                      className="cursor-pointer hover:bg-blue-100 transition-colors text-xs px-2 py-0.5"
                      onClick={() => {
                        setChatInput(question);
                      }}
                    >
                      {question}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}