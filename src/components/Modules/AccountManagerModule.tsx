import React, { useState } from 'react';
import { CalendarCheck2, CheckSquare, Download, FileBarChart2, Plus, Sparkles } from 'lucide-react';
import { UI, formatSom, tx } from '../../i18n/translations';
import { useAppData } from '../../store/AppDataContext';
import { AmPipelineStage, UserAccount } from '../../types';
import { downloadHtmlDoc, getAccess } from '../../utils/crmUtils';
import { Modal } from '../Layout/Modal';

export const AccountManagerModule: React.FC = () => {
  const {
    lang,
    activeTab,
    currentStaff,
    users,
    amTasks,
    updateAmPipeline,
    addAmTask,
    toggleAmTask,
    generateAutoRenewalTasks,
  } = useAppData();

  const canWrite = getAccess(currentStaff.role, 'account_mgr') === 'full';
  const amCompanies = users.filter((u) => u.type === 'company');

  const [reportCompany, setReportCompany] = useState<UserAccount | null>(null);
  const [declineCompany, setDeclineCompany] = useState<UserAccount | null>(null);
  const [declineReason, setDeclineReason] = useState('Высокая стоимость тарифа');

  const [taskCompanyId, setTaskCompanyId] = useState(amCompanies[0]?.id ?? 'u_alatoo');
  const [taskType, setTaskType] = useState<'call' | 'meeting' | 'renewal'>('call');
  const [taskDate, setTaskDate] = useState('16.12.2026');
  const [taskNote, setTaskNote] = useState('');

  if (activeTab === 'pipeline') {
    const stages: AmPipelineStage[] = ['contact', 'negotiation', 'connected', 'declined'];

    return (
      <div>
        <div className="toolbar-row">
          <strong style={{ fontSize: 15 }}>
            <span className="stage-pill e2" style={{ marginRight: 8 }}>Э2</span>
            {lang === 'ru' ? 'Воронка привлечения компаний (FR-CRM-72)' : 'Компанияларды кошуу воронкасы (FR-CRM-72)'}
          </strong>
        </div>

        <div className="kanban-board">
          {stages.map((stage) => {
            const list = amCompanies.filter((c) => (c.amPipelineStage ?? 'contact') === stage);
            return (
              <div key={stage} className="kanban-col">
                <div className="kanban-col-head">
                  <div className="kanban-col-title-row">
                    <span>{tx(UI.amStages[stage], lang)}</span>
                    <span className="badge badge-dark">{list.length}</span>
                  </div>
                </div>
                {list.map((c) => (
                  <div key={c.id} className="kanban-card">
                    <div className="kanban-card-title">{c.companyName ?? c.name}</div>
                    <div className="kanban-card-meta">
                      {c.city} · {c.tariff.toUpperCase()}
                    </div>
                    {c.amDeclineReason && (
                      <div style={{ fontSize: 11.5, color: '#b42318' }}>Причина: {c.amDeclineReason}</div>
                    )}
                    {canWrite && (
                      <div className="kanban-card-foot">
                        <select
                          className="select"
                          style={{ height: 28, fontSize: 11.5 }}
                          value={stage}
                          onChange={(e) => {
                            const next = e.target.value as AmPipelineStage;
                            if (next === 'declined') {
                              setDeclineCompany(c);
                            } else {
                              updateAmPipeline(c.id, next);
                            }
                          }}
                        >
                          <option value="contact">{tx(UI.amStages.contact, lang)}</option>
                          <option value="negotiation">{tx(UI.amStages.negotiation, lang)}</option>
                          <option value="connected">{tx(UI.amStages.connected, lang)}</option>
                          <option value="declined">{tx(UI.amStages.declined, lang)}</option>
                        </select>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        <Modal
          open={Boolean(declineCompany)}
          onClose={() => setDeclineCompany(null)}
          title={lang === 'ru' ? 'Причина отказа компании (FR-CRM-72)' : 'Баш тартуу себеби'}
          footer={
            <>
              <button type="button" className="btn" onClick={() => setDeclineCompany(null)}>{tx(UI.common.cancel, lang)}</button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (declineCompany) updateAmPipeline(declineCompany.id, 'declined', declineReason);
                  setDeclineCompany(null);
                }}
              >
                {tx(UI.common.save, lang)}
              </button>
            </>
          }
        >
          <div className="field">
            <label>{lang === 'ru' ? 'Укажите причину отказа' : 'Себеби'}</label>
            <input className="input" value={declineReason} onChange={(e) => setDeclineReason(e.target.value)} />
          </div>
        </Modal>
      </div>
    );
  }

  if (activeTab === 'tasks') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'Задачи и напоминания о продлении (FR-CRM-71)' : 'Тапшырмалар жана эскертүүлөр'}
            </strong>
          </div>
          {canWrite && (
            <button type="button" className="btn btn-primary" onClick={generateAutoRenewalTasks}>
              <Sparkles size={14} /> {lang === 'ru' ? 'Авто-задачи на продление (<= 14 дн.)' : 'Авто-тапшырма түзүү'}
            </button>
          )}
        </div>

        {canWrite && (
          <div className="card card-pad">
            <form
              style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!taskNote.trim()) return;
                const comp = amCompanies.find((c) => c.id === taskCompanyId);
                addAmTask({
                  companyId: taskCompanyId,
                  companyName: comp?.companyName ?? comp?.name ?? taskCompanyId,
                  type: taskType,
                  dueDate: taskDate,
                  note: taskNote.trim(),
                });
                setTaskNote('');
              }}
            >
              <select className="select" style={{ width: 'auto' }} value={taskCompanyId} onChange={(e) => setTaskCompanyId(e.target.value)}>
                {amCompanies.map((c) => (
                  <option key={c.id} value={c.id}>{c.companyName ?? c.name}</option>
                ))}
              </select>
              <select className="select" style={{ width: 'auto' }} value={taskType} onChange={(e) => setTaskType(e.target.value as 'call' | 'meeting' | 'renewal')}>
                <option value="call">Позвонить</option>
                <option value="meeting">Встреча</option>
                <option value="renewal">Продление тарифа</option>
              </select>
              <input className="input" style={{ width: 120 }} value={taskDate} onChange={(e) => setTaskDate(e.target.value)} />
              <input className="input" style={{ flex: 1, minWidth: 180 }} value={taskNote} onChange={(e) => setTaskNote(e.target.value)} placeholder="Суть задачи..." />
              <button type="submit" className="btn btn-primary"><Plus size={14} /> {tx(UI.common.add, lang)}</button>
            </form>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {amTasks.map((t) => (
            <div key={t.id} className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, opacity: t.done ? 0.65 : 1 }}>
              <div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                  <span className="badge badge-dark">{t.type.toUpperCase()}</span>
                  <strong>{t.companyName}</strong>
                  <span className="badge">{t.dueDate}</span>
                  {t.autoGenerated && <span className="badge sla-ok">Авто 14д</span>}
                </div>
                <div style={{ fontSize: 13 }}>{t.note}</div>
              </div>
              {canWrite && (
                <button type="button" className={`btn btn-sm ${t.done ? '' : 'btn-primary'}`} onClick={() => toggleAmTask(t.id)}>
                  <CheckSquare size={13} /> {t.done ? 'Выполнена' : 'Закрыть'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // My Companies Tab (FR-CRM-70 & FR-CRM-73)
  const exportClientReport = (c: UserAccount) => {
    const html = `
      <h1>Отчёт по эффективности на mebel.kg — ${c.companyName ?? c.name}</h1>
      <div class="meta">Тариф: ${c.tariff.toUpperCase()} (до ${c.tariffExpiresAt ?? 'бессрочно'}) · Город: ${c.city}</div>
      <table>
        <thead><tr><th>Показатель за 30 дней</th><th>Значение</th></tr></thead>
        <tbody>
          <tr><td>Запросы контактов («Показать телефон»)</td><td><strong>${c.contacts30d}</strong></td></tr>
          <tr><td>Полученные заявки на заказ (RFQ)</td><td><strong>${c.rfq30d}</strong></td></tr>
          <tr><td>Текущий баланс кабинета</td><td><strong>${c.balance.toLocaleString('ru-RU')} сом</strong></td></tr>
        </tbody>
      </table>
      <p style="margin-top: 16px;">Ваш аккаунт-менеджер: ${currentStaff.name} (admin.mebel.kg)</p>
    `;
    downloadHtmlDoc(`otchet_${c.id}.html`, html);
  };

  return (
    <div>
      <div className="toolbar-row">
        <strong style={{ fontSize: 15 }}>
          <span className="stage-pill e2" style={{ marginRight: 8 }}>Э2</span>
          {lang === 'ru' ? 'Мои компании-продавцы (FR-CRM-70, FR-CRM-73)' : 'Менин компанияларым (FR-CRM-70)'}
        </strong>
        <span className="badge">{amCompanies.length}</span>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Компания</th>
              <th>Тариф / Дата окончания</th>
              <th>Контактов за 30д</th>
              <th>Заявок RFQ (30д)</th>
              <th>Воронка</th>
              <th>{lang === 'ru' ? 'Отчёт клиенту (FR-CRM-73)' : 'Отчёт (FR-CRM-73)'}</th>
            </tr>
          </thead>
          <tbody>
            {amCompanies.map((c) => (
              <tr key={c.id}>
                <td>
                  <strong>{c.companyName ?? c.name}</strong>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{c.city} · {c.phone}</div>
                </td>
                <td>
                  <span className="badge badge-mid">{c.tariff.toUpperCase()}</span>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                    <CalendarCheck2 size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {c.tariffExpiresAt ?? 'Бессрочно'}
                  </div>
                </td>
                <td><strong>{c.contacts30d}</strong></td>
                <td><strong>{c.rfq30d}</strong></td>
                <td><span className="badge">{tx(UI.amStages[c.amPipelineStage ?? 'contact'], lang)}</span></td>
                <td>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setReportCompany(c)}>
                    <FileBarChart2 size={13} /> {lang === 'ru' ? 'Что вы получили' : 'Отчёт'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(reportCompany)}
        onClose={() => setReportCompany(null)}
        title={reportCompany ? `Отчёт за 30 дней · ${reportCompany.companyName ?? reportCompany.name}` : ''}
        footer={
          reportCompany && (
            <>
              <button type="button" className="btn" onClick={() => exportClientReport(reportCompany)}>
                <Download size={14} /> {lang === 'ru' ? 'Скачать отчёт клиенту' : 'Жүктөө'}
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setReportCompany(null)}>
                {tx(UI.common.close, lang)}
              </button>
            </>
          )
        }
      >
        {reportCompany && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="kpi-grid" style={{ marginBottom: 0 }}>
              <div className="kpi-card">
                <div className="kpi-label">Запросы контактов (30д)</div>
                <div className="kpi-value">{reportCompany.contacts30d}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Заявки на заказ (RFQ)</div>
                <div className="kpi-value">{reportCompany.rfq30d}</div>
              </div>
            </div>
            <div className="context-card">
              <div>Тариф: <strong>{reportCompany.tariff.toUpperCase()}</strong> (действует до {reportCompany.tariffExpiresAt ?? '—'})</div>
              <div>Баланс кабинета: <strong>{formatSom(reportCompany.balance, lang)}</strong></div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
