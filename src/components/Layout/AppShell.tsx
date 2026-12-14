import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  Bike,
  BookOpen,
  Boxes,
  ChefHat,
  Download,
  HeartHandshake,
  LayoutGrid,
  MessageSquare,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Receipt,
  Search,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import { RESTAURANT_MODULES, UI, tx } from '../../i18n/translations';
import { useRestaurant } from '../../store/RestaurantContext';
import { RestaurantModuleId, StaffRoleKey } from '../../types';
import { Modal } from './Modal';
import { ToastStack } from './Toast';

function isModuleAllowed(roleKey: StaffRoleKey, modId: RestaurantModuleId): boolean {
  switch (roleKey) {
    case 'admin':
      return true;
    case 'head_chef':
      return modId !== 'delivery' && modId !== 'guests';
    case 'waiter':
      return ['floor', 'pos', 'kitchen', 'delivery', 'comms', 'menu'].includes(modId);
    case 'bakery_cook':
      return ['kitchen', 'inventory', 'comms', 'operations'].includes(modId);
  }
}

const ICON_MAP: Record<string, React.ReactNode> = {
  LayoutGrid: <LayoutGrid size={17} strokeWidth={1.8} />,
  Receipt: <Receipt size={17} strokeWidth={1.8} />,
  ChefHat: <ChefHat size={17} strokeWidth={1.8} />,
  Bike: <Bike size={17} strokeWidth={1.8} />,
  MessageSquare: <MessageSquare size={17} strokeWidth={1.8} />,
  BookOpen: <BookOpen size={17} strokeWidth={1.8} />,
  Boxes: <Boxes size={17} strokeWidth={1.8} />,
  HeartHandshake: <HeartHandshake size={17} strokeWidth={1.8} />,
  SlidersHorizontal: <SlidersHorizontal size={17} strokeWidth={1.8} />,
  BarChart3: <BarChart3 size={17} strokeWidth={1.8} />,
};

