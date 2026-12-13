import React, { useState } from 'react';
import { AlertTriangle, Ban, Check, Forward, ShieldAlert, X } from 'lucide-react';
import { UI, formatSom, tx } from '../../i18n/translations';
import { useAppData } from '../../store/AppDataContext';
import { LeadCategoryRule } from '../../types';
import { getAccess } from '../../utils/crmUtils';

export const RfqModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    currentStaff,
    rfqs,
    users,
    categories,
    leadRules,
    disputes,
    reviewSuspiciousRfq,
    updateLeadRule,
    resolveLeadDispute,
  } = useAppData();

  const isReadOnly = getAccess(currentStaff.role, 'rfq') !== 'full';
  const [forwardCompany, setForwardCompany] = useState<string>(users.find((u) => u.type === 'company')?.id ?? 'u_alatoo');

  const companies = users.filter((u) => u.type === 'company' && u.status !== 'blocked');
  const q = searchQuery.trim().toLowerCase();

  if (activeTab === 'suspicious') {
    const suspiciousList = rfqs.filter((r) => r.suspicious);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'Подозрительные заявки (ручная проверка FR-RFQ-03)' : 'Шектүү өтүнмөлөр (FR-RFQ-03)'}
            </strong>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {lang === 'ru' ? 'Пропущенная заявка доставляется компаниям <= 1 мин.' : 'Өткөрүлгөн өтүнмө 1 мүнөт ичинде жеткирилет.'}
            </div>
          </div>
          {isReadOnly && <span className="badge badge-mid">{tx(UI.common.viewOnly, lang)}</span>}
        </div>

        {suspiciousList.length === 0 ? (
          <div className="card card-pad" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
            {lang === 'ru' ? 'Подозрительных заявок нет' : 'Шектүү өтүнмө жок'}
          </div>
        ) : (
          suspiciousList.map((r) => (
            <div key={r.id} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10, borderColor: '#fecdca' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="badge badge-dark">{r.number}</span>
                  <span className="badge sla-urgent"><AlertTriangle size={11} /> {r.suspiciousReason ? tx(r.suspiciousReason, lang) : 'Проверка'}</span>
                </div>
                <strong>{formatSom(r.budget, lang)}</strong>
              </div>
              <div>
                <strong>{r.buyerName}</strong> ({r.buyerPhone}) · {r.city} · {r.createdAt}
              </div>
              <div style={{ fontSize: 13 }}>{tx(r.summary, lang)}</div>

              {!isReadOnly && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', paddingTop: 8, borderTop: '1px solid var(--border)' }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => reviewSuspiciousRfq(r.id, 'pass')}>
                    <Check size={13} /> {lang === 'ru' ? 'Пропустить' : 'Өткөрүү'}
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => reviewSuspiciousRfq(r.id, 'reject')}>
                    <X size={13} /> {lang === 'ru' ? 'Отклонить' : 'Четке кагуу'}
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => reviewSuspiciousRfq(r.id, 'blacklist')}>
                    <Ban size={13} /> {lang === 'ru' ? 'Номер в ЧС' : 'Кара тизмеге'}
                  </button>
                  <select className="select" style={{ width: 'auto', height: 28 }} value={forwardCompany} onChange={(e) => setForwardCompany(e.target.value)}>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>{c.companyName ?? c.name}</option>
                    ))}
                  </select>
                  <button type="button" className="btn btn-sm" onClick={() => reviewSuspiciousRfq(r.id, 'forward', forwardCompany)}>
                    <Forward size={13} /> {lang === 'ru' ? 'Переслать компании' : 'Компанияга жөнөтүү'}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    );
  }

  if (activeTab === 'disputes') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              <span className="stage-pill m2" style={{ marginRight: 8 }}>M2</span>
              {lang === 'ru' ? 'Споры по лидам (FR-CRM-33 · SLA <= 48 ч)' : 'Лид талаштары (FR-CRM-33)'}
            </strong>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {lang === 'ru' ? 'При решении «Вернуть на баланс» средства зачисляются компании автоматически.' : 'Кайтаруу баланска автоматтык түрдө кошулат.'}
            </div>
          </div>
          {isReadOnly && <span className="badge badge-mid">{tx(UI.common.viewOnly, lang)}</span>}
        </div>

        {disputes.map((d) => (
          <div key={d.id} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="badge badge-dark">{d.rfqNumber}</span>
                <strong>{d.companyName}</strong>
                {d.status === 'open' ? (
                  <span className="badge sla-urgent">SLA: {d.slaHoursLeft}ч / 48ч</span>
                ) : (
                  <span className="badge sla-ok">{d.status === 'refunded' ? 'Возвращено на баланс' : 'Отказано'}</span>
                )}
              </div>
              <strong>{formatSom(d.leadPrice, lang)}</strong>
            </div>
            <div className="form-row-2">
              <div className="context-card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{lang === 'ru' ? 'Причина компании:' : 'Компания себеби:'}</div>
                <div style={{ marginTop: 2 }}>{tx(d.companyReason, lang)}</div>
              </div>
              <div className="context-card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{lang === 'ru' ? 'Ответ покупателя на опрос:' : 'Сатып алуучунун жообу:'}</div>
                <div style={{ marginTop: 2 }}>{tx(d.buyerSurvey, lang)}</div>
              </div>
            </div>
            {!isReadOnly && d.status === 'open' && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => resolveLeadDispute(d.id, 'refund')}>
                  <Check size={13} /> {lang === 'ru' ? `Вернуть на баланс (+${formatSom(d.leadPrice, lang)})` : 'Баланска кайтаруу'}
                </button>
                <button type="button" className="btn btn-sm" onClick={() => resolveLeadDispute(d.id, 'reject')}>
                  <X size={13} /> {lang === 'ru' ? 'Отказать' : 'Баш тартуу'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (activeTab === 'lead_settings') {
    return (
      <div>
        <div className="toolbar-row">
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Настройки распределения и цены лидов по категориям (FR-CRM-32)' : 'Лид эрежелери жана баалары'}
          </strong>
          {isReadOnly && <span className="badge badge-mid">{tx(UI.common.viewOnly, lang)}</span>}
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'ru' ? 'Категория' : 'Категория'}</th>
                <th>{lang === 'ru' ? 'Режим распределения (FR-RFQ-04/05)' : 'Бөлүштүрүү режими'}</th>
                <th>{lang === 'ru' ? 'Макс. получателей' : 'Макс. алуучу'}</th>
                <th>{lang === 'ru' ? 'Цена лида (сом · FR-RFQ-06)' : 'Лид баасы (сом)'}</th>
              </tr>
            </thead>
            <tbody>
              {leadRules.map((rule) => {
                const cat = categories.find((c) => c.id === rule.categoryId);
                return (
                  <tr key={rule.categoryId}>
                    <td><strong>{cat ? tx(cat.name, lang) : rule.categoryId}</strong></td>
                    <td>
                      <select
                        className="select"
                        disabled={isReadOnly}
                        value={rule.mode}
                        onChange={(e) => updateLeadRule(rule.categoryId, { mode: e.target.value as LeadCategoryRule['mode'] })}
                      >
                        <option value="auction">Аукцион откликов</option>
                        <option value="queue">Очередь по рейтингу</option>
                        <option value="broadcast">Рассылка N компаниям</option>
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        className="input"
                        style={{ width: 90 }}
                        disabled={isReadOnly}
                        min={1}
                        max={15}
                        value={rule.maxRecipients}
                        onChange={(e) => updateLeadRule(rule.categoryId, { maxRecipients: Math.max(1, Number(e.target.value) || 1) })}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        className="input"
                        style={{ width: 110 }}
                        disabled={isReadOnly}
                        min={0}
                        step={50}
                        value={rule.leadPrice}
                        onChange={(e) => updateLeadRule(rule.categoryId, { leadPrice: Math.max(0, Number(e.target.value) || 0) })}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // All RFQ orders (FR-CRM-30)
  const filteredRfqs = rfqs.filter(
    (r) => !q || `${r.number} ${r.buyerName} ${r.buyerPhone} ${r.city} ${tx(r.summary, lang)}`.toLowerCase().includes(q)
  );

  return (
    <div>
      <div className="toolbar-row">
        <strong style={{ fontSize: 15 }}>
          {lang === 'ru' ? 'Контроль заявок на заказ (FR-CRM-30)' : 'Буйрутма өтүнмөлөрү (FR-CRM-30)'}
        </strong>
        {rfqs.some((r) => r.suspicious) && (
          <span className="badge sla-urgent">
            <ShieldAlert size={12} /> {rfqs.filter((r) => r.suspicious).length} {lang === 'ru' ? 'подозрительных' : 'шектүү'}
          </span>
        )}
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>№ / Дата</th>
              <th>{lang === 'ru' ? 'Категория и заказ' : 'Категория'}</th>
              <th>{lang === 'ru' ? 'Покупатель' : 'Сатып алуучу'}</th>
              <th>{lang === 'ru' ? 'Кому ушла / Кто взял' : 'Ким алды'}</th>
              <th>{lang === 'ru' ? 'Ответ на опрос' : 'Опрос жообу'}</th>
              <th>{tx(UI.common.status, lang)}</th>
            </tr>
          </thead>
          <tbody>
            {filteredRfqs.map((r) => {
              const cat = categories.find((c) => c.id === r.categoryId);
              const claimed = users.find((u) => u.id === r.claimedByCompanyId);
              const sentNames = r.sentToCompanyIds.map((id) => users.find((u) => u.id === id)?.companyName ?? id).join(', ');
              return (
                <tr key={r.id}>
                  <td>
                    <span className="badge badge-dark">{r.number}</span>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{r.createdAt}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{cat ? tx(cat.name, lang) : r.categoryId} · {formatSom(r.budget, lang)}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{tx(r.summary, lang)}</div>
                  </td>
                  <td>
                    <div>{r.buyerName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{r.city} · {r.buyerPhone}</div>
                  </td>
                  <td style={{ fontSize: 12 }}>
                    <div>{lang === 'ru' ? 'Ушла:' : 'Жөнөтүлдү:'} {sentNames || '—'}</div>
                    <div><strong>{lang === 'ru' ? 'Взял:' : 'Алды:'}</strong> {claimed ? claimed.companyName : '—'}</div>
                  </td>
                  <td style={{ fontSize: 12 }}>{r.buyerSurveyAnswer ? tx(r.buyerSurveyAnswer, lang) : '—'}</td>
                  <td>
                    <span className={`badge ${r.suspicious ? 'sla-urgent' : 'badge-mid'}`}>
                      {r.suspicious ? 'Подозрительная' : tx(UI.rfqStatuses[r.status], lang)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
