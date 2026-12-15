import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { tx } from '../../i18n/translations';
import { useRestaurant } from '../../store/RestaurantContext';
import { AuditTab } from './Reports/AuditTab';
import { DailyStatsTab } from './Reports/DailyStatsTab';
import { OlapTab } from './Reports/OlapTab';
import { ScheduleTab } from './Reports/ScheduleTab';
import { ShiftTab } from './Reports/ShiftTab';
import { StaffAccountsTab } from './Reports/StaffAccountsTab';

export const ReportsModule: React.FC = () => {
  const { lang, activeTab, currentStaff } = useRestaurant();

  if (
    !currentStaff.permissions.canCloseShift &&
    !currentStaff.permissions.canViewFinancials &&
    !currentStaff.permissions.canManageAccounts
  ) {
    return (
      <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ShieldAlert size={20} color="var(--warning)" />
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>
            {lang === 'ru'
              ? 'Доступ к отчётам и персоналу ограничен ролью'
              : 'Отчётторго кирүү чектелген'}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
            {lang === 'ru'
              ? `Текущий профиль «${currentStaff.name}» (${tx(currentStaff.role, lang)}) не имеет доступа к кассовым отчётам и управлению аккаунтами.`
              : `Учурдагы профиль (${tx(currentStaff.role, lang)}) отчётторго кире албайт.`}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'shift') return <ShiftTab />;
  if (activeTab === 'olap') return <OlapTab />;
  if (activeTab === 'daily') return <DailyStatsTab />;
  if (activeTab === 'audit') return <AuditTab />;
  if (activeTab === 'schedule') return <ScheduleTab />;
  return <StaffAccountsTab />;
};
