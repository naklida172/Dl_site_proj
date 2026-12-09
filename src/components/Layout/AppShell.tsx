import React, { useEffect, useState } from 'react';
import {
  Bell,
  Briefcase,
  CalendarClock,
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Download,
  Megaphone,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Package,
  Search,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import { MODULES, UI, tx } from '../../i18n/translations';
import { useAppData } from '../../store/AppDataContext';
import { ModuleId } from '../../types';
import { ToastStack } from './Toast';

const ICON_MAP: Record<string, React.ReactNode> = {
  Briefcase: <Briefcase size={16} strokeWidth={1.8} />,
  MessageSquare: <MessageSquare size={16} strokeWidth={1.8} />,
  CalendarDays: <CalendarDays size={16} strokeWidth={1.8} />,
  CheckSquare: <CheckSquare size={16} strokeWidth={1.8} />,
  CalendarClock: <CalendarClock size={16} strokeWidth={1.8} />,
  Package: <Package size={16} strokeWidth={1.8} />,
  Megaphone: <Megaphone size={16} strokeWidth={1.8} />,
  Workflow: <Workflow size={16} strokeWidth={1.8} />,
  Users: <Users size={16} strokeWidth={1.8} />,
};

const BOTTOM_NAV_IDS: ModuleId[] = ['crm', 'messenger', 'tasks', 'calendar'];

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
    chats,
    events,
    tasks,
    deals,
    bookings,
    warehouseDocs,
    campaigns,
    robots,
    employees,
    notifications,
    workdayActive,
    workdayStart,
    notify,
  } = useAppData();

  const [moreOpen, setMoreOpen] = useState(false);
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

  const currentModuleDef = MODULES.find((m) => m.id === activeModule) ?? MODULES[0];
  const bottomNavMods = BOTTOM_NAV_IDS.map((id) => MODULES.find((m) => m.id === id)!).filter(Boolean);
  const moreMods = MODULES.filter((m) => !BOTTOM_NAV_IDS.includes(m.id));
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const getBadgeCount = (id: ModuleId): number => {
    switch (id) {
      case 'messenger':
        return chats.reduce((acc, c) => acc + c.unread, 0);
      case 'calendar':
        return events.length;
      case 'tasks':
        return tasks.filter((t) => t.stage !== 'done').length;
      case 'crm':
        return deals.length;
      case 'booking':
        return bookings.length;
      case 'warehouse':
        return warehouseDocs.length;
      case 'marketing':
        return campaigns.length;
      case 'automation':
        return robots.filter((r) => r.enabled).length;
      case 'employees':
        return employees.length;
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

  return (
    <div className="app-shell">
      {/* Top Panel */}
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
              <span className="anchor-logo-box">24</span>
              <span>CRM</span>
            </span>
            <span className="anchor-chevron">
              {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
            </span>
          </button>

          <div className="mobile-only-flex" style={{ alignItems: 'center', gap: 8, minWidth: 0 }}>
            <span className="anchor-logo-box">24</span>
            <span className="mobile-header-title">{tx(currentModuleDef.label, lang)}</span>
          </div>
        </div>

        {/* Unique Top-Panel Options for Active Module */}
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

        {/* Right Utility Cluster */}
        <div className="topbar-utils">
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
            <button
              type="button"
              className={`lang-btn ${lang === 'ru' ? 'active' : ''}`}
              onClick={() => setLang('ru')}
            >
              RU
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === 'ky' ? 'active' : ''}`}
              onClick={() => setLang('ky')}
            >
              КЫР
            </button>
          </div>

          <button
            type="button"
            className="icon-btn"
            title={lang === 'ru' ? 'Уведомления' : 'Билдирмелер'}
            onClick={() => handleSelectModule('messenger', 'notifications')}
          >
            <Bell size={15} />
            {unreadNotifs > 0 && <span className="notif-badge">{unreadNotifs}</span>}
          </button>

          <div className="avatar-pill desktop-only-flex" title="Азамат Беков">
            АБ
          </div>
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

      {/* Body: Collapsible Left Side Panel + Main Content */}
      <div className="shell-body">
        <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <nav className="sidebar-nav" aria-label="Main modules">
            {MODULES.map((mod) => {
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
                  <span className="sidebar-count">{count}</span>
                </button>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <span>{tx(UI.common.prototypeNote, lang)}</span>
            <span>v1.0</span>
          </div>
        </aside>

        <main className="main-content">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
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
            {unreadNotifs > 0 && <span className="mobile-nav-badge">{unreadNotifs}</span>}
          </span>
          <span className="mobile-nav-label">{tx(UI.mobile.more, lang)}</span>
        </button>
      </nav>

      {/* Mobile "More" Slide-Up Sheet */}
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
                <span className="anchor-logo-box">24</span>
                <span>CRM</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="mobile-user-chip">
                  <span className="avatar-pill" style={{ width: 26, height: 26, fontSize: 10.5 }}>АБ</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>Азамат Беков</span>
                </div>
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
                  onClick={() => handleSelectModule('employees', 'timetrack')}
                >
                  <span className="workday-dot-row">
                    <span className={`workday-dot ${workdayActive ? '' : 'closed'}`} />
                    <span>
                      {workdayActive
                        ? lang === 'ru'
                          ? `Рабочий день с ${workdayStart}`
                          : `Жумуш күнү ${workdayStart} бери`
                        : lang === 'ru'
                        ? 'Рабочий день завершён'
                        : 'Жумуш күнү аяктады'}
                    </span>
                  </span>
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{tx(UI.common.prototypeNote, lang)}</span>
                </button>

                <div className="mobile-more-actions-row">
                  <div className="lang-switch" role="group" aria-label="Language switcher">
                    <button
                      type="button"
                      className={`lang-btn ${lang === 'ru' ? 'active' : ''}`}
                      onClick={() => setLang('ru')}
                    >
                      RU
                    </button>
                    <button
                      type="button"
                      className={`lang-btn ${lang === 'ky' ? 'active' : ''}`}
                      onClick={() => setLang('ky')}
                    >
                      КЫР
                    </button>
                  </div>

                  {canInstall && !isInstalled && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ flex: 1 }}
                      onClick={handleInstallClick}
                    >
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
                        <span className={`badge ${isActive ? 'badge-dark' : ''}`}>{count}</span>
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

      <ToastStack />
    </div>
  );
};
