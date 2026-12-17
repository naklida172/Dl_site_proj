import React, { useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  UserCheck,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { StaffPermissions, StaffRoleKey } from '../../../types';
import { TODAY_ISO } from '../../../utils/dateTime';
import { ROLE_DEFAULT_PERMISSIONS } from '../../../utils/posHardware';
import { Modal } from '../../Layout/Modal';
import { FilterPillBar } from '../shared/FilterPillBar';

const ALL_ROLES: StaffRoleKey[] = [
  'owner',
  'admin',
  'cashier',
  'head_chef',
  'waiter',
  'bakery_cook',
  'loader',
];

const PERM_KEYS: { key: keyof StaffPermissions; label: { ru: string; ky: string } }[] = [
  { key: 'canViewFinancials', label: { ru: 'Финансы', ky: 'Финансы' } },
  { key: 'canManageExpenses', label: { ru: 'Расходы', ky: 'Чыгымдар' } },
  { key: 'canCloseShift', label: { ru: 'Закрытие Z', ky: 'Z жабуу' } },
  { key: 'canVoidCheck', label: { ru: 'Возврат чека', ky: 'Чек кайтаруу' } },
  { key: 'canApplyDiscount', label: { ru: 'Скидки', ky: 'Арзандатуу' } },
  { key: 'canCancelOrder', label: { ru: 'Отмена заказа', ky: 'Буйрутма жокко' } },
  { key: 'canEditSentItems', label: { ru: 'Ред. блюд', ky: 'Тамак ред.' } },
  { key: 'canManageTables', label: { ru: 'Столы', ky: 'Столдор' } },
  { key: 'canUseHouseComp', label: { ru: 'Дом (0 сом)', ky: 'Үй (0 сом)' } },
  { key: 'canEditStopList', label: { ru: 'Стоп-лист', ky: 'Стоп-лист' } },
  { key: 'canViewFlaggedDishes', label: { ru: 'Отм. блюда', ky: 'Белгилүү тамак' } },
  { key: 'canManageOnlineMenu', label: { ru: 'Онлайн-меню', ky: 'Онлайн-меню' } },
  { key: 'canManageInventory', label: { ru: 'Склады', ky: 'Кампалар' } },
  { key: 'canReportSupplyDelivery', label: { ru: 'Отчёт поставок', ky: 'Жеткирүү отчёту' } },
  { key: 'canManageAccounts', label: { ru: 'Аккаунты', ky: 'Аккаунттар' } },
];

const PIN_REGEX = /^\d{4,6}$/;

export const StaffAccountsTab: React.FC = () => {
  const {
    lang,
    searchQuery,
    staff,
    currentStaff,
    switchStaff,
    addStaffMember,
    updateAccountStatus,
    updateStaffRole,
    resetStaffPin,
    toggleStaffOnShift,
    toggleStaffPermission,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const canManageAccounts = currentStaff.permissions.canManageAccounts;

  const [staffModal, setStaffModal] = useState(false);
  const [sName, setSName] = useState('');
  const [sLogin, setSLogin] = useState('');
  const [sRole, setSRole] = useState('');
  const [sRoleKey, setSRoleKey] = useState<StaffRoleKey>('waiter');
  const [sSharedPair, setSSharedPair] = useState('');
  const [sPin, setSPin] = useState('6010');
  const [staffStatusFilter, setStaffStatusFilter] = useState<
    'all' | 'active' | 'pending' | 'blocked'
  >('all');
  const [pinResetTarget, setPinResetTarget] = useState<{ id: string; name: string } | null>(null);
  const [newPinValue, setNewPinValue] = useState('');

  const q = searchQuery.trim().toLowerCase();
  const pendingCount = staff.filter((s) => s.accountStatus === 'pending').length;

  const visibleStaff = staff.filter((st) => {
    if (staffStatusFilter !== 'all' && st.accountStatus !== staffStatusFilter) return false;
    if (!q) return true;
    return (
      st.name.toLowerCase().includes(q) ||
      st.login.toLowerCase().includes(q) ||
      tx(st.role, lang).toLowerCase().includes(q)
    );
  });

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageAccounts || !sName.trim()) return;
    const cleanPin = sPin.trim();
    if (!PIN_REGEX.test(cleanPin)) {
      notify(lang === 'ru' ? 'PIN должен содержать 4–6 цифр' : 'PIN 4–6 сандан турушу керек');
      return;
    }
    const cleanLogin =
      sLogin.trim().toLowerCase() || `user_${Date.now().toString().slice(-4)}`;
    if (staff.some((m) => m.login.toLowerCase() === cleanLogin)) {
      notify(lang === 'ru' ? 'Такой логин уже используется' : 'Мындай логин мурунтан бар');
      return;
    }
    if (sRoleKey === 'owner' && currentStaff.roleKey !== 'owner') {
      notify(
        lang === 'ru'
          ? 'Создавать роль владельца может только владелец'
          : 'Ээси ролун ээси гана түзө алат'
      );
      return;
    }

    const initials = sName
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((x) => x[0].toUpperCase())
      .join('');
    const sharedPair =
      sRoleKey === 'bakery_cook'
        ? sSharedPair
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean)
        : undefined;

    addStaffMember({
      name: sName.trim(),
      initials: initials || 'НС',
      login: cleanLogin,
      role: sRole.trim() ? { ru: sRole.trim(), ky: sRole.trim() } : UI.roles[sRoleKey],
      roleKey: sRoleKey,
      accountStatus: 'active',
      registeredAt: TODAY_ISO,
      sharedPairNames: sharedPair && sharedPair.length > 0 ? sharedPair : undefined,
      pinCode: cleanPin,
      onShift: true,
      ordersServed: 0,
      checksClosed: 0,
      salesTotal: 0,
      permissions: { ...ROLE_DEFAULT_PERMISSIONS[sRoleKey] },
    });
    setSName('');
    setSLogin('');
    setSRole('');
    setSSharedPair('');
    setStaffModal(false);
    notify(lang === 'ru' ? 'Аккаунт сотрудника создан' : 'Кызматкердин аккаунту түзүлдү');
  };

  const statusPill = (status: 'active' | 'pending' | 'blocked') =>
    status === 'active'
      ? { cls: 'pill-mid', text: lang === 'ru' ? 'Активен' : 'Активдүү' }
      : status === 'pending'
      ? { cls: 'pill-warn', text: lang === 'ru' ? 'Ожидает' : 'Күтүүдө' }
      : { cls: 'pill-dark', text: lang === 'ru' ? 'Заблок.' : 'Бөгөт' };

  const filterOptions = [
    { id: 'all' as const, label: { ru: 'Все', ky: 'Баары' } },
    { id: 'active' as const, label: { ru: 'Активные', ky: 'Активдүү' } },
    {
      id: 'pending' as const,
      label: { ru: `На проверке (${pendingCount})`, ky: `Күтүүдө (${pendingCount})` },
    },
    { id: 'blocked' as const, label: { ru: 'Заблокированные', ky: 'Бөгөттөлгөн' } },
  ];

  const isTargetProtected = (targetId: string, targetRoleKey: StaffRoleKey) =>
    (targetRoleKey === 'owner' && currentStaff.roleKey !== 'owner') || targetId === currentStaff.id;

  return (
    <div>
      <div className="toolbar-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru'
              ? 'Аккаунты, роли (RBAC) и PIN-коды'
              : 'Аккаунттар, ролдор жана PIN-коддор'}
          </strong>
          {pendingCount > 0 && (
            <span className="flag-badge">
              {pendingCount} {lang === 'ru' ? 'заявки на активацию' : 'арыз'}
            </span>
          )}
        </div>
        {canManageAccounts && (
          <button type="button" className="btn btn-primary" onClick={() => setStaffModal(true)}>
            <UserPlus size={15} />
            {lang === 'ru' ? 'Новый аккаунт' : 'Жаңы аккаунт'}
          </button>
        )}
      </div>

      <div style={{ marginBottom: 12 }}>
        <FilterPillBar
          options={filterOptions}
          value={staffStatusFilter}
          onChange={setStaffStatusFilter}
          lang={lang}
        />
      </div>

      {isMobile ? (
        <div className="mobile-record-list">
          {visibleStaff.map((st) => {
            const sp = statusPill(st.accountStatus);
            const canSeePin = canManageAccounts || st.id === currentStaff.id;
            const canEditTarget = canManageAccounts && !(st.roleKey === 'owner' && currentStaff.roleKey !== 'owner');
            const preventSelfLock = isTargetProtected(st.id, st.roleKey);
            return (
              <div key={st.id} className="mobile-record-card">
                <div className="mobile-record-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="avatar-circle" style={{ width: 32, height: 32 }}>
                      {st.initials}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{st.name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                        @{st.login} · <span className={`pill ${sp.cls}`}>{sp.text}</span>
                      </div>
                      {st.sharedPairNames && st.sharedPairNames.length > 0 && (
                        <div style={{ fontSize: 11, color: 'var(--warning)', marginTop: 2 }}>
                          {lang === 'ru' ? 'Пара (2 повара):' : 'Жуп:'} {st.sharedPairNames.join(' & ')}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                      {tx(UI.common.shift, lang)}
                    </span>
                    <button
                      type="button"
                      disabled={!canEditTarget}
                      className={`switch-btn ${st.onShift ? 'on' : ''}`}
                      onClick={() => toggleStaffOnShift(st.id)}
                    >
                      <span className="switch-thumb" />
                    </button>
                  </div>
                </div>

                {canEditTarget && (
                  <div className="form-row-2" style={{ marginTop: 6 }}>
                    <select
                      className="select"
                      disabled={preventSelfLock}
                      value={st.roleKey}
                      onChange={(e) => updateStaffRole(st.id, e.target.value as StaffRoleKey)}
                    >
                      {ALL_ROLES.map((rk) => (
                        <option
                          key={rk}
                          value={rk}
                          disabled={rk === 'owner' && currentStaff.roleKey !== 'owner'}
                        >
                          {tx(UI.roles[rk], lang)}
                        </option>
                      ))}
                    </select>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {st.accountStatus === 'pending' && (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => updateAccountStatus(st.id, 'active')}
                        >
                          <CheckCircle2 size={12} /> {lang === 'ru' ? 'Одобрить' : 'Бекитүү'}
                        </button>
                      )}
                      {st.accountStatus === 'active' && st.id !== currentStaff.id && !preventSelfLock && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => updateAccountStatus(st.id, 'blocked')}
                        >
                          <XCircle size={12} /> {lang === 'ru' ? 'Блок' : 'Бөгөт'}
                        </button>
                      )}
                      {st.accountStatus === 'blocked' && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => updateAccountStatus(st.id, 'active')}
                        >
                          {lang === 'ru' ? 'Разблок.' : 'Ачуу'}
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          setPinResetTarget({ id: st.id, name: st.name });
                          setNewPinValue(st.pinCode);
                        }}
                      >
                        <KeyRound size={12} /> PIN
                      </button>
                    </div>
                  </div>
                )}

                <div
                  className="mobile-record-meta"
                  style={{ justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <span>
                    PIN: <span className="pill">{canSeePin ? st.pinCode : '••••'}</span>
                  </span>
                  {(canManageAccounts || st.id === currentStaff.id) && (
                    <button
                      type="button"
                      className={`btn btn-sm ${currentStaff.id === st.id ? 'btn-primary' : ''}`}
                      disabled={st.accountStatus !== 'active'}
                      onClick={() => switchStaff(st.id)}
                    >
                      <UserCheck size={12} />{' '}
                      {currentStaff.id === st.id
                        ? lang === 'ru'
                          ? 'Активен'
                          : 'Активдүү'
                        : lang === 'ru'
                        ? 'Войти'
                        : 'Кирүү'}
                    </button>
                  )}
                  <span>{formatSom(st.salesTotal)}</span>
                </div>

                <div className="mobile-perm-grid">
                  {PERM_KEYS.map((pk) => {
                    const disablePerm =
                      !canEditTarget ||
                      (st.id === currentStaff.id && pk.key === 'canManageAccounts');
                    return (
                      <div key={pk.key} className="mobile-perm-row">
                        <span>{tx(pk.label, lang)}</span>
                        <button
                          type="button"
                          className={`switch-btn ${st.permissions[pk.key] ? 'on' : ''}`}
                          disabled={disablePerm}
                          onClick={() => toggleStaffPermission(st.id, pk.key)}
                        >
                          <span className="switch-thumb" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'ru' ? 'Сотрудник / Логин' : 'Кызматкер'}</th>
                <th>{tx(UI.common.status, lang)}</th>
                <th>{lang === 'ru' ? 'Роль (RBAC)' : 'Роль'}</th>
                <th>PIN</th>
                <th>{lang === 'ru' ? 'На смене' : 'Нөөмөттө'}</th>
                {PERM_KEYS.map((pk) => (
                  <th key={pk.key}>{tx(pk.label, lang)}</th>
                ))}
                <th>{lang === 'ru' ? 'Выручка / Чеки' : 'Сатуу'}</th>
                <th>{tx(UI.common.actions, lang)}</th>
              </tr>
            </thead>
            <tbody>
              {visibleStaff.map((st) => {
                const sp = statusPill(st.accountStatus);
                const canSeePin = canManageAccounts || st.id === currentStaff.id;
                const canEditTarget =
                  canManageAccounts && !(st.roleKey === 'owner' && currentStaff.roleKey !== 'owner');
                const preventSelfLock = isTargetProtected(st.id, st.roleKey);
                return (
                  <tr key={st.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="avatar-circle" style={{ width: 26, height: 26 }}>
                          {st.initials}
                        </span>
                        <div>
                          <strong>{st.name}</strong>
                          <div style={{ fontSize: 11, color: 'var(--ink-secondary)' }}>
                            @{st.login} · {st.registeredAt}
                          </div>
                          {st.sharedPairNames && st.sharedPairNames.length > 0 && (
                            <div style={{ fontSize: 11, color: 'var(--warning)' }}>
                              {st.sharedPairNames.join(' & ')}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`pill ${sp.cls}`}>{sp.text}</span>
                      {st.lastLoginAt && (
                        <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                          {st.lastLoginAt}
                        </div>
                      )}
                    </td>
                    <td>
                      {canEditTarget && !preventSelfLock ? (
                        <select
                          className="select"
                          style={{ minWidth: 135, padding: '4px 8px', fontSize: 12 }}
                          value={st.roleKey}
                          onChange={(e) => updateStaffRole(st.id, e.target.value as StaffRoleKey)}
                        >
                          {ALL_ROLES.map((rk) => (
                            <option
                              key={rk}
                              value={rk}
                              disabled={rk === 'owner' && currentStaff.roleKey !== 'owner'}
                            >
                              {tx(UI.roles[rk], lang)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="pill">{tx(UI.roles[st.roleKey], lang)}</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span className="pill">{canSeePin ? st.pinCode : '••••'}</span>
                        {canEditTarget && (
                          <button
                            type="button"
                            className="icon-btn"
                            title={lang === 'ru' ? 'Сменить PIN' : 'PIN алмаштыруу'}
                            onClick={() => {
                              setPinResetTarget({ id: st.id, name: st.name });
                              setNewPinValue(st.pinCode);
                            }}
                          >
                            <KeyRound size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        disabled={!canEditTarget}
                        className={`switch-btn ${st.onShift ? 'on' : ''}`}
                        onClick={() => toggleStaffOnShift(st.id)}
                      >
                        <span className="switch-thumb" />
                      </button>
                    </td>
                    {PERM_KEYS.map((pk) => {
                      const disablePerm =
                        !canEditTarget ||
                        (st.id === currentStaff.id && pk.key === 'canManageAccounts');
                      return (
                        <td key={pk.key}>
                          <button
                            type="button"
                            className={`switch-btn ${st.permissions[pk.key] ? 'on' : ''}`}
                            disabled={disablePerm}
                            onClick={() => toggleStaffPermission(st.id, pk.key)}
                          >
                            <span className="switch-thumb" />
                          </button>
                        </td>
                      );
                    })}
                    <td>
                      <strong>{formatSom(st.salesTotal)}</strong>
                      <div style={{ fontSize: 11, color: 'var(--ink-secondary)' }}>
                        {st.checksClosed ?? st.ordersServed} {lang === 'ru' ? 'чек.' : 'чек'}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {canEditTarget && st.accountStatus === 'pending' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => updateAccountStatus(st.id, 'active')}
                          >
                            <CheckCircle2 size={12} /> {lang === 'ru' ? 'Одобрить' : 'Бекитүү'}
                          </button>
                        )}
                        {canEditTarget && st.accountStatus === 'active' && !preventSelfLock && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => updateAccountStatus(st.id, 'blocked')}
                          >
                            {lang === 'ru' ? 'Блок' : 'Бөгөт'}
                          </button>
                        )}
                        {canEditTarget && st.accountStatus === 'blocked' && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => updateAccountStatus(st.id, 'active')}
                          >
                            {lang === 'ru' ? 'Разблок.' : 'Ачуу'}
                          </button>
                        )}
                        {(canManageAccounts || st.id === currentStaff.id) && (
                          <button
                            type="button"
                            className={`btn btn-sm ${currentStaff.id === st.id ? 'btn-primary' : ''}`}
                            disabled={st.accountStatus !== 'active'}
                            onClick={() => switchStaff(st.id)}
                          >
                            <UserCheck size={12} />{' '}
                            {currentStaff.id === st.id
                              ? lang === 'ru'
                                ? 'Активен'
                                : 'Активдүү'
                              : lang === 'ru'
                              ? 'Войти'
                              : 'Кирүү'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={staffModal}
        onClose={() => setStaffModal(false)}
        title={lang === 'ru' ? 'Создать аккаунт сотрудника' : 'Кызматкердин жаңы аккаунту'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setStaffModal(false)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="st-add-form" className="btn btn-primary">
              {tx(UI.common.add, lang)}
            </button>
          </>
        }
      >
        <form id="st-add-form" className="form-grid" onSubmit={handleAddStaff}>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'ФИО' : 'Аты-жөнү'}</label>
              <input
                className="input"
                required
                value={sName}
                onChange={(e) => setSName(e.target.value)}
              />
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Логин' : 'Логин'}</label>
              <input
                className="input"
                value={sLogin}
                onChange={(e) => setSLogin(e.target.value)}
                placeholder="nurlan_pos"
              />
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Роль доступа (RBAC)' : 'Кирүү ролу'}</label>
              <select
                className="select"
                value={sRoleKey}
                onChange={(e) => setSRoleKey(e.target.value as StaffRoleKey)}
              >
                {ALL_ROLES.map((rk) => (
                  <option
                    key={rk}
                    value={rk}
                    disabled={rk === 'owner' && currentStaff.roleKey !== 'owner'}
                  >
                    {tx(UI.roles[rk], lang)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'PIN (4–6 цифр)' : 'PIN (4–6 сан)'}</label>
              <input
                className="input"
                required
                inputMode="numeric"
                maxLength={6}
                value={sPin}
                onChange={(e) => setSPin(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>{lang === 'ru' ? 'Отображаемая должность (опц.)' : 'Кызматы (ыкт.)'}</label>
            <input
              className="input"
              value={sRole}
              onChange={(e) => setSRole(e.target.value)}
              placeholder={tx(UI.roles[sRoleKey], lang)}
            />
          </div>
          {sRoleKey === 'bakery_cook' && (
            <div className="field">
              <label>
                {lang === 'ru'
                  ? 'Имена двух поваров (через запятую)'
                  : 'Эки наабайчынын аттары'}
              </label>
              <input
                className="input"
                value={sSharedPair}
                onChange={(e) => setSSharedPair(e.target.value)}
                placeholder="Алина Б., Гульмира Т."
              />
            </div>
          )}
        </form>
      </Modal>

      <Modal
        open={Boolean(pinResetTarget)}
        onClose={() => setPinResetTarget(null)}
        title={
          pinResetTarget
            ? `${lang === 'ru' ? 'Сброс PIN:' : 'PIN алмаштыруу:'} ${pinResetTarget.name}`
            : ''
        }
        footer={
          <>
            <button type="button" className="btn" onClick={() => setPinResetTarget(null)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!PIN_REGEX.test(newPinValue.trim())}
              onClick={() => {
                if (!pinResetTarget) return;
                const clean = newPinValue.trim();
                if (!PIN_REGEX.test(clean)) return;
                resetStaffPin(pinResetTarget.id, clean);
                setPinResetTarget(null);
                notify(lang === 'ru' ? 'PIN обновлён' : 'PIN жаңыртылды');
              }}
            >
              {tx(UI.common.save, lang)}
            </button>
          </>
        }
      >
        <div className="field">
          <label>{lang === 'ru' ? 'Новый PIN-код (4–6 цифр)' : 'Жаңы PIN-код (4–6 сан)'}</label>
          <input
            className="input"
            inputMode="numeric"
            value={newPinValue}
            maxLength={6}
            onChange={(e) => setNewPinValue(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
};
