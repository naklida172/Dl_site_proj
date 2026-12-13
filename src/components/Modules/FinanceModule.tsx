import React, { useState } from 'react';
import { Check, Download, FileSpreadsheet, Mail, Plus, ShieldAlert, X } from 'lucide-react';
import { UI, formatSom, tx } from '../../i18n/translations';
import { useAppData } from '../../store/AppDataContext';
import { FinanceOpType } from '../../types';
import { download1CExport, downloadCsv, downloadHtmlDoc, getAccess } from '../../utils/crmUtils';

export const FinanceModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    currentStaff,
    users,
    financeOps,
    invoices,
    reconRows,
    tariffs,
    promoCodes,
    limits,
    createManualFinanceOp,
    reviewPendingRefund,
    createInvoiceOrAct,
    emailInvoice,
    resolveReconRow,
    updateTariffPrice,
    addPromoCode,
  } = useAppData();

  const canWrite = getAccess(currentStaff.role, 'finance') === 'full';
  const isAdmin = currentStaff.role === 'admin';
  const companies = users.filter((u) => u.type === 'company');

  const [typeFilter, setTypeFilter] = useState<'all' | FinanceOpType>('all');
  const [opCompanyId, setOpCompanyId] = useState(companies[0]?.id ?? 'u_alatoo');
  const [opType, setOpType] = useState<FinanceOpType>('bank_transfer');
  const [opAmount, setOpAmount] = useState('5000');
  const [opComment, setOpComment] = useState('');

  const [invCompanyId, setInvCompanyId] = useState(companies[0]?.id ?? 'u_alatoo');
  const [invKind, setInvKind] = useState<'invoice' | 'act'>('invoice');
  const [invPeriod, setInvPeriod] = useState('Декабрь 2026');
  const [invAmount, setInvAmount] = useState('5900');

  const [promoCode, setPromoCode] = useState('');
  const [promoPct, setPromoPct] = useState('15');
  const [promoUses, setPromoUses] = useState('50');
  const [promoExp, setPromoExp] = useState('31.01.2027');

  const q = searchQuery.trim().toLowerCase();

  if (activeTab === 'manual_ops') {
    const pendingRefunds = financeOps.filter((f) => f.status === 'pending_admin');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="context-card">
          <strong>{lang === 'ru' ? 'Правило раздела 2.4 и FR-CRM-03:' : '2.4-бөлүм эрежеси:'}</strong>{' '}
          {lang === 'ru'
            ? `Сумму в балансе нельзя править напрямую — только через операцию с причиной и автором. Возвраты свыше ${formatSom(limits.refundApprovalThreshold, lang)} проводит финансист и подтверждает администратор.`
            : `Балансты түз оңдоого болбойт. ${formatSom(limits.refundApprovalThreshold, lang)} жогору кайтарууну админ бекитет.`}
        </div>

        {/* FR-CRM-03 Pending Admin Approvals */}
        {pendingRefunds.length > 0 && (
          <div className="card card-pad" style={{ borderColor: '#fecdca' }}>
            <strong style={{ fontSize: 14, display: 'block', marginBottom: 10 }}>
              <ShieldAlert size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              {lang === 'ru'
                ? `Очередь подтверждения возвратов > ${formatSom(limits.refundApprovalThreshold, lang)} (FR-CRM-03)`
                : 'Админдин бекитүүсүн күткөн кайтаруулар'}
            </strong>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {pendingRefunds.map((op) => (
                <div key={op.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{op.companyName} · {formatSom(Math.abs(op.amount), lang)}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {op.comment} · Инициатор: {op.author} ({op.date})
                    </div>
                  </div>
                  {isAdmin ? (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => reviewPendingRefund(op.id, true)}>
                        <Check size={13} /> {lang === 'ru' ? 'Подтвердить возврат' : 'Бекитүү'}
                      </button>
                      <button type="button" className="btn btn-sm" onClick={() => reviewPendingRefund(op.id, false)}>
                        <X size={13} /> {tx(UI.common.reject, lang)}
                      </button>
                    </div>
                  ) : (
                    <span className="badge sla-urgent">{lang === 'ru' ? 'Ожидает Администратора' : 'Админди күтүүдө'}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {canWrite ? (
          <div className="card card-pad">
            <strong style={{ fontSize: 14, display: 'block', marginBottom: 12 }}>
              {lang === 'ru' ? 'Провести ручную операцию (FR-CRM-41)' : 'Кол операция өткөрүү (FR-CRM-41)'}
            </strong>
            <form
              className="form-grid"
              onSubmit={(e) => {
                e.preventDefault();
                if (!opComment.trim()) return;
                createManualFinanceOp({
                  companyId: opCompanyId,
                  type: opType,
                  amount: Number(opAmount) || 0,
                  comment: opComment,
                });
                setOpComment('');
              }}
            >
              <div className="form-row-2">
                <div className="field">
                  <label>{lang === 'ru' ? 'Компания' : 'Компания'}</label>
                  <select className="select" value={opCompanyId} onChange={(e) => setOpCompanyId(e.target.value)}>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>{c.companyName ?? c.name} (Баланс: {formatSom(c.balance, lang)})</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>{lang === 'ru' ? 'Тип операции' : 'Операция түрү'}</label>
                  <select className="select" value={opType} onChange={(e) => setOpType(e.target.value as FinanceOpType)}>
                    <option value="bank_transfer">Зачислить безналичную оплату по счёту</option>
                    <option value="bonus">Начислить бонус на баланс</option>
                    <option value="refund_balance">Возврат на баланс</option>
                    <option value="refund_card">Возврат на карту (через агрегатор)</option>
                  </select>
                </div>
              </div>
              <div className="form-row-2">
                <div className="field">
                  <label>{lang === 'ru' ? 'Сумма (сом)' : 'Суммасы (сом)'}</label>
                  <input type="number" className="input" min={1} required value={opAmount} onChange={(e) => setOpAmount(e.target.value)} />
                </div>
                <div className="field">
                  <label>{lang === 'ru' ? 'Причина / № счёта (обязательно)' : 'Себеби (милдеттүү)'}</label>
                  <input className="input" required value={opComment} onChange={(e) => setOpComment(e.target.value)} placeholder="Платёжное поручение № ... или причина возврата" />
                </div>
              </div>
              <div>
                <button type="submit" className="btn btn-primary">{lang === 'ru' ? 'Провести операцию' : 'Өткөрүү'}</button>
              </div>
            </form>
          </div>
        ) : (
          <div className="card card-pad">{tx(UI.common.viewOnly, lang)}</div>
        )}
      </div>
    );
  }

  if (activeTab === 'invoices') {
    const handlePrintDoc = (inv: typeof invoices[number]) => {
      const html = `
        <h1>mebel.kg · ${inv.kind === 'invoice' ? 'СЧЁТ НА ОПЛАТУ' : 'АКТ ВЫПОЛНЕННЫХ РАБОТ'} № ${inv.number}</h1>
        <div class="meta">Период: ${inv.period} · Статус: ${inv.status}</div>
        <p><strong>Поставщик:</strong> ОсОО «Мебель КейДжи Платформа», ИНН 01010202610001</p>
        <p><strong>Плательщик:</strong> ${inv.companyName}, ИНН ${inv.inn}<br/>${inv.requisites}</p>
        <table>
          <thead><tr><th>№</th><th>Наименование услуги</th><th>Сумма (сом)</th></tr></thead>
          <tbody><tr><td>1</td><td>Размещение каталога и лиды на mebel.kg (${inv.period})</td><td><strong>${inv.amount.toLocaleString('ru-RU')}</strong></td></tr></tbody>
        </table>
        <div class="stamp">ЭЦП / Печать admin.mebel.kg</div>
      `;
      downloadHtmlDoc(`${inv.number}.html`, html);
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {canWrite && (
          <div className="card card-pad">
            <strong style={{ fontSize: 14, display: 'block', marginBottom: 10 }}>
              {lang === 'ru' ? 'Сформировать счёт или закрывающий акт (FR-CRM-42)' : 'Эсеп же акт түзүү'}
            </strong>
            <form
              style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}
              onSubmit={(e) => {
                e.preventDefault();
                createInvoiceOrAct({
                  companyId: invCompanyId,
                  kind: invKind,
                  period: invPeriod,
                  amount: Number(invAmount) || 0,
                });
              }}
            >
              <select className="select" style={{ width: 'auto' }} value={invCompanyId} onChange={(e) => setInvCompanyId(e.target.value)}>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>{c.companyName ?? c.name}</option>
                ))}
              </select>
              <select className="select" style={{ width: 'auto' }} value={invKind} onChange={(e) => setInvKind(e.target.value as 'invoice' | 'act')}>
                <option value="invoice">Счёт (PDF/HTML)</option>
                <option value="act">Акт за месяц</option>
              </select>
              <input className="input" style={{ width: 160 }} value={invPeriod} onChange={(e) => setInvPeriod(e.target.value)} />
              <input className="input" style={{ width: 120 }} type="number" value={invAmount} onChange={(e) => setInvAmount(e.target.value)} />
              <button type="submit" className="btn btn-primary"><Plus size={14} /> {tx(UI.common.create, lang)}</button>
            </form>
          </div>
        )}

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Документ</th>
                <th>Компания / ИНН</th>
                <th>Период</th>
                <th>{tx(UI.common.amount, lang)}</th>
                <th>{tx(UI.common.status, lang)}</th>
                <th>{tx(UI.common.actions, lang)}</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td><strong>{inv.number}</strong></td>
                  <td>
                    <div>{inv.companyName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>ИНН: {inv.inn}</div>
                  </td>
                  <td>{inv.period}</td>
                  <td><strong>{formatSom(inv.amount, lang)}</strong></td>
                  <td>
                    <span className="badge badge-mid">{inv.status}</span>
                    {inv.emailedAt && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>e-mail: {inv.emailedAt}</div>}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn btn-sm" onClick={() => handlePrintDoc(inv)}>
                        <Download size={12} /> PDF/HTML
                      </button>
                      {canWrite && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => emailInvoice(inv.id)}>
                          <Mail size={12} /> E-mail
                        </button>
                      )}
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

  if (activeTab === 'reconciliation') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'Суточная сверка с агрегатором (FR-CRM-43) и выгрузка в 1С (FR-CRM-44)' : 'Салыштыруу жана 1С экспорт'}
            </strong>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => download1CExport(`1C_mebel_kg_${new Date().toISOString().slice(0, 10)}.txt`, financeOps)}
            >
              <Download size={14} /> {lang === 'ru' ? 'Выгрузка для 1С' : '1С экспорт'}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() =>
                downloadCsv(
                  'buhgalteriya_mebel_kg.csv',
                  ['ID', 'Дата', 'Компания', 'Тип', 'Сумма', 'Статус', 'Комментарий'],
                  financeOps.map((o) => [o.id, o.date, o.companyName, o.type, o.amount, o.status, o.comment])
                )
              }
            >
              <FileSpreadsheet size={14} /> {tx(UI.common.exportCsv, lang)}
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID шлюза / Дата</th>
                <th>Компания</th>
                <th>CRM сумма</th>
                <th>Агрегатор</th>
                <th>{tx(UI.common.status, lang)}</th>
                <th>{tx(UI.common.actions, lang)}</th>
              </tr>
            </thead>
            <tbody>
              {reconRows.map((row) => (
                <tr key={row.id} style={row.status === 'mismatch' ? { background: '#fef3f2' } : undefined}>
                  <td>
                    <strong>{row.externalId}</strong>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{row.date}</div>
                  </td>
                  <td>
                    <div>{row.companyName}</div>
                    {row.note && <div style={{ fontSize: 11.5, color: '#b42318' }}>{row.note}</div>}
                  </td>
                  <td>{formatSom(row.crmAmount, lang)}</td>
                  <td><strong>{formatSom(row.aggregatorAmount, lang)}</strong></td>
                  <td>
                    <span className={`badge ${row.status === 'mismatch' ? 'sla-urgent' : 'sla-ok'}`}>
                      {row.status === 'mismatch' ? 'Расхождение' : row.status === 'matched' ? 'Совпало' : 'Урегулировано'}
                    </span>
                  </td>
                  <td>
                    {canWrite && row.status === 'mismatch' && (
                      <button type="button" className="btn btn-sm" onClick={() => resolveReconRow(row.id)}>
                        <Check size={12} /> {lang === 'ru' ? 'Отметить сверенным' : 'Салыштырылды'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeTab === 'tariffs') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="context-card">
          {lang === 'ru'
            ? 'Правило раздела 0: при изменении цены тарифа новая цена действует для новых покупок; уже оплаченные услуги компаний не меняются.'
            : 'Жаңы баа жаңы сатып алууларга гана колдонулат.'}
        </div>
        <div className="cards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {tariffs.map((t) => (
            <div key={t.id} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{tx(t.name, lang)}</strong>
                <span className="badge">{t.id.toUpperCase()}</span>
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Цена / мес (сом)' : 'Баасы / ай'}</label>
                <input
                  type="number"
                  className="input"
                  disabled={!canWrite}
                  value={t.monthlyPrice}
                  onChange={(e) => updateTariffPrice(t.id, Math.max(0, Number(e.target.value) || 0), t.listingLimit, t.includedLeads)}
                />
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Лимит объявлений: <strong>{t.listingLimit}</strong> · Лидов включено: <strong>{t.includedLeads}</strong>
              </div>
            </div>
          ))}
        </div>

        <div className="card card-pad">
          <strong style={{ fontSize: 14, display: 'block', marginBottom: 10 }}>Промокоды</strong>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {promoCodes.map((p) => (
              <span key={p.id} className="badge badge-mid">
                <strong>{p.code}</strong> · -{p.discountPct}% · {p.usedCount}/{p.maxUses} · до {p.expiresAt}
              </span>
            ))}
          </div>
          {canWrite && (
            <form
              style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
              onSubmit={(e) => {
                e.preventDefault();
                addPromoCode(promoCode, Number(promoPct) || 10, Number(promoUses) || 50, promoExp);
                setPromoCode('');
              }}
            >
              <input className="input" style={{ width: 150 }} placeholder="Код (WINTER25)" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} />
              <input className="input" style={{ width: 90 }} type="number" placeholder="%" value={promoPct} onChange={(e) => setPromoPct(e.target.value)} />
              <input className="input" style={{ width: 90 }} type="number" placeholder="Лимит" value={promoUses} onChange={(e) => setPromoUses(e.target.value)} />
              <input className="input" style={{ width: 130 }} value={promoExp} onChange={(e) => setPromoExp(e.target.value)} />
              <button type="submit" className="btn btn-primary"><Plus size={14} /> {tx(UI.common.add, lang)}</button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Payments Journal (FR-CRM-40)
  const filteredOps = financeOps.filter((op) => {
    if (typeFilter !== 'all' && op.type !== typeFilter) return false;
    if (q && !`${op.companyName} ${op.comment} ${op.id}`.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <div>
      <div className="toolbar-row">
        <div className="hscroll-strip">
          {(['all', 'tariff', 'promo', 'lead', 'bank_transfer', 'refund_card', 'refund_balance'] as const).map((tp) => (
            <button
              key={tp}
              type="button"
              className={`subnav-pill ${typeFilter === tp ? 'active' : ''}`}
              onClick={() => setTypeFilter(tp)}
            >
              {tp === 'all' ? tx(UI.common.all, lang) : tx(UI.financeTypes[tp], lang)}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn"
          onClick={() =>
            downloadCsv(
              'mebel_kg_payments.csv',
              ['ID', 'Дата', 'Компания', 'Тип', 'Сумма', 'Статус', 'Комментарий', 'Автор'],
              filteredOps.map((o) => [o.id, o.date, o.companyName, o.type, o.amount, o.status, o.comment, o.author])
            )
          }
        >
          <Download size={14} /> {tx(UI.common.exportCsv, lang)}
        </button>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Дата / ID</th>
              <th>Компания</th>
              <th>Тип операции</th>
              <th>{tx(UI.common.amount, lang)}</th>
              <th>{tx(UI.common.status, lang)}</th>
              <th>Комментарий / Автор</th>
            </tr>
          </thead>
          <tbody>
            {filteredOps.map((op) => (
              <tr key={op.id}>
                <td>
                  <strong>{op.date}</strong>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{op.id}</div>
                </td>
                <td><strong>{op.companyName}</strong></td>
                <td><span className="badge">{tx(UI.financeTypes[op.type], lang)}</span></td>
                <td><strong style={{ color: op.amount < 0 ? '#b42318' : '#067647' }}>{formatSom(op.amount, lang)}</strong></td>
                <td>
                  <span className={`badge ${op.status === 'pending_admin' ? 'sla-urgent' : op.status === 'completed' ? 'sla-ok' : ''}`}>
                    {op.status === 'pending_admin' ? 'Ждёт Админа' : op.status === 'completed' ? 'Проведено' : 'Отклонено'}
                  </span>
                </td>
                <td>
                  <div>{op.comment}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {op.author}{op.approvedBy ? ` · Подтвердил: ${op.approvedBy}` : ''}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
