import React, { useState } from 'react';
import { Clock, Link2, MessageSquare, Plus, Send } from 'lucide-react';
import { UI, tx } from '../../i18n/translations';
import { useAppData } from '../../store/AppDataContext';
import { getAccess } from '../../utils/crmUtils';

export const SupportModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    currentStaff,
    tickets,
    users,
    replyTemplates,
    replySupportTicket,
    setSupportStatus,
    addReplyTemplate,
  } = useAppData();

  const canWrite = getAccess(currentStaff.role, 'support') === 'full';
  const [selectedId, setSelectedId] = useState<string>(tickets[0]?.id ?? '');
  const [replyText, setReplyText] = useState('');
  const [replyChannel, setReplyChannel] = useState<'email' | 'telegram' | 'live_chat'>('telegram');

  const [tplTitle, setTplTitle] = useState('');
  const [tplRu, setTplRu] = useState('');
  const [tplKy, setTplKy] = useState('');

  const q = searchQuery.trim().toLowerCase();

  if (activeTab === 'templates') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="toolbar-row">
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Шаблоны ответов на русском и кыргызском (FR-CRM-54)' : 'Жооп калыптары RU / KY (FR-CRM-54)'}
          </strong>
          {!canWrite && <span className="badge badge-mid">{tx(UI.common.viewOnly, lang)}</span>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
          {replyTemplates.map((tpl) => (
            <div key={tpl.id} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <strong>{tx(tpl.title, lang)}</strong>
              <div style={{ fontSize: 12, padding: 8, background: 'var(--bg-surface-alt)', borderRadius: 6 }}>
                <span className="badge" style={{ marginBottom: 4 }}>RU</span>
                <div>{tpl.ruText}</div>
              </div>
              <div style={{ fontSize: 12, padding: 8, background: 'var(--bg-surface-alt)', borderRadius: 6 }}>
                <span className="badge" style={{ marginBottom: 4 }}>KY</span>
                <div>{tpl.kyText}</div>
              </div>
            </div>
          ))}
        </div>

        {canWrite && (
          <div className="card card-pad">
            <strong style={{ fontSize: 14, display: 'block', marginBottom: 10 }}>
              {lang === 'ru' ? 'Новый шаблон ответа' : 'Жаңы калып'}
            </strong>
            <form
              className="form-grid"
              onSubmit={(e) => {
                e.preventDefault();
                if (!tplTitle.trim() || !tplRu.trim()) return;
                addReplyTemplate(tplTitle.trim(), tplTitle.trim(), tplRu.trim(), tplKy.trim() || tplRu.trim());
                setTplTitle('');
                setTplRu('');
                setTplKy('');
              }}
            >
              <input className="input" placeholder="Название шаблона" value={tplTitle} onChange={(e) => setTplTitle(e.target.value)} />
              <div className="form-row-2">
                <textarea className="textarea" placeholder="Текст RU" value={tplRu} onChange={(e) => setTplRu(e.target.value)} />
                <textarea className="textarea" placeholder="Текст KY" value={tplKy} onChange={(e) => setTplKy(e.target.value)} />
              </div>
              <div>
                <button type="submit" className="btn btn-primary"><Plus size={14} /> {tx(UI.common.add, lang)}</button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  const visibleTickets = tickets.filter((t) => {
    if (activeTab === 'live_chat' && t.channel !== 'live_chat') return false;
    if (q && !`${t.number} ${t.userName} ${tx(t.subject, lang)}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const activeTicket = visibleTickets.find((t) => t.id === selectedId) ?? visibleTickets[0] ?? null;
  const linkedUser = activeTicket ? users.find((u) => u.id === activeTicket.userId) : undefined;
  const userHistoryTickets = activeTicket ? tickets.filter((t) => t.userId === activeTicket.userId && t.id !== activeTicket.id) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="toolbar-row">
        <div>
          <strong style={{ fontSize: 15 }}>
            {activeTab === 'live_chat'
              ? lang === 'ru'
                ? 'Чат поддержки на сайте и в кабинете (Э2 · первый ответ <= 5 мин)'
                : 'Онлайн колдоо чаты (Э2)'
              : lang === 'ru'
              ? 'Очередь обращений (FR-CRM-52..53 · ответ <= 1 раб. дня)'
              : 'Кайрылуулар кезеги (FR-CRM-52)'}
          </strong>
        </div>
        {!canWrite && <span className="badge badge-mid">{tx(UI.common.viewOnly, lang)}</span>}
      </div>

      {visibleTickets.length === 0 ? (
        <div className="card card-pad" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          {tx(UI.common.nothingFound, lang)}
        </div>
      ) : (
        <div className="inspect-split">
          {/* Ticket list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {visibleTickets.map((t) => {
              const selected = activeTicket?.id === t.id;
              return (
                <div
                  key={t.id}
                  className="card card-pad"
                  style={{
                    cursor: 'pointer',
                    padding: 12,
                    borderColor: selected ? 'var(--accent)' : t.overdue ? '#fecdca' : undefined,
                    background: selected ? 'var(--bg-surface-alt)' : undefined,
                  }}
                  onClick={() => {
                    setSelectedId(t.id);
                    setReplyChannel(t.channel === 'live_chat' ? 'live_chat' : t.channel === 'telegram' ? 'telegram' : 'email');
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <span className="badge badge-dark">{t.number} · {t.channel}</span>
                    <span className={`badge ${t.overdue ? 'sla-urgent' : 'badge-mid'}`}>
                      <Clock size={10} /> {t.slaBadge}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{tx(t.subject, lang)}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', justifyContent: 'space-between' }}>
                    <span>{t.userName}</span>
                    <span className="badge">{tx(UI.ticketStatuses[t.status], lang)}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ticket details & context card (FR-CRM-53) */}
          {activeTicket && (
            <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                    <span className="badge badge-dark">{activeTicket.number}</span>
                    <span className={`badge ${activeTicket.overdue ? 'sla-urgent' : 'sla-ok'}`}>{activeTicket.slaBadge}</span>
                    <span className="badge">{activeTicket.createdAt}</span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: 15.5 }}>{tx(activeTicket.subject, lang)}</h3>
                </div>

                {canWrite && (
                  <select
                    className="select"
                    style={{ width: 'auto' }}
                    value={activeTicket.status}
                    onChange={(e) => setSupportStatus(activeTicket.id, e.target.value as typeof activeTicket.status)}
                  >
                    <option value="new">{tx(UI.ticketStatuses.new, lang)}</option>
                    <option value="in_work">{tx(UI.ticketStatuses.in_work, lang)}</option>
                    <option value="resolved">{tx(UI.ticketStatuses.resolved, lang)}</option>
                  </select>
                )}
              </div>

              {/* Embedded Context Card (FR-CRM-53) */}
              <div className="context-card">
                <div style={{ fontWeight: 700, fontSize: 12.5 }}>
                  <Link2 size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                  {lang === 'ru' ? 'Контекст без поиска (FR-CRM-53):' : 'Контекст (FR-CRM-53):'}
                </div>
                <div style={{ fontSize: 12.5, marginTop: 4 }}>
                  <strong>{linkedUser?.companyName ?? activeTicket.userName}</strong> ({linkedUser?.phone ?? '—'}, {linkedUser?.city ?? '—'})
                </div>
                {activeTicket.linkedEntityLabel && (
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                    Привязка: <strong>{activeTicket.linkedEntityLabel}</strong>
                  </div>
                )}
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 4 }}>
                  {lang === 'ru'
                    ? `История обращений пользователя: ${userHistoryTickets.length} предыдущих`
                    : `Мурунку кайрылуулар: ${userHistoryTickets.length}`}
                </div>
              </div>

              {/* Messages */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 260, overflowY: 'auto' }}>
                {activeTicket.messages.map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      alignSelf: msg.isStaff ? 'flex-end' : 'flex-start',
                      maxWidth: '88%',
                      padding: '8px 12px',
                      borderRadius: 10,
                      background: msg.isStaff ? 'var(--accent)' : 'var(--bg-well)',
                      color: msg.isStaff ? 'var(--accent-fg)' : 'var(--text-primary)',
                    }}
                  >
                    <div style={{ fontSize: 11, opacity: 0.78, marginBottom: 2 }}>
                      {msg.sender} · {msg.time} · {msg.channel}
                    </div>
                    <div style={{ fontSize: 13 }}>{msg.text}</div>
                  </div>
                ))}
              </div>

              {/* One-click RU/KY Templates + Reply */}
              {canWrite && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>
                    <MessageSquare size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {lang === 'ru' ? 'Вставить шаблон в 1 клик (RU / KY):' : 'Калыпты 1 басууда кошуу:'}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {replyTemplates.map((tpl) => (
                      <React.Fragment key={tpl.id}>
                        <button type="button" className="btn btn-sm" onClick={() => setReplyText(tpl.ruText)}>
                          RU: {tpl.title.ru}
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => setReplyText(tpl.kyText)}>
                          KY: {tpl.title.ky}
                        </button>
                      </React.Fragment>
                    ))}
                  </div>

                  <form
                    style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!replyText.trim()) return;
                      replySupportTicket(activeTicket.id, replyText, replyChannel);
                      setReplyText('');
                    }}
                  >
                    <select className="select" style={{ width: 'auto' }} value={replyChannel} onChange={(e) => setReplyChannel(e.target.value as typeof replyChannel)}>
                      <option value="telegram">Telegram</option>
                      <option value="email">E-mail</option>
                      <option value="live_chat">Чат сайта</option>
                    </select>
                    <input
                      className="input"
                      style={{ flex: 1, minWidth: 200 }}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={lang === 'ru' ? 'Ответ пользователю из CRM...' : 'Колдонуучуга жооп...'}
                    />
                    <button type="submit" className="btn btn-primary">
                      <Send size={14} /> {tx(UI.common.send, lang)}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