const BOTTOM_NAV_IDS: RestaurantModuleId[] = ['floor', 'pos', 'kitchen', 'delivery'];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    lang,
    setLang,
    activeModule,
    setActiveModule,
    activeTab,
    setActiveTab,
    railCollapsed,
    setRailCollapsed,
    searchQuery,
    setSearchQuery,
    tables,
    orders,
    kitchenTickets,
    deliveryOrders,
    shiftChats,
    guestInbox,
    alerts,
    dishes,
    ingredients,
    guests,
    checklists,
    cashShift,
    staff,
    currentStaff,
    switchStaff,
    activeBakeryOperator,
    setActiveBakeryOperator,
    hardwareSettings,
    updateHardwareSettings,
    createFastOrder,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const [moreOpen, setMoreOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

  useEffect(() => {
    if (!isModuleAllowed(currentStaff.roleKey, activeModule)) {
      const firstAllowed = RESTAURANT_MODULES.find((m) => isModuleAllowed(currentStaff.roleKey, m.id));
      if (firstAllowed) setActiveModule(firstAllowed.id);
    }
  }, [currentStaff.roleKey, activeModule, setActiveModule]);

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  const allowedModules = RESTAURANT_MODULES.filter((m) => isModuleAllowed(currentStaff.roleKey, m.id));
  const currentMod = allowedModules.find((m) => m.id === activeModule) ?? allowedModules[0] ?? RESTAURANT_MODULES[0];
  const frontMods = allowedModules.filter((m) => m.group === 'front');
  const backMods = allowedModules.filter((m) => m.group === 'back');
  const bottomNavMods = BOTTOM_NAV_IDS.map((id) => allowedModules.find((m) => m.id === id)).filter(
    (m): m is NonNullable<typeof m> => Boolean(m)
  );
  const effectiveBottomMods = bottomNavMods.length > 0 ? bottomNavMods : allowedModules.slice(0, 4);
  const moreMods = allowedModules.filter((m) => !effectiveBottomMods.some((b) => b.id === m.id));
  const unreadAlerts = alerts.filter((a) => !a.read).length;
  const activeDisplayName =
    currentStaff.roleKey === 'bakery_cook' ? activeBakeryOperator : currentStaff.name;

  const getModuleCount = (id: RestaurantModuleId): number | undefined => {
    switch (id) {
      case 'floor':
        return tables.filter((t) => t.status === 'occupied' || t.status === 'precheck').length;
      case 'pos':
        return orders.length;
      case 'kitchen':
        return kitchenTickets.filter((k) => k.status !== 'served').length;
      case 'delivery':
        return deliveryOrders.filter((d) => d.status !== 'delivered' && d.status !== 'cancelled').length;
      case 'comms':
        return (
          shiftChats.reduce((s, c) => s + c.unread, 0) +
          guestInbox.filter((g) => g.status === 'new').length
        );
      case 'menu':
        return dishes.length;
      case 'inventory':
        return ingredients.filter((i) => i.inStock < i.minStock).length || undefined;
      case 'guests':
        return guests.length;
      case 'operations':
        return checklists.filter((c) => !c.done).length || undefined;
      case 'reports':
        return undefined;
    }
  };

  const moreBadgeCount = (isModuleAllowed(currentStaff.roleKey, 'comms') ? (getModuleCount('comms') ?? 0) : 0) + unreadAlerts;
  const isMoreModuleActive = !effectiveBottomMods.some((b) => b.id === activeModule);
  const showMobileSearch = mobileSearchOpen || searchQuery.length > 0;

  const handleSelectModule = (id: RestaurantModuleId, tabId?: string) => {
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
    <div className="rcrm-shell">
      <aside className={`rcrm-rail ${railCollapsed ? 'collapsed' : ''}`}>
        <div className="rail-brand">
          {!railCollapsed && (
            <div className="brand-mark-wrap">
              <span className="brand-emblem">R</span>
              <div className="brand-titles">
                <span className="brand-title">Restaurant CRM</span>
                <span className="brand-sub">{tx(UI.common.brandSub, lang)}</span>
              </div>
            </div>
          )}
          <button
            type="button"
            className="rail-toggle-btn"
            onClick={() => setRailCollapsed((p) => !p)}
            title={railCollapsed ? 'Развернуть панель' : 'Свернуть панель'}
            aria-label="Toggle navigation rail"
          >
            {railCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
        </div>

        <div className="rail-scroll">
          {frontMods.length > 0 && (
            <div>
              {!railCollapsed && <div className="rail-group-label">{tx(UI.groups.front, lang)}</div>}
              <div className="rail-nav-list">
                {frontMods.map((mod) => {
                  const count = getModuleCount(mod.id);
                  const isActive = activeModule === mod.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      className={`rail-item ${isActive ? 'active' : ''}`}
                      title={tx(mod.label, lang)}
                      onClick={() => handleSelectModule(mod.id)}
                    >
                      <span className="rail-item-left">
                        {ICON_MAP[mod.icon]}
                        {!railCollapsed && <span>{tx(mod.label, lang)}</span>}
                      </span>
                      {!railCollapsed && count !== undefined && <span className="rail-item-badge">{count}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {backMods.length > 0 && (
            <div>
              {!railCollapsed && <div className="rail-group-label">{tx(UI.groups.back, lang)}</div>}
              <div className="rail-nav-list">
                {backMods.map((mod) => {
                  const count = getModuleCount(mod.id);
                  const isActive = activeModule === mod.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      className={`rail-item ${isActive ? 'active' : ''}`}
                      title={tx(mod.label, lang)}
                      onClick={() => handleSelectModule(mod.id)}
                    >
                      <span className="rail-item-left">
                        {ICON_MAP[mod.icon]}
                        {!railCollapsed && <span>{tx(mod.label, lang)}</span>}
                      </span>
                      {!railCollapsed && count !== undefined && <span className="rail-item-badge">{count}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="rail-footer">
          {railCollapsed ? (
            <button
              type="button"
              className="rail-toggle-btn"
              style={{ width: '100%' }}
              onClick={() => handleSelectModule('reports', 'shift')}
              title={`${tx(UI.common.shift, lang)} #${cashShift.shiftNumber}`}
            >
              <span className={`shift-dot ${cashShift.status === 'closed' ? 'closed' : ''}`} />
            </button>
          ) : (
            <button type="button" className="shift-chip" onClick={() => handleSelectModule('reports', 'shift')}>
              <span className="shift-dot-row">
                <span className={`shift-dot ${cashShift.status === 'closed' ? 'closed' : ''}`} />
                <span>
                  {tx(UI.common.shift, lang)} #{cashShift.shiftNumber} ·{' '}
                  {cashShift.status === 'open' ? tx(UI.common.shiftOpen, lang) : tx(UI.common.shiftClosed, lang)}
                </span>
              </span>
              <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{tx(UI.common.prototype, lang)}</span>
            </button>
          )}
        </div>
      </aside>

      <div className="rcrm-main-col">
        <header className="rcrm-cmdbar">
          <div className="cmd-left">
            <span className="brand-emblem mobile-brand-emblem">R</span>
            <h1 className="cmd-module-title">{tx(currentMod.label, lang)}</h1>
            <div className="smart-search">
              <Search size={14} className="smart-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tx(currentMod.searchPlaceholder, lang)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="smart-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          <div className="cmd-right">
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

            {isModuleAllowed(currentStaff.roleKey, 'pos') && (
              <button
                type="button"
                className="btn btn-primary btn-sm cmd-quick-btn"
                onClick={() => {
                  createFastOrder({ takenViaMobile: isMobile });
                  setMoreOpen(false);
                }}
                aria-label={tx(UI.common.quickOrder, lang)}
              >
                <Plus size={14} />
                <span className="cmd-quick-label">{tx(UI.common.quickOrder, lang)}</span>
              </button>
            )}

            <button
              type="button"
              className={`icon-btn desktop-only-flex ${hardwareSettings.mutePrintSounds ? '' : 'active'}`}
              title={
                hardwareSettings.mutePrintSounds
                  ? lang === 'ru'
                    ? 'Звук печати чеков выключен (нажмите, чтобы включить)'
                    : 'Чек үнү өчүк'
                  : lang === 'ru'
                  ? 'Отключить раздражающий звук печати чеков'
                  : 'Чек басуу үнүн өчүрүү'
              }
              onClick={() => {
                const next = !hardwareSettings.mutePrintSounds;
                updateHardwareSettings({ mutePrintSounds: next });
                notify(
                  next
                    ? lang === 'ru'
                      ? 'Звук печати чеков отключён'
                      : 'Чек басуу үнү өчүрүлдү'
                    : lang === 'ru'
                    ? 'Звук печати чеков включён'
                    : 'Чек басуу үнү күйгүзүлдү'
                );
              }}
            >
              {hardwareSettings.mutePrintSounds ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>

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
              title={lang === 'ru' ? 'Оповещения' : 'Билдирмелер'}
              onClick={() => handleSelectModule('comms', 'alerts')}
            >
              <Bell size={15} />
              {unreadAlerts > 0 && <span className="notif-dot">{unreadAlerts}</span>}
            </button>

            <button
              type="button"
              className="staff-chip desktop-only-flex"
              style={{ cursor: 'pointer' }}
              onClick={() => setRoleModalOpen(true)}
              title={lang === 'ru' ? 'Сменить сотрудника / роль' : 'Кызматкерди / ролду алмаштыруу'}
            >
              <span className="avatar-circle">{currentStaff.initials}</span>
              <span style={{ fontSize: 12, fontWeight: 600 }}>{activeDisplayName}</span>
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
              placeholder={tx(currentMod.searchPlaceholder, lang)}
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

        <div className="subnav-bar">
          <div className="subnav-pills">
            {currentMod.tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`subnav-pill ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tx(tab.label, lang)}
              </button>
            ))}
          </div>
          <span className="subnav-meta" style={{ fontSize: 11.5, color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
            20.11.2026 · {cashShift.checksCount} {lang === 'ru' ? 'чеков' : 'чек'}
          </span>
        </div>

        <main className="rcrm-workspace">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {effectiveBottomMods.map((mod) => {
          const count = getModuleCount(mod.id);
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
                {count !== undefined && count > 0 && <span className="mobile-nav-badge">{count}</span>}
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
            {moreBadgeCount > 0 && <span className="mobile-nav-badge">{moreBadgeCount}</span>}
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
              <div className="brand-mark-wrap">
                <span className="brand-emblem">R</span>
                <div className="brand-titles">
                  <span className="brand-title">Restaurant CRM</span>
                  <span className="brand-sub">{tx(UI.common.brandSub, lang)}</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="staff-chip"
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setMoreOpen(false);
                    setRoleModalOpen(true);
                  }}
                >
                  <span className="avatar-circle">{currentStaff.initials}</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{activeDisplayName}</span>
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
                {isModuleAllowed(currentStaff.roleKey, 'reports') && (
                  <button
                    type="button"
                    className="shift-chip"
                    onClick={() => handleSelectModule('reports', 'shift')}
                  >
                    <span className="shift-dot-row">
                      <span className={`shift-dot ${cashShift.status === 'closed' ? 'closed' : ''}`} />
                      <span>
                        {tx(UI.common.shift, lang)} #{cashShift.shiftNumber} ·{' '}
                        {cashShift.status === 'open' ? tx(UI.common.shiftOpen, lang) : tx(UI.common.shiftClosed, lang)}
                      </span>
                    </span>
                    <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                      20.11.2026 · {cashShift.checksCount} {lang === 'ru' ? 'чеков' : 'чек'}
                    </span>
                  </button>
                )}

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

                  {isModuleAllowed(currentStaff.roleKey, 'pos') && (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ flex: 1 }}
                      onClick={() => {
                        createFastOrder({ takenViaMobile: true });
                        setMoreOpen(false);
                      }}
                    >
                      <Plus size={15} />
                      {tx(UI.common.quickOrder, lang)}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  className="btn"
                  style={{ width: '100%' }}
                  onClick={() => {
                    const next = !hardwareSettings.mutePrintSounds;
                    updateHardwareSettings({ mutePrintSounds: next });
                    notify(next ? (lang === 'ru' ? 'Звук печати отключён' : 'Басуу үнү өчүрүлдү') : (lang === 'ru' ? 'Звук печати включён' : 'Басуу үнү күйгүзүлдү'));
                  }}
                >
                  {hardwareSettings.mutePrintSounds ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  {hardwareSettings.mutePrintSounds
                    ? lang === 'ru'
                      ? 'Звук чеков: ВЫКЛ (нажмите чтобы вкл.)'
                      : 'Чек үнү: ӨЧҮК'
                    : lang === 'ru'
                    ? 'Отключить звук печати чеков'
                    : 'Чек басуу үнүн өчүрүү'}
                </button>

                {canInstall && !isInstalled && (
                  <button
                    type="button"
                    className="btn"
                    style={{ width: '100%' }}
                    onClick={handleInstallClick}
                  >
                    <Download size={15} />
                    {tx(UI.mobile.installApp, lang)}
                  </button>
                )}
              </div>

              <div className="mobile-more-section-label" style={{ marginTop: 14 }}>
                {tx(UI.mobile.allModules, lang)}
              </div>
              <div className="mobile-more-grid">
                {moreMods.map((mod) => {
                  const count = getModuleCount(mod.id);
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
                        {count !== undefined && (
                          <span className={`pill ${isActive ? 'pill-dark' : ''}`}>{count}</span>
                        )}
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

      {/* Role & Staff Switcher Modal */}
      <Modal
        open={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title={lang === 'ru' ? 'Смена сотрудника и уровня доступа' : 'Кызматкерди жана укуктарды алмаштыруу'}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setRoleModalOpen(false)}>
            {tx(UI.common.close, lang)}
          </button>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {currentStaff.roleKey === 'bakery_cook' && currentStaff.sharedPairNames && (
            <div className="card card-pad" style={{ background: 'var(--bg-well)' }}>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
                {lang === 'ru' ? 'Общий аккаунт выпечки (для двоих)' : 'Наабайкана (экөө үчүн орток аккаунт)'}
              </div>
              <div className="seg-control">
                {currentStaff.sharedPairNames.map((op) => (
                  <button
                    key={op}
                    type="button"
                    className={`seg-btn ${activeBakeryOperator === op ? 'active' : ''}`}
                    onClick={() => {
                      setActiveBakeryOperator(op);
                      notify(`${lang === 'ru' ? 'Активный пекарь:' : 'Наабайчы:'} ${op}`);
                    }}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {staff.map((st) => {
              const isCur = st.id === currentStaff.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  className={`role-switcher-item ${isCur ? 'active' : ''}`}
                  onClick={() => {
                    switchStaff(st.id);
                    setRoleModalOpen(false);
                    notify(`${lang === 'ru' ? 'Вход выполнен:' : 'Кирди:'} ${st.name}`);
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="avatar-circle">{st.initials}</span>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 700 }}>{st.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                        {tx(UI.roles[st.roleKey], lang)} · PIN {st.pinCode}
                      </div>
                    </div>
                  </div>
                  <span className={`pill ${isCur ? 'pill-dark' : ''}`}>
                    {isCur ? (lang === 'ru' ? 'Активен' : 'Активдүү') : (lang === 'ru' ? 'Выбрать' : 'Тандоо')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Modal>

      <ToastStack />
    </div>
  );
};
