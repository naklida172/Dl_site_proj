import React, { useEffect, useState } from 'react';
import { UI, tx } from '../../i18n/translations';
import { useRestaurant } from '../../store/RestaurantContext';
import { StaffRoleKey } from '../../types';
import { Modal } from './Modal';

interface AccountAuthModalProps {
  open: boolean;
  onClose: () => void;
}

export const AccountAuthModal: React.FC<AccountAuthModalProps> = ({ open, onClose }) => {
  const {
    lang,
    staff,
    currentStaff,
    switchStaff,
    loginWithPin,
    registerAccount,
    activeBakeryOperator,
    setActiveBakeryOperator,
    notify,
  } = useRestaurant();

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [loginInput, setLoginInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [regName, setRegName] = useState('');
  const [regLogin, setRegLogin] = useState('');
  const [regRole, setRegRole] = useState<StaffRoleKey>('waiter');
  const [regPin, setRegPin] = useState('');
  const [regPinConfirm, setRegPinConfirm] = useState('');
  const [regPairNames, setRegPairNames] = useState('');
  const [regActivateNow, setRegActivateNow] = useState(true);

  const canManageAccounts = currentStaff.permissions.canManageAccounts;

  useEffect(() => {
    if (!open) {
      setAuthError('');
      setPinInput('');
      setRegPin('');
      setRegPinConfirm('');
    }
  }, [open]);

  const handleClose = () => {
    setAuthError('');
    setPinInput('');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      wide
      title={lang === 'ru' ? 'Аккаунты, вход по PIN и регистрация' : 'Аккаунттар, PIN кирүү жана каттоо'}
      footer={
        <button type="button" className="btn btn-primary" onClick={handleClose}>
          {tx(UI.common.close, lang)}
        </button>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="seg-control">
          <button
            type="button"
            className={`seg-btn ${authTab === 'login' ? 'active' : ''}`}
            onClick={() => {
              setAuthTab('login');
              setAuthError('');
            }}
          >
            {lang === 'ru' ? 'Вход и смена аккаунта' : 'Кирүү / Алмаштыруу'}
          </button>
          <button
            type="button"
            className={`seg-btn ${authTab === 'register' ? 'active' : ''}`}
            onClick={() => {
              setAuthTab('register');
              setAuthError('');
            }}
          >
            {lang === 'ru' ? 'Регистрация нового аккаунта' : 'Жаңы аккаунт каттоо'}
          </button>
        </div>

        {authError && (
          <div
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              background: '#fef3f2',
              border: '1px solid #fecdca',
              color: '#b42318',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            {authError}
          </div>
        )}

        {authTab === 'login' ? (
          <>
            <form
              className="card card-pad"
              style={{
                background: 'var(--bg-surface-soft)',
                display: 'flex',
                gap: 8,
                flexWrap: 'wrap',
                alignItems: 'flex-end',
              }}
              onSubmit={(e) => {
                e.preventDefault();
                const res = loginWithPin(loginInput, pinInput);
                if (!res.ok) {
                  setAuthError(res.error ?? 'Ошибка входа');
                  return;
                }
                setAuthError('');
                setLoginInput('');
                setPinInput('');
                onClose();
                notify(`${lang === 'ru' ? 'Вход выполнен:' : 'Кирди:'} ${res.member?.name ?? ''}`);
              }}
            >
              <div className="field" style={{ flex: 1, minWidth: 160 }}>
                <label>{lang === 'ru' ? 'Логин или ФИО' : 'Логин же аты-жөнү'}</label>
                <input
                  className="input"
                  required
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="owner, aizhan, loader..."
                />
              </div>
              <div className="field" style={{ width: 120 }}>
                <label>{lang === 'ru' ? 'PIN (4–6 цифр)' : 'PIN (4–6 сан)'}</label>
                <input
                  className="input"
                  type="password"
                  required
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="••••"
                />
              </div>
              <button type="submit" className="btn btn-primary">
                {lang === 'ru' ? 'Войти по PIN' : 'PIN менен кирүү'}
              </button>
            </form>

            {currentStaff.roleKey === 'bakery_cook' &&
              currentStaff.sharedPairNames &&
              currentStaff.sharedPairNames.length > 0 && (
                <div className="card card-pad" style={{ background: 'var(--bg-well)' }}>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
                    {lang === 'ru'
                      ? 'Общий аккаунт выпечки (для двоих)'
                      : 'Наабайкана (экөө үчүн орток аккаунт)'}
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

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 280, overflowY: 'auto' }}>
              {staff.map((st) => {
                const isCur = st.id === currentStaff.id;
                const disabled = st.accountStatus !== 'active';
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={disabled}
                    className={`role-switcher-item ${isCur ? 'active' : ''}`}
                    style={disabled ? { opacity: 0.6, cursor: 'not-allowed' } : undefined}
                    onClick={() => {
                      switchStaff(st.id);
                      onClose();
                      notify(`${lang === 'ru' ? 'Вход выполнен:' : 'Кирди:'} ${st.name}`);
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="avatar-circle">{st.initials}</span>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: 700 }}>
                          {st.name} <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>@{st.login}</span>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                          {tx(UI.roles[st.roleKey], lang)}
                          {canManageAccounts || isCur ? ` · PIN ${st.pinCode}` : ''}
                        </div>
                      </div>
                    </div>
                    <span className={`pill ${isCur ? 'pill-dark' : ''}`}>
                      {st.accountStatus === 'pending'
                        ? lang === 'ru'
                          ? 'Ожидает одобрения'
                          : 'Күтүүдө'
                        : st.accountStatus === 'blocked'
                        ? lang === 'ru'
                          ? 'Заблокирован'
                          : 'Бөгөттөлгөн'
                        : isCur
                        ? lang === 'ru'
                          ? 'Активен'
                          : 'Активдүү'
                        : lang === 'ru'
                        ? 'Войти'
                        : 'Кирүү'}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <form
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault();
              if (regPin !== regPinConfirm) {
                setAuthError(lang === 'ru' ? 'PIN-коды не совпадают' : 'PIN-коддор дал келбейт');
                return;
              }
              const res = registerAccount({
                name: regName,
                login: regLogin,
                roleKey: regRole,
                pinCode: regPin,
                sharedPairNames:
                  regRole === 'bakery_cook'
                    ? regPairNames.split(',').map((x) => x.trim()).filter(Boolean)
                    : undefined,
                activateImmediately: canManageAccounts ? regActivateNow : false,
              });
              if (!res.ok) {
                setAuthError(res.error ?? 'Ошибка регистрации');
                return;
              }
              setAuthError('');
              setRegName('');
              setRegLogin('');
              setRegPin('');
              setRegPinConfirm('');
              setRegPairNames('');
              if (res.member?.accountStatus === 'active') {
                switchStaff(res.member.id, res.member);
                onClose();
                notify(`${lang === 'ru' ? 'Аккаунт зарегистрирован и выполнен вход:' : 'Катталды:'} ${res.member.name}`);
              } else {
                setAuthTab('login');
                notify(lang === 'ru' ? 'Заявка отправлена на подтверждение Админу' : 'Өтүнмө админге жөнөтүлдү');
              }
            }}
          >
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'ФИО сотрудника' : 'Аты-жөнү'}</label>
                <input
                  className="input"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Эрлан Бакиров"
                />
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Логин (или телефон)' : 'Логин'}</label>
                <input
                  className="input"
                  required
                  value={regLogin}
                  onChange={(e) => setRegLogin(e.target.value)}
                  placeholder="erlan_pos"
                />
              </div>
            </div>
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Роль и уровень доступа' : 'Роль'}</label>
                <select
                  className="select"
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as StaffRoleKey)}
                >
                  <option value="waiter">{tx(UI.roles.waiter, lang)}</option>
                  <option value="cashier">{tx(UI.roles.cashier, lang)}</option>
                  <option value="bakery_cook">{tx(UI.roles.bakery_cook, lang)}</option>
                  <option value="head_chef">{tx(UI.roles.head_chef, lang)}</option>
                  <option value="loader">{tx(UI.roles.loader, lang)}</option>
                  {canManageAccounts && <option value="admin">{tx(UI.roles.admin, lang)}</option>}
                  {currentStaff.roleKey === 'owner' && <option value="owner">{tx(UI.roles.owner, lang)}</option>}
                </select>
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'PIN (4–6 цифр)' : 'PIN (4–6 сан)'}</label>
                <input
                  className="input"
                  type="password"
                  required
                  minLength={4}
                  maxLength={6}
                  value={regPin}
                  onChange={(e) => setRegPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="1234"
                />
              </div>
            </div>
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Подтверждение PIN' : 'PIN ырастоо'}</label>
                <input
                  className="input"
                  type="password"
                  required
                  minLength={4}
                  maxLength={6}
                  value={regPinConfirm}
                  onChange={(e) => setRegPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="1234"
                />
              </div>
              {regRole === 'bakery_cook' && (
                <div className="field">
                  <label>{lang === 'ru' ? 'Два повара (через запятую)' : 'Эки наабайчы'}</label>
                  <input
                    className="input"
                    value={regPairNames}
                    onChange={(e) => setRegPairNames(e.target.value)}
                    placeholder="Имя 1, Имя 2"
                  />
                </div>
              )}
            </div>
            {canManageAccounts ? (
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={regActivateNow}
                  onChange={(e) => setRegActivateNow(e.target.checked)}
                />
                <span>
                  {lang === 'ru'
                    ? 'Сразу активировать и войти (если снять галочку — уйдёт на проверку Админу)'
                    : 'Дароо активдештирүү'}
                </span>
              </label>
            ) : (
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                {lang === 'ru'
                  ? 'После регистрации аккаунт будет отправлен на подтверждение администратору.'
                  : 'Каттоодон кийин аккаунт админдин ырастоосуна жөнөтүлөт.'}
              </div>
            )}
            <button type="submit" className="btn btn-primary">
              {lang === 'ru' ? 'Зарегистрировать аккаунт' : 'Аккаунт түзүү'}
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
};
