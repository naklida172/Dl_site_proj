import React, { useEffect } from 'react';
import { ShieldAlert } from 'lucide-react';
import { AppShell } from './components/Layout/AppShell';
import { AccountManagerModule } from './components/Modules/AccountManagerModule';
import { ContentModule } from './components/Modules/ContentModule';
import { DashboardModule } from './components/Modules/DashboardModule';
import { FinanceModule } from './components/Modules/FinanceModule';
import { ModerationModule } from './components/Modules/ModerationModule';
import { RfqModule } from './components/Modules/RfqModule';
import { SupportModule } from './components/Modules/SupportModule';
import { SystemModule } from './components/Modules/SystemModule';
import { UsersModule } from './components/Modules/UsersModule';
import { AppDataProvider, useAppData } from './store/AppDataContext';
import { getAccess } from './utils/crmUtils';

const ActiveModuleView: React.FC = () => {
  const { activeModule, lang, currentStaff } = useAppData();

  useEffect(() => {
    document.title = lang === 'ru' ? 'admin.mebel.kg — CRM' : 'admin.mebel.kg — CRM (КЫР)';
    document.documentElement.lang = lang;
  }, [lang]);

  if (getAccess(currentStaff.role, activeModule) === 'none') {
    return (
      <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ShieldAlert size={20} />
        <div>
          <strong>{lang === 'ru' ? 'Раздел недоступен для текущей роли' : 'Бул бөлүмгө кирүү укугу жок'}</strong>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
            {lang === 'ru'
              ? 'Согласно матрице прав (Раздел 1 ТЗ), эта секция скрыта для выбранной учётной записи.'
              : 'Укуктар матрицасына ылайык бул бөлүм жабык.'}
          </div>
        </div>
      </div>
    );
  }

  switch (activeModule) {
    case 'dashboard':
      return <DashboardModule />;
    case 'moderation':
      return <ModerationModule />;
    case 'users':
      return <UsersModule />;
    case 'rfq':
      return <RfqModule />;
    case 'finance':
      return <FinanceModule />;
    case 'support':
      return <SupportModule />;
    case 'account_mgr':
      return <AccountManagerModule />;
    case 'content':
      return <ContentModule />;
    case 'system':
      return <SystemModule />;
  }
};

export const App: React.FC = () => {
  return (
    <AppDataProvider>
      <AppShell>
        <ActiveModuleView />
      </AppShell>
    </AppDataProvider>
  );
};

export default App;
