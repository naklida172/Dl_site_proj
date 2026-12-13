import React, { useState } from 'react';
import { Lock, Plus, RefreshCw, ShieldCheck, Upload, UserCheck } from 'lucide-react';
import { MODULES, UI, tx } from '../../i18n/translations';
import { useAppData } from '../../store/AppDataContext';
import { CrmRole } from '../../types';
import { getAccess } from '../../utils/crmUtils';
import { Modal } from '../Layout/Modal';

export const SystemModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    staff,
    currentStaff,
    switchStaff,
    addStaff,
    toggleStaffActive,
    toggleStaff2fa,
    auditLogs,
    integrations,
    toggleIntegration,
    users,
    runMockCatalogImport,
  } = useAppData();

  const isAdmin = currentStaff.role === 'admin';
  const companies = users.filter((u) => u.type === 'company');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<CrmRole>('account_manager');
  const [newEmail, setNewEmail] = useState('');
  const [newIp, setNewIp] = useState('91.213.104.45');
  const [new2fa, setNew2fa] = useState(true);

  const [auditModFilter, setAuditModFilter] = useState<string>('all');
  const [importCompId, setImportCompId] = useState(companies[0]?.id ?? 'u_alatoo');
  const [importFmt, setImportFmt] = useState<'Excel' | 'CSV' | 'XML'>('Excel');

  const q = searchQuery.trim().toLowerCase();

  if (activeTab === 'audit') {
    const filteredAudit = auditLogs.filter((log) => {
      if (auditModFilter !== 'all' && log.module !== auditModFilter) return false;
      if (q) {
        const hay = `${log.actorName} ${log.entityLabel} ${log.action} ${log.beforeVal} ${log.afterVal}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return (
      <div>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'Журнал действий сотрудников (FR-CRM-02 · хранение 12 мес.)' : 'Аракеттер журналы (FR-CRM-02)'}
            </strong>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {lang === 'ru' ? 'Фиксирует кто, когда и что изменил со значением «было → стало».' : 'Ким, качан жана эмнени өзгөрткөнү жазылат.'}
            </div>
          </div>
          <select className="select" style={{ width: 'auto' }} value={auditModFilter} onChange={(e) => setAuditModFilter(e.target.value)}>
            <option value="all">{tx(UI.common.all, lang)} (разделы)</option>
            {MODULES.map((m) => (
              <option key={m.id} value={m.id}>{tx(m.label, lang)}</option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Дата / Сотрудник</th>
                <th>Объект / Раздел</th>
                <th>Действие</th>
                <th>Было → Стало</th>
              </tr>
            </thead>
            <tbody>
              {filteredAudit.map((log) => (
                <tr key={log.id}>
                  <td>
                    <strong>{log.timestamp}</strong>
                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{log.actorName} ({log.actorRole})</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{log.entityLabel}</div>
                    <span className="badge">{log.module} · {log.entityId}</span>
                  </td>
                  <td style={{ fontSize: 12.5 }}>{log.action}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="diff-before">{log.beforeVal}</span>
                      <span>→</span>
                      <span className="diff-after">{log.afterVal}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeTab === 'integrations') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'Внешние сервисы и шлюзы платформы (Раздел 3 ТЗ)' : 'Тышкы интеграциялар (3-бөлүм)'}
            </strong>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {lang === 'ru' ? 'CRM использует те же сервисы, что и сайт mebel.kg (единое API).' : 'Бирдиктүү API аркылуу иштейт.'}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
          {integrations.map((item) => (
            <div key={item.id} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className={`stage-pill ${item.stageTag === 'M1' ? 'm1' : item.stageTag === 'M2' ? 'm2' : 'e2'}`}>{item.stageTag}</span>
                <button type="button" disabled={!isAdmin} className={`switch-btn ${item.connected ? 'on' : ''}`} onClick={() => toggleIntegration(item.id)}>
                  <span className="switch-thumb" />
                </button>
              </div>
              <strong style={{ fontSize: 14 }}>{item.name}</strong>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{tx(item.purpose, lang)}</div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 'auto', paddingTop: 6, borderTop: '1px solid var(--border)' }}>
                {tx(item.statusNote, lang)} · {item.lastSync}
              </div>
            </div>
          ))}
        </div>

        {isAdmin && (
          <div className="card card-pad">
            <strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
              <Upload size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              {lang === 'ru' ? 'Симуляция импорта каталога компании (Раздел 3)' : 'Каталог импортун текшерүү'}
            </strong>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <select className="select" style={{ width: 'auto' }} value={importCompId} onChange={(e) => setImportCompId(e.target.value)}>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.companyName ?? c.name}</option>
                ))}
              </select>
              <select className="select" style={{ width: 'auto' }} value={importFmt} onChange={(e) => setImportFmt(e.target.value as 'Excel' | 'CSV' | 'XML')}>
                <option value="Excel">Excel (.xlsx)</option>
                <option value="CSV">CSV</option>
                <option value="XML">XML</option>
              </select>
              <button type="button" className="btn btn-primary" onClick={() => runMockCatalogImport(importCompId, importFmt)}>
                <RefreshCw size={14} /> {lang === 'ru' ? 'Выполнить импорт в карточку' : 'Импорттоо'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Staff & RBAC Matrix (FR-CRM-01)
  const accessBadge = (lvl: 'full' | 'view' | 'none') => {
    if (lvl === 'full') return <span className="badge badge-dark">● Полный</span>;
    if (lvl === 'view') return <span className="badge badge-mid">◐ Просмотр</span>;
    return <span className="badge">— Нет</span>;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="toolbar-row">
        <div>
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Сотрудники CRM, 2FA, IP-доступ и роли RBAC (FR-CRM-01)' : 'CRM кызматкерлери жана RBAC'}
          </strong>
        </div>
        {isAdmin && (
          <button type="button" className="btn btn-primary" onClick={() => setAddModalOpen(true)}>
            <Plus size={14} /> {lang === 'ru' ? 'Добавить сотрудника' : 'Кызматкер кошуу'}
          </button>
        )}
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Сотрудник</th>
              <th>Роль</th>
              <th>Разрешённый IP</th>
              <th>2FA (FR-ADM-04)</th>
              <th>Доступ</th>
              <th>Войти как</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((st) => (
              <tr key={st.id}>
                <td>
                  <strong>{st.name}</strong>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{st.email} · вход {st.lastLogin}</div>
                </td>
                <td><span className="badge badge-mid">{tx(UI.roles[st.role], lang)}</span></td>
                <td><span className="badge">{st.allowedIp}</span></td>
                <td>
                  <button type="button" disabled={!isAdmin} className={`switch-btn ${st.twoFaEnabled ? 'on' : ''}`} onClick={() => toggleStaff2fa(st.id)}>
                    <span className="switch-thumb" />
                  </button>
                </td>
                <td>
                  <button type="button" disabled={!isAdmin} className={`switch-btn ${st.active ? 'on' : ''}`} onClick={() => toggleStaffActive(st.id)}>
                    <span className="switch-thumb" />
                  </button>
                </td>
                <td>
                  <button
                    type="button"
                    disabled={!st.active}
                    className={`btn btn-sm ${st.id === currentStaff.id ? 'btn-primary' : ''}`}
                    onClick={() => switchStaff(st.id)}
                  >
                    <UserCheck size={12} /> {st.id === currentStaff.id ? 'Активен' : 'Войти'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Live RBAC Matrix matching Page 3 */}
      <div className="card card-pad">
        <strong style={{ fontSize: 14, display: 'block', marginBottom: 10 }}>
          <ShieldCheck size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          {lang === 'ru' ? 'Матрица прав разделов CRM (Раздел 1 ТЗ)' : 'Укуктар матрицасы'}
        </strong>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Раздел CRM</th>
                <th>Админ (Модератор)</th>
                <th>Финансист (M2)</th>
                <th>Аккаунт-менеджер (Э2)</th>
              </tr>
            </thead>
            <tbody>
              {MODULES.map((m) => (
                <tr key={m.id}>
                  <td><strong>{tx(m.label, lang)}</strong></td>
                  <td>{accessBadge(getAccess('admin', m.id))}</td>
                  <td>{accessBadge(getAccess('financier', m.id))}</td>
                  <td>{accessBadge(getAccess('account_manager', m.id))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title={lang === 'ru' ? 'Новый сотрудник admin.mebel.kg' : 'Жаңы кызматкер'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setAddModalOpen(false)}>{tx(UI.common.cancel, lang)}</button>
            <button type="submit" form="add-crm-staff" className="btn btn-primary">{tx(UI.common.add, lang)}</button>
          </>
        }
      >
        <form
          id="add-crm-staff"
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newName.trim() || !newEmail.trim()) return;
            addStaff({ name: newName, role: newRole, email: newEmail, allowedIp: newIp, twoFaEnabled: new2fa });
            setNewName('');
            setNewEmail('');
            setAddModalOpen(false);
          }}
        >
          <div className="field">
            <label>ФИО</label>
            <input className="input" required value={newName} onChange={(e) => setNewName(e.target.value)} />
          </div>
          <div className="form-row-2">
            <div className="field">
              <label>Роль (RBAC)</label>
              <select className="select" value={newRole} onChange={(e) => setNewRole(e.target.value as CrmRole)}>
                <option value="admin">{tx(UI.roles.admin, lang)}</option>
                <option value="financier">{tx(UI.roles.financier, lang)}</option>
                <option value="account_manager">{tx(UI.roles.account_manager, lang)}</option>
              </select>
            </div>
            <div className="field">
              <label>Разрешённый IP</label>
              <input className="input" value={newIp} onChange={(e) => setNewIp(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>E-mail (вход по 2FA)</label>
            <input className="input" type="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={new2fa} onChange={(e) => setNew2fa(e.target.checked)} />
            <span><Lock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} /> Обязательная 2FA (FR-ADM-04)</span>
          </label>
        </form>
      </Modal>
    </div>
  );
};
