import React, { useEffect, useState } from 'react';
import {
  Bell,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  LayoutTemplate,
  LifeBuoy,
  Lock,
  Menu,
  MoreHorizontal,
  Search,
  Settings2,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import { MODULES, UI, tx } from '../../i18n/translations';
import { useAppData } from '../../store/AppDataContext';
import { ModuleId } from '../../types';
import { getAccess } from '../../utils/crmUtils';
import { Modal } from './Modal';
import { ToastStack } from './Toast';

const ICON_MAP: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard size={16} strokeWidth={1.8} />,
  ShieldCheck: <ShieldCheck size={16} strokeWidth={1.8} />,
  Users: <Users size={16} strokeWidth={1.8} />,
  FileSpreadsheet: <FileSpreadsheet size={16} strokeWidth={1.8} />,
  Wallet: <Wallet size={16} strokeWidth={1.8} />,
  LifeBuoy: <LifeBuoy size={16} strokeWidth={1.8} />,
  Briefcase: <Briefcase size={16} strokeWidth={1.8} />,
  LayoutTemplate: <LayoutTemplate size={16} strokeWidth={1.8} />,
  Settings2: <Settings2 size={16} strokeWidth={1.8} />,
};

const BOTTOM_NAV_IDS: ModuleId[] = ['dashboard', 'moderation', 'users', 'rfq'];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    lang,
    setLang,
    activeModule,
    setActiveModule,
    activeTab,
    setActiveTab,
    sidebarOpen,
    setSidebarOpen,
    searchQuery,
    setSearchQuery,
    staff,
    currentStaff,
    switchStaff,
    moderationQueue,
    users,
    rfqs,
    disputes,
    financeOps,
    tickets,
    amTasks,
    banners,
    auditLogs,
    notify,
  } = useAppData();

  const [moreOpen, setMoreOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  const allowedModules = MODULES.filter((m) => getAccess(currentStaff.role, m.id) !== 'none');
  const currentModuleDef = allowedModules.find((m) => m.id === activeModule) ?? allowedModules[0] ?? MODULES[0];
  const bottomNavMods = BOTTOM_NAV_IDS.map((id) => allowedModules.find((m) => m.id === id)!).filter(Boolean);
  const moreMods = allowedModules.filter((m) => !BOTTOM_NAV_IDS.includes(m.id));

  const pendingRefundsCount = financeOps.filter((f) => f.status === 'pending_admin').length;
  const openTicketsCount = tickets.filter((t) => t.status !== 'resolved').length;
  const urgentAlertCount =
    moderationQueue.filter((m) => m.slaMinutesLeft <= 20).length +
    pendingRefundsCount +
    tickets.filter((t) => t.overdue).length;

  const getBadgeCount = (id: ModuleId): number => {
    switch (id) {
      case 'dashboard':
        return 0;
      case 'moderation':
        return moderationQueue.length;
      case 'users':
        return users.filter((u) => u.status === 'pending_verify').length;
      case 'rfq':
        return rfqs.filter((r) => r.suspicious).length + disputes.filter((d) => d.status === 'open').length;
      case 'finance':
        return pendingRefundsCount;
      case 'support':
        return openTicketsCount;
      case 'account_mgr':
        return amTasks.filter((t) => !t.done).length;
      case 'content':
        return banners.filter((b) => b.active).length;
      case 'system':
        return auditLogs.length;
    }
  };

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  const isMoreModuleActive = !BOTTOM_NAV_IDS.includes(activeModule);
  const showMobileSearch = mobileSearchOpen || searchQuery.length > 0;

  const handleSelectModule = (id: ModuleId, tabId?: string) => {
    setActiveModule(id, tabId);
    setMoreOpen(false);
    setMobileSearchOpen(false);
  };

  const handleInstallClick = async () => {
    const accepted = await promptInstall();
    if (accepted) {
      setMoreOpen(false);
      notify(lang === 'ru' ? 'Приложение установлено на устройство' : 'Тиркеме түзмөккө орнотулду');
    }
  };

  const roleBadgeLabel =
    currentStaff.role === 'admin'
      ? lang === 'ru'
        ? 'Админ'
        : 'Админ'
      : currentStaff.role === 'financier'
      ? lang === 'ru'
        ? 'Финансист'
        : 'Финансист'
      : 'AM';

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className={`topbar-anchor ${sidebarOpen ? 'open' : 'closed'}`}>
          <button
            type="button"
            className="anchor-burger"
            onClick={toggleSidebar}
            title={sidebarOpen ? (lang === 'ru' ? 'Свернуть меню' : 'Менюну жыйноо') : (lang === 'ru' ? 'Открыть меню' : 'Менюну ачуу')}
            aria-label="Toggle sidebar"
          >
            <Menu size={17} strokeWidth={1.9} />
          </button>

          <span className="anchor-divider" />

          <button type="button" className="anchor-brand anchor-brand-desktop" onClick={toggleSidebar}>
            <span className="anchor-brand-text">
              <span className="anchor-logo-box">M</span>
              <span>mebel.kg</span>
            </span>
            <span className="anchor-chevron">
              {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </span>
          </button>

          <div className="mobile-only-flex" style={{ alignItems: 'center', gap: 8, minWidth: 0 }}>
            <span className="anchor-logo-box">M</span>
            <span className="mobile-header-title">{tx(currentModuleDef.label, lang)}</span>
          </div>
        </div>

        <nav className="topbar-tabs-wrap" aria-label="Module options">
          {currentModuleDef.tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`topbar-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tx(tab.label, lang)}
            </button>
          ))}
        </nav>

        <div className="topbar-utils">
          <span className="sync-pill desktop-only-flex" title={tx(UI.common.syncNote, lang)}>
            <span className="sync-dot" />
            admin.mebel.kg
          </span>

          <button
            type="button"
            className={`icon-btn mobile-only-flex ${showMobileSearch ? 'active' : ''}`}
            aria-label={tx(UI.mobile.search, lang)}
            onClick={() => {
              if (showMobileSearch) {
                setSearchQuery('');
                setMobileSearchOpen(false);
              } else {
                setMobileSearchOpen(true);
              }
            }}
          >
            {showMobileSearch ? <X size={15} /> : <Search size={15} />}
          </button>

          <div className="topbar-search desktop-only-flex">
            <Search size={14} className="topbar-search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tx(UI.common.searchPlaceholder, lang)}
            />
            {searchQuery && (
              <button
                type="button"
                className="topbar-search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="lang-switch desktop-only-flex" role="group" aria-label="Language switcher">
            <button type="button" className={`lang-btn ${lang === 'ru' ? 'active' : ''}`} onClick={() => setLang('ru')}>
              RU
            </button>
            <button type="button" className={`lang-btn ${lang === 'ky' ? 'active' : ''}`} onClick={() => setLang('ky')}>
              КЫР
            </button>
          </div>

          {getAccess(currentStaff.role, 'moderation') !== 'none' && (
            <button
              type="button"
              className="icon-btn"
              title={lang === 'ru' ? 'Срочные сигналы (SLA / Возвраты / Просрочки)' : 'Ыкчам эскертүүлөр'}
              onClick={() =>
                handleSelectModule(
                  pendingRefundsCount > 0 && currentStaff.role === 'admin' ? 'finance' : 'moderation',
                  pendingRefundsCount > 0 && currentStaff.role === 'admin' ? 'manual_ops' : 'queue'
                )
              }
            >
              <Bell size={15} />
              {urgentAlertCount > 0 && <span className="notif-badge">{urgentAlertCount}</span>}
            </button>
          )}

          <button
            type="button"
            className="staff-switch-btn desktop-only-flex"
            onClick={() => setRoleModalOpen(true)}
            title={lang === 'ru' ? 'Переключить сотрудника / роль RBAC' : 'Ролду алмаштыруу'}
          >
            <span className="avatar-pill">{currentStaff.initials}</span>
            <span style={{ fontSize: 12, fontWeight: 600 }}>{roleBadgeLabel}</span>
          </button>
        </div>
      </header>

      {showMobileSearch && (
        <div className="mobile-search-bar">
          <Search size={15} className="mobile-search-icon" />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tx(UI.common.searchPlaceholder, lang)}
          />
          {searchQuery && (
            <button
              type="button"
              className="mobile-search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>
      )}

      <div className="shell-body">
        <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <nav className="sidebar-nav" aria-label="Main modules">
            {allowedModules.map((mod) => {
              const count = getBadgeCount(mod.id);
              const isActive = activeModule === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  className={`sidebar-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleSelectModule(mod.id)}
                >
                  <span className="sidebar-item-left">
                    {ICON_MAP[mod.icon]}
                    <span className="sidebar-item-label">{tx(mod.label, lang)}</span>
                  </span>
                  {count > 0 && <span className="sidebar-count">{count}</span>}
                </button>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <span>{tx(UI.common.syncNote, lang)}</span>
            <span>ТЗ v1.0</span>
          </div>
        </aside>

        <main className="main-content">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {bottomNavMods.map((mod) => {
          const count = getBadgeCount(mod.id);
          const isActive = !moreOpen && activeModule === mod.id;
          return (
            <button
              key={mod.id}
              type="button"
              className={`mobile-nav-btn ${isActive ? 'active' : ''}`}
              onClick={() => handleSelectModule(mod.id)}
            >
              <span className="mobile-nav-icon-wrap">
                {ICON_MAP[mod.icon]}
                {count > 0 && <span className="mobile-nav-badge">{count}</span>}
              </span>
              <span className="mobile-nav-label">{tx(mod.shortLabel ?? mod.label, lang)}</span>
            </button>
          );
        })}

        <button
          type="button"
          className={`mobile-nav-btn ${moreOpen || isMoreModuleActive ? 'active' : ''}`}
          onClick={() => setMoreOpen((p) => !p)}
        >
          <span className="mobile-nav-icon-wrap">
            <MoreHorizontal size={18} strokeWidth={1.9} />
            {pendingRefundsCount + openTicketsCount > 0 && (
              <span className="mobile-nav-badge">{pendingRefundsCount + openTicketsCount}</span>
            )}
          </span>
          <span className="mobile-nav-label">{tx(UI.mobile.more, lang)}</span>
        </button>
      </nav>

      {/* Mobile More Sheet */}
      {moreOpen && (
        <div className="mobile-more-backdrop" onClick={() => setMoreOpen(false)}>
          <div
            className="mobile-more-sheet"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={tx(UI.mobile.allModules, lang)}
          >
            <div className="modal-sheet-handle" aria-hidden="true" />
            <div className="mobile-more-head">
              <div className="anchor-brand-text">
                <span className="anchor-logo-box">M</span>
                <span>admin.mebel.kg</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="mobile-user-chip"
                  onClick={() => {
                    setMoreOpen(false);
                    setRoleModalOpen(true);
                  }}
                >
                  <span className="avatar-pill" style={{ width: 24, height: 24, fontSize: 10 }}>{currentStaff.initials}</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{roleBadgeLabel}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-icon"
                  onClick={() => setMoreOpen(false)}
                  aria-label={tx(UI.common.close, lang)}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="mobile-more-body">
              <div className="mobile-more-section-label">{tx(UI.mobile.quickSettings, lang)}</div>
              <div className="mobile-more-controls">
                <button
                  type="button"
                  className="workday-chip"
                  onClick={() => {
                    setMoreOpen(false);
                    setRoleModalOpen(true);
                  }}
                >
                  <span className="workday-dot-row">
                    <span className="workday-dot" />
                    <span>
                      {currentStaff.name} · {tx(UI.roles[currentStaff.role], lang)}
                    </span>
                  </span>
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>2FA {currentStaff.twoFaEnabled ? 'ON' : 'OFF'}</span>
                </button>

                <div className="mobile-more-actions-row">
                  <div className="lang-switch" role="group" aria-label="Language switcher">
                    <button type="button" className={`lang-btn ${lang === 'ru' ? 'active' : ''}`} onClick={() => setLang('ru')}>
                      RU
                    </button>
                    <button type="button" className={`lang-btn ${lang === 'ky' ? 'active' : ''}`} onClick={() => setLang('ky')}>
                      КЫР
                    </button>
                  </div>

                  {canInstall && !isInstalled && (
                    <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={handleInstallClick}>
                      <Download size={15} />
                      {tx(UI.mobile.installApp, lang)}
                    </button>
                  )}
                </div>
              </div>

              <div className="mobile-more-section-label" style={{ marginTop: 14 }}>
                {tx(UI.mobile.allModules, lang)}
              </div>
              <div className="mobile-more-grid">
                {moreMods.map((mod) => {
                  const count = getBadgeCount(mod.id);
                  const isActive = activeModule === mod.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      className={`mobile-more-tile ${isActive ? 'active' : ''}`}
                      onClick={() => handleSelectModule(mod.id)}
                    >
                      <div className="mobile-more-tile-top">
                        <span>{ICON_MAP[mod.icon]}</span>
                        {count > 0 && <span className={`badge ${isActive ? 'badge-dark' : ''}`}>{count}</span>}
                      </div>
                      <span className="mobile-more-tile-label">{tx(mod.label, lang)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RBAC Role Switcher Modal */}
      <Modal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title={lang === 'ru' ? 'Профиль сотрудника и права RBAC (FR-CRM-01)' : 'Кызматкер профили жана RBAC укуктары'}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setRoleModalOpen(false)}>
            {tx(UI.common.close, lang)}
          </button>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
            {lang === 'ru'
              ? 'Переключите учётную запись для проверки матрицы прав раздела 1 ТЗ (Админ, Финансист, Аккаунт-менеджер):'
              : 'ТЗнын 1-бөлүмүндөгү укуктар матрицасын текшерүү үчүн профилди тандаңыз:'}
          </div>

          {staff.map((st) => {
            const active = st.id === currentStaff.id;
            return (
              <button
                key={st.id}
                type="button"
                disabled={!st.active}
                className={`role-card ${active ? 'active' : ''}`}
                onClick={() => {
                  switchStaff(st.id);
                  setRoleModalOpen(false);
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="avatar-pill">{st.initials}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{st.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {tx(UI.roles[st.role], lang)} · IP: {st.allowedIp}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="badge">
                    <Lock size={11} /> 2FA {st.twoFaEnabled ? 'ON' : 'OFF'}
                  </span>
                  {active && <span className="badge badge-dark">{lang === 'ru' ? 'Активен' : 'Активдүү'}</span>}
                  {!st.active && <span className="badge">{lang === 'ru' ? 'Отключён' : 'Өчүрүлгөн'}</span>}
                </div>
              </button>
            );
          })}
        </div>
      </Modal>

      <ToastStack />
    </div>
  );
};
