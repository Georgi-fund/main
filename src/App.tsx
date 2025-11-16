import { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { FundDocs } from './components/FundDocs';
import { InvestmentDocs } from './components/InvestmentDocs';
import { FundDashboard } from './components/FundDashboard';
import { PortfolioCompanies } from './components/PortfolioCompanies';
import { ScheduleOfInvestments } from './components/ScheduleOfInvestments';
import { InformationRequests } from './components/InformationRequests';
import { CompanyUpdates } from './components/CompanyUpdates';
import { CompanyAsks } from './components/CompanyAsks';
import { Transactions } from './components/Transactions';
import { Partners } from './components/Partners';
import { LPReports } from './components/LPReports';
import { BalanceSheet } from './components/BalanceSheet';
import { IncomeStatement } from './components/IncomeStatement';
import { CapitalAccountStatement } from './components/CapitalAccountStatement';
import { WaterfallModeling } from './components/WaterfallModeling';
import { ScenarioModeling } from './components/ScenarioModeling';
import { Valuation } from './components/Valuation';
import { NewJournalEntry } from './components/NewJournalEntry';
import { ChartOfAccounts } from './components/ChartOfAccounts';
import { GeneralLedger } from './components/GeneralLedger';
import { TrialBalance } from './components/TrialBalance';
import { Reconcile } from './components/Reconcile';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Compliance } from './components/Compliance';
import { APIIntegrationTest } from './components/APIIntegrationTest';
import { AccountingProvider } from './lib/AccountingContext';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'api-test':
        return <APIIntegrationTest />;
      case 'fund-docs':
        return <FundDocs />;
      case 'investment-docs':
        return <InvestmentDocs />;
      case 'fund-venture-iii':
        return <FundDashboard fundId="venture-iii" />;
      case 'fund-growth-ii':
        return <FundDashboard fundId="growth-ii" />;
      case 'fund-venture-ii':
        return <FundDashboard fundId="venture-ii" />;
      case 'portfolio-companies':
        return <PortfolioCompanies />;
      case 'schedule-investments':
        return <ScheduleOfInvestments />;
      case 'information-requests':
        return <InformationRequests />;
      case 'company-updates':
        return <CompanyUpdates />;
      case 'company-asks':
        return <CompanyAsks />;
      case 'transactions':
        return <Transactions />;
      case 'partners':
        return <Partners />;
      case 'lp-reports':
        return <LPReports />;
      case 'balance-sheet':
        return <BalanceSheet />;
      case 'income-statement':
        return <IncomeStatement />;
      case 'capital-account':
        return <CapitalAccountStatement />;
      case 'waterfall-modeling':
        return <WaterfallModeling />;
      case 'scenario-modeling':
        return <ScenarioModeling />;
      case 'valuation':
        return <Valuation />;
      case 'journal-entry':
        return <NewJournalEntry />;
      case 'chart-of-accounts':
        return <ChartOfAccounts />;
      case 'general-ledger':
        return <GeneralLedger />;
      case 'trial-balance':
        return <TrialBalance />;
      case 'reconcile':
        return <Reconcile />;
      case 'compliance':
        return <Compliance />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <AccountingProvider>
      <div className="flex h-screen bg-gray-50">
        <Sidebar activeView={activeView} onViewChange={setActiveView} />
        <main className="flex-1 overflow-auto">
          <Header />
          {renderView()}
        </main>
      </div>
    </AccountingProvider>
  );
}