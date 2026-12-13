import React, { useState } from 'react';
import { Ban, CheckCircle2, FileText, Link2, PhoneCall, ShieldAlert, Unlock, Upload } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../i18n/translations';
import { useAppData } from '../../store/AppDataContext';
import { TariffPlanId, UserAccount } from '../../types';
import { maskPrivatePhone } from '../../utils/crmUtils';
import { Modal } from '../Layout/Modal';

export const UsersModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    currentStaff,
    users,
    blacklist,
    moderationQueue,
    rfqs,
    financeOps,
    tickets,
    verifyCompany,
    blockUser,
    unblockUser,
    addUserStaffNote,
    setUserTariffManual,
  } = useAppData();

  const isMobile = useIsMobile();
  const canModify = currentStaff.role === 'admin';
  const isAm = currentStaff.role === 'account_manager';

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [tariffFilter, setTariffFilter] = useState<string>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Block modal
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockReason, setBlockReason] = useState('Мошенничество / предоплата на карту');
  const [blockDuration, setBlockDuration] = useState<'24h' | '7d' | 'forever'>('7d');

  // Manual tariff modal (FR-CRM-15)
  const [tariffModalOpen, setTariffModalOpen] = useState(false);
  const [mTariff, setMTariff] = useState<TariffPlanId>('business');
  const [mDays, setMDays] = useState('30');
  const [mFounder, setMFounder] = useState(false);
  const [mComment, setMComment] = useState('');

  const q = searchQuery.trim().toLowerCase();

  if (activeTab === 'blacklist') {
    return (
      <div>
        <div className="toolbar-row">
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Чёрный список телефонов и устройств (FR-AF-07)' : 'Кара тизме (телефондор жана түзмөктөр)'}
          </strong>
          <span className="badge">{blacklist.length}</span>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'ru' ? 'Телефон' : 'Телефон'}</th>
                <th>Device ID</th>
                <th>{lang === 'ru' ? 'Причина' : 'Себеби'}</th>
                <th>{lang === 'ru' ? 'Срок' : 'Мөөнөтү'}</th>
                <th>{lang === 'ru' ? 'Дата / Кто' : 'Күнү'}</th>
              </tr>
            </thead>
            <tbody>
              {blacklist.map((b) => (
                <tr key={b.id}>
                  <td><strong>{b.phone}</strong></td>
                  <td><span className="badge">{b.deviceId}</span></td>
                  <td>{tx(b.reason, lang)}</td>
                  <td><span className="badge sla-urgent">{b.blockedUntil}</span></td>
                  <td>{b.createdAt} · {b.actor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    if (activeTab === 'companies' && u.type !== 'company') return false;
    if (statusFilter !== 'all' && u.status !== statusFilter) return false;
    if (tariffFilter !== 'all' && u.tariff !== tariffFilter) return false;
    if (cityFilter !== 'all' && u.city !== cityFilter) return false;
    if (q) {
      const hay = `${u.phone} ${u.name} ${u.companyName ?? ''} ${u.inn ?? ''} ${u.id}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const selectedUser: UserAccount | null = users.find((u) => u.id === selectedUserId) ?? null;

  const userListings = selectedUser ? moderationQueue.filter((m) => m.sellerId === selectedUser.id) : [];
  const userRfqs = selectedUser ? rfqs.filter((r) => r.sentToCompanyIds.includes(selectedUser.id) || r.claimedByCompanyId === selectedUser.id) : [];
  const userFinance = selectedUser ? financeOps.filter((f) => f.companyId === selectedUser.id) : [];
  const userTickets = selectedUser ? tickets.filter((t) => t.userId === selectedUser.id) : [];

  return (
    <div>
      <div className="toolbar-row">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select className="select" style={{ width: 'auto' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">{tx(UI.common.all, lang)} ({tx(UI.common.status, lang)})</option>
            <option value="verified">{tx(UI.accountStatuses.verified, lang)}</option>
            <option value="pending_verify">{tx(UI.accountStatuses.pending_verify, lang)}</option>
            <option value="active">{tx(UI.accountStatuses.active, lang)}</option>
            <option value="blocked">{tx(UI.accountStatuses.blocked, lang)}</option>
          </select>
          <select className="select" style={{ width: 'auto' }} value={tariffFilter} onChange={(e) => setTariffFilter(e.target.value)}>
            <option value="all">{tx(UI.common.all, lang)} (Тариф)</option>
            <option value="free">Базовый</option>
            <option value="start">Старт</option>
            <option value="business">Бизнес</option>
            <option value="premium">Премиум</option>
          </select>
          <select className="select" style={{ width: 'auto' }} value={cityFilter} onChange={(e) => setCityFilter(e.target.value)}>
            <option value="all">{tx(UI.common.all, lang)} (Город)</option>
            <option value="Бишкек">Бишкек</option>
            <option value="Ош">Ош</option>
            <option value="Каракол">Каракол</option>
            <option value="Джалал-Абад">Джалал-Абад</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          {currentStaff.role === 'financier' && (
            <span className="badge sla-urgent">
              <ShieldAlert size={11} /> {lang === 'ru' ? 'Телефоны физ. лиц скрыты' : 'Жеке номерлер жашырылган'}
            </span>
          )}
          <span className="badge">{filteredUsers.length}</span>
        </div>
      </div>

      {isMobile ? (
        <div className="mobile-record-list">
          {filteredUsers.map((u) => (
            <div key={u.id} className="mobile-record-card" onClick={() => setSelectedUserId(u.id)} style={{ cursor: 'pointer' }}>
              <div className="mobile-record-head">
                <div>
                  <div style={{ fontWeight: 700 }}>{u.companyName ?? u.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {maskPrivatePhone(u.phone, u.type, currentStaff.role)} · {u.city}
                  </div>
                </div>
                <span className={`badge ${u.status === 'blocked' ? 'sla-urgent' : u.verifiedBadge ? 'sla-ok' : ''}`}>
                  {tx(UI.accountStatuses[u.status], lang)}
                </span>
              </div>
              <div className="mobile-record-foot">
                <span className="badge">{u.tariff.toUpperCase()}</span>
                <strong>{formatSom(u.balance, lang)}</strong>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'ru' ? 'Аккаунт / Компания' : 'Аккаунт / Компания'}</th>
                <th>{lang === 'ru' ? 'Телефон / ИНН' : 'Телефон / ИНН'}</th>
                <th>{lang === 'ru' ? 'Город' : 'Шаар'}</th>
                <th>{tx(UI.common.status, lang)}</th>
                <th>Тариф</th>
                <th>{lang === 'ru' ? 'Баланс' : 'Баланс'}</th>
                <th>{lang === 'ru' ? '30д Контакты / RFQ' : '30к Байланыш / RFQ'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedUserId(u.id)}>
                  <td>
                    <div style={{ fontWeight: 600 }}>
                      {u.companyName ?? u.name}
                      {u.verifiedBadge && <span className="badge sla-ok" style={{ marginLeft: 6 }}>✓ Проверен</span>}
                      {u.isFounder && <span className="badge badge-dark" style={{ marginLeft: 6 }}>Основатель</span>}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {u.type === 'company' ? `${u.name} · ` : 'Физ. лицо · '}рег. {u.registeredAt}
                    </div>
                  </td>
                  <td>
                    <div>{maskPrivatePhone(u.phone, u.type, currentStaff.role)}</div>
                    {u.inn && <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>ИНН: {u.inn}</div>}
                  </td>
                  <td>{u.city}</td>
                  <td>
                    <span className={`badge ${u.status === 'blocked' ? 'sla-urgent' : u.verifiedBadge ? 'sla-ok' : ''}`}>
                      {tx(UI.accountStatuses[u.status], lang)}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-mid">{u.tariff.toUpperCase()}</span>
                    {u.tariffExpiresAt && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>до {u.tariffExpiresAt}</div>}
                  </td>
                  <td><strong>{formatSom(u.balance, lang)}</strong></td>
                  <td>
                    {u.contacts30d} / {u.rfq30d}
                    {u.linkedAccountIds.length > 0 && (
                      <div style={{ fontSize: 11, color: '#b42318' }}>Связан ({u.linkedAccountIds.length})</div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 360° Account Card Modal (FR-CRM-11..15) */}
      <Modal
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUserId(null)}
        title={selectedUser ? `${selectedUser.companyName ?? selectedUser.name} (${selectedUser.id})` : ''}
        wide
        footer={
          selectedUser && (
            <>
              {(canModify || isAm) && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setMTariff(selectedUser.tariff);
                    setMFounder(Boolean(selectedUser.isFounder));
                    setTariffModalOpen(true);
                  }}
                >
                  {lang === 'ru' ? 'Тариф / Основатель / Бонус' : 'Тарифти башкаруу'}
                </button>
              )}
              {canModify && selectedUser.status !== 'blocked' && (
                <button type="button" className="btn" onClick={() => setBlockModalOpen(true)}>
                  <Ban size={14} /> {lang === 'ru' ? 'Блокировать' : 'Бөгөттөө'}
                </button>
              )}
              {canModify && selectedUser.status === 'blocked' && (
                <button type="button" className="btn btn-primary" onClick={() => unblockUser(selectedUser.id)}>
                  <Unlock size={14} /> {lang === 'ru' ? 'Разблокировать' : 'Бөгөттөн чыгаруу'}
                </button>
              )}
              <button type="button" className="btn btn-primary" onClick={() => setSelectedUserId(null)}>
                {tx(UI.common.close, lang)}
              </button>
            </>
          )
        }
      >
        {selectedUser && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Top summary */}
            <div className="form-row-2">
              <div className="context-card">
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{lang === 'ru' ? 'Профиль и контакты' : 'Профиль'}</div>
                <div>{selectedUser.name} · {selectedUser.city}</div>
                <div>Тел: <strong>{maskPrivatePhone(selectedUser.phone, selectedUser.type, currentStaff.role)}</strong></div>
                <div>E-mail: {selectedUser.email}</div>
                {selectedUser.inn && <div>ИНН: {selectedUser.inn}</div>}
                {selectedUser.requisites && <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 4 }}>{selectedUser.requisites}</div>}
              </div>

              <div className="context-card">
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{lang === 'ru' ? 'Метрики 30д, тариф и баланс' : 'Метрикалар жана баланс'}</div>
                <div>Тариф: <strong>{selectedUser.tariff.toUpperCase()}</strong> {selectedUser.tariffExpiresAt ? `(до ${selectedUser.tariffExpiresAt})` : ''}</div>
                <div>Баланс: <strong>{formatSom(selectedUser.balance, lang)}</strong></div>
                <div>Запросы контактов (30д): <strong>{selectedUser.contacts30d}</strong> · Заявки RFQ: <strong>{selectedUser.rfq30d}</strong></div>
                <div>Жалобы: <strong>{selectedUser.complaintsCount}</strong> · Обращения: <strong>{userTickets.length}</strong></div>
              </div>
            </div>

            {/* FR-CRM-12 Company Verification */}
            {selectedUser.type === 'company' && (
              <div className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>
                    <FileText size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    {lang === 'ru' ? 'Проверка компании (FR-AUTH-05)' : 'Компанияны текшерүү'}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {selectedUser.docPreviewTitle ?? 'Документ не загружен'} {selectedUser.docNumber ? `· № ${selectedUser.docNumber}` : ''}
                  </div>
                </div>
                {canModify && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => verifyCompany(selectedUser.id, 'verified')}>
                      <CheckCircle2 size={13} /> {lang === 'ru' ? 'Подтвердить' : 'Ырастоо'}
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => verifyCompany(selectedUser.id, 'request_docs')}>
                      {lang === 'ru' ? 'Запросить документы' : 'Документ суроо'}
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => verifyCompany(selectedUser.id, 'rejected')}>
                      {lang === 'ru' ? 'Отказать' : 'Баш тартуу'}
                    </button>
                    {selectedUser.verifiedBadge && (
                      <button type="button" className="btn btn-sm" onClick={() => verifyCompany(selectedUser.id, 'remove_badge')}>
                        {lang === 'ru' ? 'Снять бейдж' : 'Белгини алуу'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* FR-CRM-14 Linked accounts */}
            {selectedUser.linkedAccountIds.length > 0 && (
              <div className="card card-pad" style={{ borderColor: '#fecdca' }}>
                <strong style={{ fontSize: 13 }}>
                  <Link2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  {lang === 'ru' ? `Связанные аккаунты (общее устройство ${selectedUser.deviceId} или фото):` : 'Байланышкан аккаунттар:'}
                </strong>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                  {selectedUser.linkedAccountIds.map((lid) => {
                    const linked = users.find((x) => x.id === lid);
                    return (
                      <button key={lid} type="button" className="btn btn-sm" onClick={() => setSelectedUserId(lid)}>
                        {linked ? `${linked.companyName ?? linked.name} (${tx(UI.accountStatuses[linked.status], lang)})` : lid}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Listings, RFQs, Finance, Imports & Calltracking */}
            <div className="form-row-2">
              <div className="card card-pad">
                <strong style={{ fontSize: 13 }}>{lang === 'ru' ? `Объявления в работе (${userListings.length})` : `Жарыялар (${userListings.length})`}</strong>
                <div style={{ fontSize: 12, marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {userListings.length === 0 ? (
                    <span style={{ color: 'var(--text-muted)' }}>Нет в очереди модерации</span>
                  ) : (
                    userListings.map((l) => (
                      <div key={l.id}>• {tx(l.title, lang)} ({l.listingStatus ?? l.itemType})</div>
                    ))
                  )}
                </div>
                <strong style={{ fontSize: 13, display: 'block', marginTop: 10 }}>
                  {lang === 'ru' ? `Заявки RFQ (${userRfqs.length}) · Платежи (${userFinance.length})` : 'RFQ & Төлөмдөр'}
                </strong>
                <div style={{ fontSize: 12, marginTop: 4 }}>
                  {userFinance.slice(0, 3).map((f) => (
                    <div key={f.id}>• {f.date}: {formatSom(f.amount, lang)} ({f.comment})</div>
                  ))}
                </div>
              </div>

              <div className="card card-pad">
                <strong style={{ fontSize: 13 }}>
                  <Upload size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                  {lang === 'ru' ? 'Импорт каталогов и коллтрекинг (Раздел 3)' : 'Импорт жана чалуулар'}
                </strong>
                <div style={{ fontSize: 12, marginTop: 6 }}>
                  {selectedUser.importReports?.map((ir) => (
                    <div key={ir.id}>• [{ir.format}] {ir.date}: +{ir.created} / обн.{ir.updated} / ош.{ir.errors}</div>
                  )) ?? <div style={{ color: 'var(--text-muted)' }}>Нет импортов</div>}
                </div>
                <div style={{ fontSize: 12, marginTop: 8 }}>
                  {selectedUser.callLogs?.map((cl) => (
                    <div key={cl.id}>
                      <PhoneCall size={11} style={{ marginRight: 4 }} />
                      {cl.time} · {cl.callerPhone} ({cl.status === 'answered' ? `${cl.durationSec}с` : 'пропущен'})
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Staff notes */}
            <div className="card card-pad">
              <strong style={{ fontSize: 13 }}>{lang === 'ru' ? 'Заметки сотрудников' : 'Кызматкерлердин эскертүүлөрү'}</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: '8px 0' }}>
                {selectedUser.staffNotes.length === 0 ? (
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Заметок пока нет</span>
                ) : (
                  selectedUser.staffNotes.map((n) => (
                    <div key={n.id} style={{ fontSize: 12, padding: '6px 8px', background: 'var(--bg-surface-alt)', borderRadius: 6 }}>
                      <strong>{n.author}</strong> ({n.time}): {n.text}
                    </div>
                  ))
                )}
              </div>
              <form
                style={{ display: 'flex', gap: 8 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  addUserStaffNote(selectedUser.id, noteDraft);
                  setNoteDraft('');
                }}
              >
                <input className="input" value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder="Добавить внутреннюю заметку..." />
                <button type="submit" className="btn btn-primary">{tx(UI.common.save, lang)}</button>
              </form>
            </div>
          </div>
        )}
      </Modal>

      {/* Block User Modal (FR-CRM-13) */}
      <Modal
        open={blockModalOpen}
        onClose={() => setBlockModalOpen(false)}
        title={lang === 'ru' ? 'Блокировка пользователя и ЧС (FR-CRM-13)' : 'Колдонуучуну бөгөттөө'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setBlockModalOpen(false)}>{tx(UI.common.cancel, lang)}</button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (selectedUser) {
                  blockUser(selectedUser.id, blockReason, blockDuration);
                }
                setBlockModalOpen(false);
              }}
            >
              {lang === 'ru' ? 'Заблокировать и скрыть объявления' : 'Бөгөттөө'}
            </button>
          </>
        }
      >
        <div className="form-grid">
          <div className="field">
            <label>{lang === 'ru' ? 'Причина из списка' : 'Себеби'}</label>
            <select className="select" value={blockReason} onChange={(e) => setBlockReason(e.target.value)}>
              <option value="Мошенничество / предоплата на карту">Мошенничество / предоплата на карту</option>
              <option value="Массовый спам и дубли объявлений">Массовый спам и дубли объявлений</option>
              <option value="Фейковые заявки и обход правил платформы">Фейковые заявки и обход правил</option>
            </select>
          </div>
          <div className="field">
            <label>{lang === 'ru' ? 'Срок блокировки' : 'Мөөнөтү'}</label>
            <select className="select" value={blockDuration} onChange={(e) => setBlockDuration(e.target.value as '24h' | '7d' | 'forever')}>
              <option value="24h">24 часа</option>
              <option value="7d">7 дней</option>
              <option value="forever">Навсегда (ЧС номера и устройства)</option>
            </select>
          </div>
        </div>
      </Modal>

      {/* Manual Tariff / Founder Modal (FR-CRM-15) */}
      <Modal
        open={tariffModalOpen}
        onClose={() => setTariffModalOpen(false)}
        title={lang === 'ru' ? 'Тариф, статус «Основатель» и бонус (FR-CRM-15)' : 'Тарифти кол менен кошуу'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setTariffModalOpen(false)}>{tx(UI.common.cancel, lang)}</button>
            <button type="submit" form="manual-tariff-form" className="btn btn-primary">{tx(UI.common.save, lang)}</button>
          </>
        }
      >
        <form
          id="manual-tariff-form"
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            if (!selectedUser || !mComment.trim()) return;
            setUserTariffManual(selectedUser.id, mTariff, Math.max(1, Number(mDays) || 30), mFounder, mComment.trim());
            setMComment('');
            setTariffModalOpen(false);
          }}
        >
          <div className="form-row-2">
            <div className="field">
              <label>Тариф</label>
              <select className="select" value={mTariff} onChange={(e) => setMTariff(e.target.value as TariffPlanId)}>
                <option value="free">Базовый</option>
                <option value="start">Старт</option>
                <option value="business">Бизнес</option>
                <option value="premium">Премиум</option>
              </select>
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Продлить / бонус (дней)' : 'Узартуу / бонус (күн)'}</label>
              <input className="input" type="number" min={1} value={mDays} onChange={(e) => setMDays(e.target.value)} />
            </div>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input type="checkbox" checked={mFounder} onChange={(e) => setMFounder(e.target.checked)} />
            <span>{lang === 'ru' ? 'Статус «Основатель» (раздел 5.3 ТЗ на сайт)' : '«Негиздөөчү» статусу'}</span>
          </label>
          <div className="field">
            <label>{lang === 'ru' ? 'Комментарий (обязательно для журнала)' : 'Комментарий (милдеттүү)'}</label>
            <input className="input" required value={mComment} onChange={(e) => setMComment(e.target.value)} placeholder="Договорённость при подключении / промо-период" />
          </div>
        </form>
      </Modal>
    </div>
  );
};
