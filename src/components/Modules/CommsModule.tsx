import React, { useEffect, useState } from 'react';
import { ArrowLeft, Bike, CalendarPlus, CheckCheck, MessageCircle, Phone, Send, Smartphone } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../i18n/translations';
import { useRestaurant } from '../../store/RestaurantContext';
import { isModuleAllowed } from '../../utils/permissions';

export const CommsModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    shiftChats,
    guestInbox,
    alerts,
    dishes,
    ingredients,
    cashShift,
    currentStaff,
    hardwareSettings,
    updateHardwareSettings,
    whatsappLogs,
    dispatchWhatsApp,
    sendShiftChatMessage,
    markShiftChatRead,
    replyGuestInbox,
    convertInboxToReservation,
    convertInboxToDelivery,
    markAlertRead,
    markAllAlertsRead,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const [mobileView, setMobileView] = useState<'list' | 'thread'>('list');

  useEffect(() => {
    setMobileView('list');
  }, [activeTab]);

  const [selectedChannelId, setSelectedChannelId] = useState(shiftChats[0]?.id ?? '');
  const [chatDraft, setChatDraft] = useState('');

  const [selectedInboxId, setSelectedInboxId] = useState(guestInbox[0]?.id ?? '');
  const [inboxDraft, setInboxDraft] = useState('');
  const [waCustomMsg, setWaCustomMsg] = useState('');

  const q = searchQuery.trim().toLowerCase();
  const canManageWhatsApp =
    currentStaff.permissions.canViewFinancials || currentStaff.permissions.canManageAccounts;
  const activeChannel = shiftChats.find((c) => c.id === selectedChannelId) ?? shiftChats[0];

  useEffect(() => {
    if (
      activeTab === 'shift_chat' &&
      activeChannel &&
      activeChannel.unread > 0 &&
      (!isMobile || mobileView === 'thread')
    ) {
      markShiftChatRead(activeChannel.id);
    }
  }, [activeTab, activeChannel, isMobile, mobileView, markShiftChatRead]);

  if (activeTab === 'shift_chat') {
    if (!activeChannel) {
      return (
        <div className="empty-state">
          {lang === 'ru' ? 'Каналы чата смены не найдены' : 'Нөөмөт чат каналдары табылган жок'}
        </div>
      );
    }
    const quickPhrases =
      lang === 'ru'
        ? ['Нужен менеджер в зал', 'Пречек готов', 'Блюдо поставлено на стоп']
        : ['Залга менеджер керек', 'Пречек даяр', 'Тамак стоп-листке коюлду'];

    const handleSend = (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatDraft.trim()) return;
      sendShiftChatMessage(activeChannel.id, chatDraft.trim());
      setChatDraft('');
    };

    const channelListCard = (
      <div className="card" style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {shiftChats
          .filter((c) => !q || tx(c.name, lang).toLowerCase().includes(q))
          .map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={`rail-item ${ch.id === activeChannel.id ? 'active' : ''}`}
              onClick={() => {
                setSelectedChannelId(ch.id);
                markShiftChatRead(ch.id);
                if (isMobile) setMobileView('thread');
              }}
            >
              <div style={{ minWidth: 0, overflow: 'hidden' }}>
                <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis' }}>{tx(ch.name, lang)}</div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {tx(ch.description, lang)}
                </div>
              </div>
              {ch.unread > 0 && <span className="pill pill-dark">{ch.unread}</span>}
            </button>
          ))}
      </div>
    );

    const chatPaneCard = (
      <div className={`card ${isMobile ? 'mobile-chat-pane' : ''}`} style={{ display: 'flex', flexDirection: 'column', minHeight: 500, overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          {isMobile && (
            <button type="button" className="btn btn-sm" onClick={() => setMobileView('list')}>
              <ArrowLeft size={14} />
              {tx(UI.mobile.back, lang)}
            </button>
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14.5 }}>{tx(activeChannel.name, lang)}</div>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{tx(activeChannel.description, lang)}</div>
          </div>
        </div>

        <div style={{ flex: 1, padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--bg-surface-soft)' }}>
          {activeChannel.messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: m.isMine ? 'flex-end' : 'flex-start',
                maxWidth: isMobile ? '86%' : '75%',
                background: m.isMine ? 'var(--accent)' : 'var(--bg-surface)',
                color: m.isMine ? 'var(--accent-fg)' : 'var(--ink-primary)',
                border: m.isMine ? 'none' : '1px solid var(--border)',
                borderRadius: 8,
                padding: '9px 12px',
              }}
            >
              <div style={{ fontSize: 11, opacity: 0.75, marginBottom: 3 }}>
                {m.sender} · {m.time}
              </div>
              <div>{tx(m.text, lang)}</div>
            </div>
          ))}
        </div>

        <div
          className={isMobile ? 'hscroll-strip' : ''}
          style={{
            padding: '8px 12px 0',
            borderTop: '1px solid var(--border)',
            ...(isMobile ? {} : { display: 'flex', gap: 6, flexWrap: 'wrap' }),
          }}
        >
          {quickPhrases.map((phrase) => (
            <button
              key={phrase}
              type="button"
              className="btn btn-sm"
              onClick={() => sendShiftChatMessage(activeChannel.id, phrase)}
            >
              + {phrase}
            </button>
          ))}
        </div>

        <form onSubmit={handleSend} style={{ padding: 12, display: 'flex', gap: 8 }}>
          <input
            className="input"
            value={chatDraft}
            onChange={(e) => setChatDraft(e.target.value)}
            placeholder={lang === 'ru' ? 'Сообщение смене...' : 'Нөөмөткө билдирүү...'}
          />
          <button type="submit" className="btn btn-primary">
            <Send size={14} />
            {!isMobile && (lang === 'ru' ? 'Отправить' : 'Жөнөтүү')}
          </button>
        </form>
      </div>
    );

    if (isMobile) {
      return mobileView === 'list' ? channelListCard : chatPaneCard;
    }

    return (
      <div className="split-2">
        {channelListCard}
        {chatPaneCard}
      </div>
    );
  }

  if (activeTab === 'inbox') {
    const filteredInbox = guestInbox.filter(
      (th) => !q || th.guestName.toLowerCase().includes(q) || th.channel.toLowerCase().includes(q)
    );
    const activeThread = guestInbox.find((th) => th.id === selectedInboxId) ?? filteredInbox[0] ?? guestInbox[0];

    const handleReply = (e: React.FormEvent) => {
      e.preventDefault();
      if (!inboxDraft.trim() || !activeThread) return;
      replyGuestInbox(activeThread.id, inboxDraft.trim());
      setInboxDraft('');
      notify(lang === 'ru' ? `Ответ отправлен в ${activeThread.channel}` : `Жооп ${activeThread.channel}ка жөнөтүлдү`);
    };

    const inboxListCard = (
      <div className="card" style={{ overflow: 'hidden' }}>
        {filteredInbox.map((th) => {
          const lastMsg = th.messages[th.messages.length - 1];
          return (
            <button
              key={th.id}
              type="button"
              onClick={() => {
                setSelectedInboxId(th.id);
                if (isMobile) setMobileView('thread');
              }}
              style={{
                width: '100%',
                padding: '12px 14px',
                border: 'none',
                borderBottom: '1px solid var(--border)',
                background: activeThread?.id === th.id ? 'var(--bg-well)' : 'transparent',
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <strong>{th.guestName}</strong>
                <span className="pill">{th.channel}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {lastMsg ? tx(lastMsg.text, lang) : tx(UI.common.noData, lang)}
              </div>
            </button>
          );
        })}
      </div>
    );

    const threadPaneCard = activeThread ? (
      <div className={`card ${isMobile ? 'mobile-chat-pane' : ''}`} style={{ display: 'flex', flexDirection: 'column', minHeight: 500, overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {isMobile && (
              <button type="button" className="btn btn-sm" onClick={() => setMobileView('list')}>
                <ArrowLeft size={14} />
                {tx(UI.mobile.back, lang)}
              </button>
            )}
            <div>
              <div style={{ fontWeight: 700 }}>{activeThread.guestName}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                {activeThread.channel} · {activeThread.phone}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sm"
              disabled={
                activeThread.status === 'converted' || !isModuleAllowed(currentStaff.roleKey, 'floor')
              }
              onClick={() => {
                convertInboxToReservation(activeThread.id);
                notify(lang === 'ru' ? 'Обращение переведено в бронь стола' : 'Кайрылуу стол бронго өткөрүлдү');
              }}
            >
              <CalendarPlus size={13} />
              {lang === 'ru' ? '→ В бронь' : '→ Бронго'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              disabled={
                activeThread.status === 'converted' || !isModuleAllowed(currentStaff.roleKey, 'delivery')
              }
              onClick={() => {
                convertInboxToDelivery(activeThread.id);
                notify(lang === 'ru' ? 'Обращение оформлено как заказ доставки' : 'Жеткирүү буйрутмасы түзүлдү');
              }}
            >
              <Bike size={13} />
              {lang === 'ru' ? '→ В доставку' : '→ Жеткирүүгө'}
            </button>
          </div>
        </div>

        <div style={{ flex: 1, padding: 14, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--bg-surface-soft)' }}>
          {activeThread.messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: m.isMine ? 'flex-end' : 'flex-start',
                maxWidth: isMobile ? '86%' : '78%',
                background: m.isMine ? 'var(--accent)' : 'var(--bg-surface)',
                color: m.isMine ? 'var(--accent-fg)' : 'var(--ink-primary)',
                border: m.isMine ? 'none' : '1px solid var(--border)',
                borderRadius: 8,
                padding: '9px 12px',
              }}
            >
              <div style={{ fontSize: 11, opacity: 0.75, marginBottom: 3 }}>
                {m.sender} · {m.time}
              </div>
              <div>{tx(m.text, lang)}</div>
            </div>
          ))}
        </div>

        <form onSubmit={handleReply} style={{ padding: 12, borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
          <input
            className="input"
            value={inboxDraft}
            onChange={(e) => setInboxDraft(e.target.value)}
            placeholder={lang === 'ru' ? `Ответить в ${activeThread.channel}...` : `${activeThread.channel} аркылуу жооп берүү...`}
          />
          <button type="submit" className="btn btn-primary">
            <Send size={14} />
            {!isMobile && (lang === 'ru' ? 'Отправить' : 'Жөнөтүү')}
          </button>
        </form>
      </div>
    ) : null;

    if (isMobile) {
      return mobileView === 'list' ? inboxListCard : threadPaneCard;
    }

    return (
      <div className="split-2">
        {inboxListCard}
        {threadPaneCard}
      </div>
    );
  }

  if (activeTab === 'whatsapp') {
    const totalShiftRev = cashShift.cashTotal + cashShift.cardTotal + cashShift.qrTotal + cashShift.bonusTotal;
    const lowStockList = ingredients.filter((i) => i.inStock < i.minStock);
    const stopList = dishes.filter((d) => d.stopListed);
    const flaggedList = dishes.filter((d) => d.flagged);

    const triggerWhatsApp = (category: string, text: string) => {
      const url = dispatchWhatsApp(category, text);
      window.open(url, '_blank', 'noopener,noreferrer');
      notify(lang === 'ru' ? 'Сообщение подготовлено для WhatsApp' : 'WhatsApp билдирүүсү даярдалды');
    };

    const autoItems: { key: keyof typeof hardwareSettings.whatsappAutoNotify; label: { ru: string; ky: string } }[] = [
      { key: 'shiftClose', label: { ru: 'Отчёт смены и X/Z закрытие', ky: 'Нөөмөт жабылышы (Z/X)' } },
      { key: 'houseComp', label: { ru: 'Чеки «Дом / Хозяева» (0 сом)', ky: '«Үй / Ээлери» чектери (0 сом)' } },
      { key: 'lowStock', label: { ru: 'Критический остаток на складах', ky: 'Кампалардагы аз калдык' } },
      { key: 'flaggedDish', label: { ru: 'Отмеченные блюда (Шеф/Админ)', ky: 'Белгиленген тамактар' } },
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="toolbar-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MessageCircle size={18} color="var(--success)" />
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'WhatsApp-центр управления и мобильных уведомлений' : 'WhatsApp башкаруу жана билдирүү борбору'}
            </strong>
          </div>
          <span className="pill pill-mid">
            <Smartphone size={12} /> Mobile Ready
          </span>
        </div>

        <div className="form-row-2" style={{ alignItems: 'start' }}>
          <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>
              {lang === 'ru' ? 'Быстрые действия с телефона / WhatsApp' : 'Телефон / WhatsApp аркылуу ыкчам аракеттер'}
            </div>

            <div className="field">
              <label>
                <Phone size={12} /> {lang === 'ru' ? 'Номер управляющего / шефа для WhatsApp' : 'Менеджердин WhatsApp номери'}
              </label>
              <input
                className="input"
                disabled={!canManageWhatsApp}
                value={hardwareSettings.whatsappManagerPhone}
                onChange={(e) => updateHardwareSettings({ whatsappManagerPhone: e.target.value })}
                placeholder="+996555001122"
              />
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {canManageWhatsApp && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    triggerWhatsApp(
                      'Сводка смены',
                      `Смена #${cashShift.shiftNumber}: выручка ${formatSom(totalShiftRev)} (${cashShift.checksCount} чеков), Дом (0 сом): ${cashShift.compChecksCount} чек., Иностранцы: ${cashShift.foreignChecksCount} чек.`
                    )
                  }
                >
                  <MessageCircle size={14} /> {lang === 'ru' ? 'Сводка смены' : 'Нөөмөт сводкасы'}
                </button>
              )}

              <button
                type="button"
                className="btn"
                onClick={() =>
                  triggerWhatsApp(
                    'Стоп-лист',
                    `Актуальный стоп-лист (${stopList.length}): ${stopList.map((d) => tx(d.name, lang)).join(', ') || 'пусто'}`
                  )
                }
              >
                {lang === 'ru' ? `Стоп-лист (${stopList.length})` : `Стоп-лист (${stopList.length})`}
              </button>

              <button
                type="button"
                className="btn"
                onClick={() =>
                  triggerWhatsApp(
                    'Дефицит склада',
                    `Низкий остаток (${lowStockList.length}): ${lowStockList.map((i) => `${tx(i.name, lang)} (${i.inStock} ${tx(i.unit, lang)})`).join(', ') || 'всё в норме'}`
                  )
                }
              >
                {lang === 'ru' ? `Дефицит складов (${lowStockList.length})` : `Кампа дефицити (${lowStockList.length})`}
              </button>

              {currentStaff.permissions.canViewFlaggedDishes && (
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    triggerWhatsApp(
                      'Отмеченные блюда',
                      `Отмеченные блюда (${flaggedList.length}): ${flaggedList.map((d) => tx(d.name, lang)).join(', ') || 'нет'}`
                    )
                  }
                >
                  {lang === 'ru' ? `Отмеченные (${flaggedList.length})` : `Белгилүү (${flaggedList.length})`}
                </button>
              )}
            </div>

            <form
              style={{ display: 'flex', gap: 8, marginTop: 4 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!waCustomMsg.trim()) return;
                triggerWhatsApp('Ручное сообщение', waCustomMsg.trim());
                setWaCustomMsg('');
              }}
            >
              <input
                className="input"
                value={waCustomMsg}
                onChange={(e) => setWaCustomMsg(e.target.value)}
                placeholder={lang === 'ru' ? 'Написать произвольное уведомление в WhatsApp...' : 'WhatsAppка билдирүү жазуу...'}
              />
              <button type="submit" className="btn btn-primary">
                <Send size={14} />
              </button>
            </form>
          </div>

          <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>
              {lang === 'ru' ? 'Авто-уведомления в WhatsApp' : 'Автоматтык WhatsApp билдирүүлөр'}
            </div>
            {autoItems.map((item) => {
              const active = hardwareSettings.whatsappAutoNotify[item.key];
              return (
                <div
                  key={item.key}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 10px', border: '1px solid var(--border)', borderRadius: 8 }}
                >
                  <span style={{ fontSize: 13 }}>{tx(item.label, lang)}</span>
                  <button
                    type="button"
                    disabled={!canManageWhatsApp}
                    className={`switch-btn ${active ? 'on' : ''}`}
                    onClick={() =>
                      canManageWhatsApp &&
                      updateHardwareSettings({
                        whatsappAutoNotify: {
                          ...hardwareSettings.whatsappAutoNotify,
                          [item.key]: !active,
                        },
                      })
                    }
                  >
                    <span className="switch-thumb" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card card-pad">
          <strong style={{ fontSize: 14, display: 'block', marginBottom: 10 }}>
            {lang === 'ru'
              ? `Журнал отправок WhatsApp${canManageWhatsApp ? ` (${whatsappLogs.length})` : ''}`
              : `WhatsApp жөнөтүүлөр журналы${canManageWhatsApp ? ` (${whatsappLogs.length})` : ''}`}
          </strong>
          {!canManageWhatsApp ? (
            <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
              {lang === 'ru'
                ? 'Финансовый журнал отправок доступен ролям с доступом к финансам или аккаунтам.'
                : 'Жөнөтүүлөр журналы каржы же аккаунт укугу бар ролдорго гана жеткиликтүү.'}
            </div>
          ) : whatsappLogs.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
              {lang === 'ru' ? 'Отправок пока не было — нажмите любую кнопку выше.' : 'Азырынча жөнөтүү жок.'}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {whatsappLogs.map((log) => (
                <div key={log.id} style={{ padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--bg-surface-soft)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--ink-secondary)', marginBottom: 4 }}>
                    <span><strong>{log.category}</strong> · {log.phone}</span>
                    <span>{log.time}</span>
                  </div>
                  <div style={{ fontSize: 13, whiteSpace: 'pre-wrap' }}>{log.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Alerts tab
  return (
    <div>
      <div className="toolbar-row">
        <strong style={{ fontSize: 15 }}>
          {lang === 'ru' ? 'Операционные оповещения ресторана' : 'Ресторандын ыкчам билдирмелери'}
        </strong>
        <button type="button" className="btn" onClick={markAllAlertsRead}>
          <CheckCheck size={14} />
          {lang === 'ru' ? 'Прочитать все' : 'Баарын окуу'}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {alerts
          .filter(
            (a) =>
              !q ||
              tx(a.title, lang).toLowerCase().includes(q) ||
              tx(a.source, lang).toLowerCase().includes(q)
          )
          .map((al) => (
            <div
              key={al.id}
              className="card card-pad"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
                background: al.read ? 'var(--bg-surface)' : 'var(--bg-surface-soft)',
                borderColor: al.read ? 'var(--border)' : 'var(--border-strong)',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className={`pill ${al.read ? '' : 'pill-dark'}`}>{tx(al.source, lang)}</span>
                  <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{al.time}</span>
                </div>
                <div style={{ fontWeight: al.read ? 400 : 600 }}>{tx(al.title, lang)}</div>
              </div>
              {!al.read && (
                <button type="button" className="btn btn-sm" onClick={() => markAlertRead(al.id)}>
                  {lang === 'ru' ? 'Прочитано' : 'Окулду'}
                </button>
              )}
            </div>
          ))}
      </div>
    </div>
  );
};
