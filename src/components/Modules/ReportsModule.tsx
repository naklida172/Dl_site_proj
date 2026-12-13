import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Lock, MessageCircle, Plus, Printer, ShieldAlert, Unlock, UserCheck } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../i18n/translations';
import { useRestaurant } from '../../store/RestaurantContext';
import { LText, StaffAbsence, StaffPermissions, StaffRoleKey } from '../../types';
import { Modal } from '../Layout/Modal';

export const ReportsModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    cashShift,
    cashOps,
    closedChecks,
    stockDocs,
    staff,
    currentStaff,
    switchStaff,
    dispatchWhatsApp,
    weeklyShifts,
    staffAbsences,
    categories,
    addCashDrawerOp,
    toggleCashShift,
    addStaffMember,
    toggleStaffOnShift,
    toggleStaffPermission,
    cycleStaffShift,
    addStaffAbsence,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const [drawerModal, setDrawerModal] = useState<'in' | 'out' | null>(null);
  const [opAmount, setOpAmount] = useState('1000');
  const [opReason, setOpReason] = useState('');
  const [xReportOpen, setXReportOpen] = useState(false);

  const [staffModal, setStaffModal] = useState(false);
  const [sName, setSName] = useState('');
  const [sRole, setSRole] = useState('');
  const [sRoleKey, setSRoleKey] = useState<StaffRoleKey>('waiter');
  const [sSharedPair, setSSharedPair] = useState('');
  const [sPin, setSPin] = useState('6010');

  const [absModal, setAbsModal] = useState(false);
  const [abStaff, setAbStaff] = useState(staff[0]?.name ?? 'Айжан Садыкова');
  const [abType, setAbType] = useState<StaffAbsence['type']>('vacation');
  const [abFrom, setAbFrom] = useState('24.11.2026');
  const [abTo, setAbTo] = useState('27.11.2026');
  const [abComment, setAbComment] = useState('');

  const q = searchQuery.trim().toLowerCase();

  if (
    !currentStaff.permissions.canCloseShift &&
    !currentStaff.permissions.canViewFlaggedDishes &&
    currentStaff.roleKey !== 'admin' &&
    currentStaff.roleKey !== 'head_chef'
  ) {
    return (
      <div className="card card-pad" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <ShieldAlert size={20} color="var(--warning)" />
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>
            {lang === 'ru' ? 'Доступ к отчётам и персоналу ограничен ролью' : 'Отчётторго кирүү чектелген'}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
            {lang === 'ru'
              ? `Текущий профиль «${currentStaff.name}» (${tx(currentStaff.role, lang)}) не имеет доступа к кассовым отчётам. Переключите роль в верхней панели.`
              : `Учурдагы профиль (${tx(currentStaff.role, lang)}) отчётторго кире албайт.`}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'shift') {
    const totalRev = cashShift.cashTotal + cashShift.cardTotal + cashShift.qrTotal + cashShift.bonusTotal;

    const handleDrawerOp = (e: React.FormEvent) => {
      e.preventDefault();
      if (!drawerModal) return;
      addCashDrawerOp(drawerModal, Number(opAmount) || 0, opReason.trim() || 'Операция по кассе');
      setOpReason('');
      setDrawerModal(null);
      notify(lang === 'ru' ? 'Операция по денежному ящику проведена' : 'Касса операциясы өткөрүлдү');
    };

    return (
      <div>
        <div className="toolbar-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <strong style={{ fontSize: 16 }}>
              {tx(UI.common.shift, lang)} #{cashShift.shiftNumber}
            </strong>
            <span className={`pill ${cashShift.status === 'open' ? 'pill-dark' : ''}`}>
              {cashShift.status === 'open' ? tx(UI.common.shiftOpen, lang) : tx(UI.common.shiftClosed, lang)}
            </span>
          </div>
          <div className="mobile-action-grid">
            <button type="button" className="btn" onClick={() => setDrawerModal('in')}>
              <ArrowDownLeft size={14} /> {lang === 'ru' ? 'Внесение' : 'Киргизүү'}
            </button>
            <button type="button" className="btn" onClick={() => setDrawerModal('out')}>
              <ArrowUpRight size={14} /> {lang === 'ru' ? 'Изъятие' : 'Алуу'}
            </button>
            <button type="button" className="btn" onClick={() => setXReportOpen(true)}>
              <Printer size={14} /> {lang === 'ru' ? 'X-отчёт' : 'X-отчёт'}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                toggleCashShift();
                notify(
                  cashShift.status === 'open'
                    ? lang === 'ru'
                      ? 'Z-отчёт снят, кассовая смена закрыта'
                      : 'Z-отчёт алынды, нөөмөт жабылды'
                    : lang === 'ru'
                    ? 'Новая кассовая смена открыта'
                    : 'Жаңы нөөмөт ачылды'
                );
              }}
            >
              {cashShift.status === 'open' ? <Lock size={14} /> : <Unlock size={14} />}
              {cashShift.status === 'open'
                ? lang === 'ru'
                  ? 'Закрыть смену (Z)'
                  : 'Нөөмөттү жабуу (Z)'
                : lang === 'ru'
                ? 'Открыть смену'
                : 'Нөөмөт ачуу'}
            </button>
          </div>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Выручка смены' : 'Нөөмөт кирешеси'}</div>
            <div className="kpi-value">{formatSom(totalRev)}</div>
            <div className="kpi-sub">{cashShift.checksCount} {lang === 'ru' ? 'оплаченных чеков' : 'төлөнгөн чек'}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{tx(UI.paymentMethods.cash, lang)}</div>
            <div className="kpi-value">{formatSom(cashShift.cashTotal)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{tx(UI.paymentMethods.card, lang)}</div>
            <div className="kpi-value">{formatSom(cashShift.cardTotal)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">QR / MBank</div>
            <div className="kpi-value">{formatSom(cashShift.qrTotal)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Дом / Хозяева (0 сом)' : 'Үй / Ээлери (0 сом)'}</div>
            <div className="kpi-value">{cashShift.compChecksCount} {lang === 'ru' ? 'чек.' : 'чек'}</div>
            <div className="kpi-sub">{lang === 'ru' ? `Номинал: ${formatSom(cashShift.compTotal)} (вне выручки)` : `Номинал: ${formatSom(cashShift.compTotal)}`}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Иностранцы' : 'Чет элдик коноктор'}</div>
            <div className="kpi-value">{formatSom(cashShift.foreignRevenueTotal)}</div>
            <div className="kpi-sub">{cashShift.foreignChecksCount} {lang === 'ru' ? 'чеков' : 'чек'}</div>
          </div>
        </div>

        {isMobile ? (
          <div className="mobile-record-list">
            {cashOps.map((op) => (
              <div key={op.id} className="mobile-record-card">
                <div className="mobile-record-head">
                  <span className={`pill ${op.type === 'in' ? 'pill-mid' : 'pill-dark'}`}>
                    {op.type === 'in' ? (lang === 'ru' ? 'Внесение' : 'Киргизүү') : (lang === 'ru' ? 'Изъятие' : 'Алуу')}
                  </span>
                  <strong style={{ fontSize: 15 }}>{formatSom(op.amount)}</strong>
                </div>
                <div style={{ fontWeight: 500 }}>{tx(op.reason, lang)}</div>
                <div className="mobile-record-meta">
                  <span>{op.time}</span>
                  <span>{op.author}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{lang === 'ru' ? 'Время' : 'Убактысы'}</th>
                  <th>{lang === 'ru' ? 'Операция ящика' : 'Касса операциясы'}</th>
                  <th>{tx(UI.common.sum, lang)}</th>
                  <th>{lang === 'ru' ? 'Основание' : 'Негиздеме'}</th>
                  <th>{lang === 'ru' ? 'Сотрудник' : 'Кызматкер'}</th>
                </tr>
              </thead>
              <tbody>
                {cashOps.map((op) => (
                  <tr key={op.id}>
                    <td>{op.time}</td>
                    <td>
                      <span className={`pill ${op.type === 'in' ? 'pill-mid' : 'pill-dark'}`}>
                        {op.type === 'in' ? (lang === 'ru' ? 'Внесение' : 'Киргизүү') : (lang === 'ru' ? 'Изъятие' : 'Алуу')}
                      </span>
                    </td>
                    <td><strong>{formatSom(op.amount)}</strong></td>
                    <td>{tx(op.reason, lang)}</td>
                    <td>{op.author}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal
          open={Boolean(drawerModal)}
          onClose={() => setDrawerModal(null)}
          title={drawerModal === 'in' ? (lang === 'ru' ? 'Внесение в кассу' : 'Кассага киргизүү') : (lang === 'ru' ? 'Изъятие из кассы' : 'Кассадан алуу')}
          footer={
            <>
              <button type="button" className="btn" onClick={() => setDrawerModal(null)}>{tx(UI.common.cancel, lang)}</button>
              <button type="submit" form="drawer-op-form" className="btn btn-primary">{tx(UI.common.save, lang)}</button>
            </>
          }
        >
          <form id="drawer-op-form" className="form-grid" onSubmit={handleDrawerOp}>
            <div className="field">
              <label>{tx(UI.common.sum, lang)} (сом)</label>
              <input className="input" type="number" required value={opAmount} onChange={(e) => setOpAmount(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Комментарий' : 'Түшүндүрмө'}</label>
              <input className="input" required value={opReason} onChange={(e) => setOpReason(e.target.value)} />
            </div>
          </form>
        </Modal>

        <Modal
          open={xReportOpen}
          onClose={() => setXReportOpen(false)}
          title={`X-отчёт · ${tx(UI.common.shift, lang)} #${cashShift.shiftNumber}`}
          footer={
            <>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const text = [
                    `X-отчёт смена #${cashShift.shiftNumber}`,
                    `Выручка: ${formatSom(totalRev)} (${cashShift.checksCount} чеков)`,
                    `Нал: ${formatSom(cashShift.cashTotal)} | Карта: ${formatSom(cashShift.cardTotal)} | QR: ${formatSom(cashShift.qrTotal)}`,
                    `Дом / Хозяева (0 сом): ${cashShift.compChecksCount} чеков (номинал ${formatSom(cashShift.compTotal)})`,
                    `Иностранцы: ${cashShift.foreignChecksCount} чеков / ${formatSom(cashShift.foreignRevenueTotal)}`,
                  ].join('\n');
                  const url = dispatchWhatsApp('X-отчёт смены', text);
                  window.open(url, '_blank', 'noopener,noreferrer');
                }}
              >
                <MessageCircle size={14} />
                {lang === 'ru' ? 'Отправить в WhatsApp' : 'WhatsAppка жөнөтүү'}
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setXReportOpen(false)}>{tx(UI.common.close, lang)}</button>
            </>
          }
        >
          <div style={{ fontFamily: 'monospace', background: 'var(--bg-surface-soft)', padding: 14, borderRadius: 8, border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div>RESTAURANT CRM · RK7 PROTOTYPE</div>
            <div>Кассир: {cashShift.cashier}</div>
            <div>Открыта: {cashShift.openedAt}</div>
            <hr style={{ width: '100%', border: 'none', borderTop: '1px dashed var(--border-strong)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Наличные:</span><span>{formatSom(cashShift.cashTotal)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Карты:</span><span>{formatSom(cashShift.cardTotal)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>QR / MBank:</span><span>{formatSom(cashShift.qrTotal)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Бонусы:</span><span>{formatSom(cashShift.bonusTotal)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Возвраты:</span><span>{formatSom(cashShift.refundsTotal)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink-secondary)' }}>
              <span>Дом / Хозяева (0 сом):</span>
              <span>{cashShift.compChecksCount} чек. ({formatSom(cashShift.compTotal)})</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink-secondary)' }}>
              <span>Иностранцы:</span>
              <span>{cashShift.foreignChecksCount} чек. / {formatSom(cashShift.foreignRevenueTotal)}</span>
            </div>
            <hr style={{ width: '100%', border: 'none', borderTop: '1px dashed var(--border-strong)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}><span>ИТОГО (оплата):</span><span>{formatSom(totalRev)}</span></div>
          </div>
        </Modal>
      </div>
    );
  }

  if (activeTab === 'olap') {
    const validChecks = closedChecks.filter((c) => !c.refunded);
    const paidChecks = validChecks.filter((c) => !c.isHouseComp);
    const compChecks = validChecks.filter((c) => c.isHouseComp);
    const foreignChecks = paidChecks.filter((c) => c.guestOrigin === 'foreign');

    const catMap = new Map<string, number>();
    const dishMap = new Map<string, { name: LText; qty: number; sum: number }>();

    paidChecks.forEach((chk) => {
      chk.itemsSnapshot?.forEach((line) => {
        catMap.set(line.categoryId, (catMap.get(line.categoryId) ?? 0) + line.lineTotal);
        const prev = dishMap.get(line.dishId);
        if (prev) {
          prev.qty += line.qty;
          prev.sum += line.lineTotal;
        } else {
          dishMap.set(line.dishId, { name: line.name, qty: line.qty, sum: line.lineTotal });
        }
      });
    });

    const catSales = Array.from(catMap.entries())
      .map(([id, sum]) => ({ id, sum }))
      .sort((a, b) => b.sum - a.sum);
    const maxCat = Math.max(1, ...catSales.map((c) => c.sum));
    const totalOlap = paidChecks.reduce((a, b) => a + b.total, 0);
    const avgCheck = paidChecks.length > 0 ? Math.round(totalOlap / paidChecks.length) : 0;
    const compNominalSum = compChecks.reduce((a, c) => a + (c.compNominalValue ?? c.subtotal), 0);
    const foreignSum = foreignChecks.reduce((a, c) => a + c.total, 0);
    const checkDeductionsCount = stockDocs.filter((d) => d.type === 'check_deduction').length;

    const topDishes = Array.from(dishMap.values())
      .sort((a, b) => b.sum - a.sum)
      .slice(0, 8);

    return (
      <div>
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Оплаченная выручка (чеки)' : 'Төлөнгөн киреше (OLAP)'}</div>
            <div className="kpi-value">{formatSom(totalOlap)}</div>
            <div className="kpi-sub">{paidChecks.length} {lang === 'ru' ? 'чеков' : 'чек'}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Средний чек' : 'Орточо чек'}</div>
            <div className="kpi-value">{formatSom(avgCheck)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Хозяева / Дом (0 сом)' : 'Үй / Ээлери (0 сом)'}</div>
            <div className="kpi-value">{compChecks.length} {lang === 'ru' ? 'чек.' : 'чек'}</div>
            <div className="kpi-sub">{lang === 'ru' ? `Списано по ТТК: ${formatSom(compNominalSum)}` : `Номинал: ${formatSom(compNominalSum)}`}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Иностранцы' : 'Чет элдиктер'}</div>
            <div className="kpi-value">{formatSom(foreignSum)}</div>
            <div className="kpi-sub">{foreignChecks.length} {lang === 'ru' ? 'чеков · Списаний: ' : 'чек · Чыгыш: '}{checkDeductionsCount}</div>
          </div>
        </div>

        <div className="form-row-2" style={{ alignItems: 'start' }}>
          <div className="card card-pad">
            <h3 style={{ margin: '0 0 14px', fontSize: 14.5 }}>
              {lang === 'ru' ? 'Выручка по категориям меню (по закрытым чекам)' : 'Меню категориялары боюнча киреше'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
              {catSales.length === 0 ? (
                <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                  {lang === 'ru' ? 'Нет позиций в оплаченных чеках' : 'Маалымат жок'}
                </div>
              ) : (
                catSales.map((cs) => {
                  const cat = categories.find((c) => c.id === cs.id);
                  const pct = Math.round((cs.sum / maxCat) * 100);
                  return (
                    <div key={cs.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span>{cat ? tx(cat.name, lang) : cs.id}</span>
                        <strong>{formatSom(cs.sum)}</strong>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="card card-pad">
            <h3 style={{ margin: '0 0 14px', fontSize: 14.5 }}>
              {lang === 'ru' ? 'ABC-рейтинг блюд (Топ продаж)' : 'Тамактардын ABC-рейтинги'}
            </h3>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{lang === 'ru' ? 'Блюдо' : 'Тамак'}</th>
                    <th>ABC</th>
                    <th>{lang === 'ru' ? 'Порций' : 'Даана'}</th>
                    <th>{tx(UI.common.sum, lang)}</th>
                  </tr>
                </thead>
                <tbody>
                  {topDishes.map((row, i) => {
                    const abc = i < 2 ? 'A' : i < 5 ? 'B' : 'C';
                    return (
                      <tr key={i}>
                        <td style={{ fontWeight: 600 }}>{tx(row.name, lang)}</td>
                        <td><span className={`pill ${abc === 'A' ? 'pill-dark' : 'pill-mid'}`}>{abc}</span></td>
                        <td>{row.qty}</td>
                        <td><strong>{formatSom(row.sum)}</strong></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card card-pad" style={{ marginTop: 14 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 14.5 }}>
            {lang === 'ru' ? 'Учёт чеков: Дом / Хозяева (0 сом) и Иностранцы' : 'Чек эсеби: Үй / Ээлери (0 сом) жана Чет элдиктер'}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 10 }}>
            <div style={{ padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                {lang === 'ru' ? 'Чеки «Дом» (0 сом)' : '«Үй» чектери (0 сом)'}
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{compChecks.length} чек. · 0 сом</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                {lang === 'ru' ? `Себестоимость/номинал: ${formatSom(compNominalSum)}` : `Номинал: ${formatSom(compNominalSum)}`}
              </div>
            </div>
            <div style={{ padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                {lang === 'ru' ? 'Иностранные гости' : 'Чет элдик коноктор'}
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{formatSom(foreignSum)}</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                {foreignChecks.map((c) => `${c.checkNumber} (${c.foreignCurrency ?? 'USD'})`).join(', ') || '—'}
              </div>
            </div>
            <div style={{ padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                {lang === 'ru' ? 'Складские списания по чекам' : 'Чек боюнча кампа чыгыштары'}
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, marginTop: 4 }}>{checkDeductionsCount} док.</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                {lang === 'ru' ? 'Автосписание по техкартам' : 'ТТК боюнча автоматтык чыгыш'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'schedule') {
    const dayNames = lang === 'ru' ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] : ['Дш', 'Шш', 'Шр', 'Бш', 'Жм', 'Иш', 'Жк'];

    const handleAddAbs = (e: React.FormEvent) => {
      e.preventDefault();
      addStaffAbsence({
        staffName: abStaff,
        type: abType,
        from: abFrom,
        to: abTo,
        comment: abComment.trim() || { ru: 'Согласовано с менеджером', ky: 'Менеджер менен макулдашылды' },
      });
      setAbComment('');
      setAbsModal(false);
      notify(lang === 'ru' ? 'Отсутствие добавлено в график' : 'Жок болуу графигине кошулду');
    };

    return (
      <div>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'График смен персонала (Пн–Вс)' : 'Кызматкерлердин нөөмөт графиги (Дш–Жк)'}
            </strong>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
              {lang === 'ru' ? 'Нажмите на ячейку дня, чтобы сменить смену: Утро → Вечер → Выходной' : 'Алмаштыруу үчүн уячаны басыңыз: Эртең → Кеч → Дем алыш'}
            </div>
          </div>
        </div>

        {isMobile ? (
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
              <span className="pill pill-mid">{lang === 'ru' ? 'У = Утро (09–17)' : 'Э = Эртең (09–17)'}</span>
              <span className="pill pill-dark">{lang === 'ru' ? 'В = Вечер (15–23)' : 'К = Кеч (15–23)'}</span>
              <span className="pill">{lang === 'ru' ? '— = Выходной' : '— = Дем алыш'}</span>
            </div>
            <div className="mobile-record-list">
              {weeklyShifts
                .filter((ws) => !q || ws.staffName.toLowerCase().includes(q))
                .map((ws) => (
                  <div key={ws.staffId} className="mobile-record-card">
                    <div className="mobile-record-head">
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{ws.staffName}</div>
                        <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{tx(ws.role, lang)}</div>
                      </div>
                    </div>
                    <div className="schedule-day-grid">
                      {ws.days.map((slot, idx) => {
                        const shortSlot =
                          slot === 'morning'
                            ? lang === 'ru'
                              ? 'У'
                              : 'Э'
                            : slot === 'evening'
                            ? lang === 'ru'
                              ? 'В'
                              : 'К'
                            : '—';
                        return (
                          <button
                            key={idx}
                            type="button"
                            className={`schedule-day-btn slot-${slot}`}
                            onClick={() => cycleStaffShift(ws.staffId, idx)}
                          >
                            <span style={{ fontSize: 10, opacity: 0.78 }}>{dayNames[idx]}</span>
                            <span style={{ fontSize: 12, fontWeight: 700 }}>{shortSlot}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="table-wrap" style={{ marginBottom: 20 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{lang === 'ru' ? 'Сотрудник' : 'Кызматкер'}</th>
                  {dayNames.map((dn) => (
                    <th key={dn} style={{ textAlign: 'center' }}>{dn}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeklyShifts
                  .filter((ws) => !q || ws.staffName.toLowerCase().includes(q))
                  .map((ws) => (
                    <tr key={ws.staffId}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{ws.staffName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{tx(ws.role, lang)}</div>
                      </td>
                      {ws.days.map((slot, idx) => (
                        <td key={idx} style={{ textAlign: 'center' }}>
                          <button
                            type="button"
                            className={`pill ${slot === 'morning' ? 'pill-mid' : slot === 'evening' ? 'pill-dark' : ''}`}
                            style={{ border: 'none', cursor: 'pointer' }}
                            onClick={() => cycleStaffShift(ws.staffId, idx)}
                          >
                            {tx(UI.shiftSlots[slot], lang)}
                          </button>
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="toolbar-row">
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Отпуска, больничные и отгулы' : 'Өргүүлөр жана ооруп калуулар'}
          </strong>
          <button type="button" className="btn btn-primary" onClick={() => setAbsModal(true)}>
            <Plus size={14} />
            {lang === 'ru' ? 'Добавить отсутствие' : 'Жок болуу кошуу'}
          </button>
        </div>

        {isMobile ? (
          <div className="mobile-record-list">
            {staffAbsences.map((ab) => (
              <div key={ab.id} className="mobile-record-card">
                <div className="mobile-record-head">
                  <strong style={{ fontSize: 14 }}>{ab.staffName}</strong>
                  <span className="pill pill-mid">{tx(UI.absenceTypes[ab.type], lang)}</span>
                </div>
                <div className="mobile-record-meta">
                  <span>{ab.from} — {ab.to}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{tx(ab.comment, lang)}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{lang === 'ru' ? 'Сотрудник' : 'Кызматкер'}</th>
                  <th>{lang === 'ru' ? 'Причина' : 'Себеби'}</th>
                  <th>{lang === 'ru' ? 'Период' : 'Мезгил'}</th>
                  <th>{tx(UI.common.comment, lang)}</th>
                </tr>
              </thead>
              <tbody>
                {staffAbsences.map((ab) => (
                  <tr key={ab.id}>
                    <td style={{ fontWeight: 600 }}>{ab.staffName}</td>
                    <td><span className="pill pill-mid">{tx(UI.absenceTypes[ab.type], lang)}</span></td>
                    <td>{ab.from} — {ab.to}</td>
                    <td style={{ color: 'var(--ink-secondary)' }}>{tx(ab.comment, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal
          open={absModal}
          onClose={() => setAbsModal(false)}
          title={lang === 'ru' ? 'Добавить отсутствие' : 'Жок болуу кошуу'}
          footer={
            <>
              <button type="button" className="btn" onClick={() => setAbsModal(false)}>{tx(UI.common.cancel, lang)}</button>
              <button type="submit" form="st-abs-form" className="btn btn-primary">{tx(UI.common.save, lang)}</button>
            </>
          }
        >
          <form id="st-abs-form" className="form-grid" onSubmit={handleAddAbs}>
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Сотрудник' : 'Кызматкер'}</label>
                <select className="select" value={abStaff} onChange={(e) => setAbStaff(e.target.value)}>
                  {staff.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Причина' : 'Себеби'}</label>
                <select className="select" value={abType} onChange={(e) => setAbType(e.target.value as StaffAbsence['type'])}>
                  <option value="vacation">{tx(UI.absenceTypes.vacation, lang)}</option>
                  <option value="sick">{tx(UI.absenceTypes.sick, lang)}</option>
                  <option value="day_off">{tx(UI.absenceTypes.day_off, lang)}</option>
                </select>
              </div>
            </div>
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'С' : 'Башталышы'}</label>
                <input className="input" value={abFrom} onChange={(e) => setAbFrom(e.target.value)} />
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'По' : 'Аякташы'}</label>
                <input className="input" value={abTo} onChange={(e) => setAbTo(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label>{tx(UI.common.comment, lang)}</label>
              <input className="input" value={abComment} onChange={(e) => setAbComment(e.target.value)} />
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // Staff & r_keeper Permissions Matrix
  const roleDefaults: Record<StaffRoleKey, { label: { ru: string; ky: string }; perms: StaffPermissions }> = {
    admin: {
      label: UI.roles.admin,
      perms: {
        canVoidCheck: true,
        canApplyDiscount: true,
        canEditStopList: true,
        canCloseShift: true,
        canViewFlaggedDishes: true,
        canManageOnlineMenu: true,
        canManageInventory: true,
        canUseHouseComp: true,
      },
    },
    head_chef: {
      label: UI.roles.head_chef,
      perms: {
        canVoidCheck: false,
        canApplyDiscount: false,
        canEditStopList: true,
        canCloseShift: false,
        canViewFlaggedDishes: true,
        canManageOnlineMenu: true,
        canManageInventory: true,
        canUseHouseComp: false,
      },
    },
    waiter: {
      label: UI.roles.waiter,
      perms: {
        canVoidCheck: false,
        canApplyDiscount: false,
        canEditStopList: false,
        canCloseShift: false,
        canViewFlaggedDishes: false,
        canManageOnlineMenu: false,
        canManageInventory: false,
        canUseHouseComp: true,
      },
    },
    bakery_cook: {
      label: UI.roles.bakery_cook,
      perms: {
        canVoidCheck: false,
        canApplyDiscount: false,
        canEditStopList: true,
        canCloseShift: false,
        canViewFlaggedDishes: false,
        canManageOnlineMenu: false,
        canManageInventory: true,
        canUseHouseComp: false,
      },
    },
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim()) return;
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
      role: sRole.trim() ? { ru: sRole.trim(), ky: sRole.trim() } : roleDefaults[sRoleKey].label,
      roleKey: sRoleKey,
      sharedPairNames: sharedPair && sharedPair.length > 0 ? sharedPair : undefined,
      pinCode: sPin,
      onShift: true,
      ordersServed: 0,
      salesTotal: 0,
      permissions: roleDefaults[sRoleKey].perms,
    });
    setSName('');
    setSRole('');
    setSSharedPair('');
    setStaffModal(false);
    notify(lang === 'ru' ? 'Сотрудник добавлен' : 'Кызматкер кошулду');
  };

  const permKeys: { key: keyof StaffPermissions; label: { ru: string; ky: string } }[] = [
    { key: 'canVoidCheck', label: { ru: 'Возврат чека', ky: 'Чек кайтаруу' } },
    { key: 'canApplyDiscount', label: { ru: 'Скидки', ky: 'Арзандатуу' } },
    { key: 'canEditStopList', label: { ru: 'Стоп-лист', ky: 'Стоп-лист' } },
    { key: 'canCloseShift', label: { ru: 'Закрытие Z', ky: 'Z жабуу' } },
    { key: 'canViewFlaggedDishes', label: { ru: 'Отмеченные блюда', ky: 'Белгилүү тамак' } },
    { key: 'canManageOnlineMenu', label: { ru: 'Онлайн-меню', ky: 'Онлайн-меню' } },
    { key: 'canManageInventory', label: { ru: 'Склады', ky: 'Кампалар' } },
    { key: 'canUseHouseComp', label: { ru: 'Дом (0 сом)', ky: 'Үй (0 сом)' } },
  ];

  return (
    <div>
      <div className="toolbar-row">
        <strong style={{ fontSize: 15 }}>
          {lang === 'ru' ? 'Персонал, PIN-коды и права кассы (r_keeper)' : 'Кызматкерлер, PIN-коддор жана касса укуктары'}
        </strong>
        <button type="button" className="btn btn-primary" onClick={() => setStaffModal(true)}>
          <Plus size={15} />
          {lang === 'ru' ? 'Добавить сотрудника' : 'Кызматкер кошуу'}
        </button>
      </div>

      {isMobile ? (
        <div className="mobile-record-list">
          {staff
            .filter((st) => !q || st.name.toLowerCase().includes(q) || tx(st.role, lang).toLowerCase().includes(q))
            .map((st) => (
              <div key={st.id} className="mobile-record-card">
                <div className="mobile-record-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="avatar-circle" style={{ width: 32, height: 32 }}>{st.initials}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{st.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                        {tx(st.role, lang)} · <span className="pill">{tx(UI.roles[st.roleKey], lang)}</span>
                      </div>
                      {st.sharedPairNames && st.sharedPairNames.length > 0 && (
                        <div style={{ fontSize: 11, color: 'var(--warning)', marginTop: 2 }}>
                          {lang === 'ru' ? 'Пара (2 повара):' : 'Жуп:'} {st.sharedPairNames.join(' & ')}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>{lang === 'ru' ? 'Смена' : 'Нөөмөт'}</span>
                    <button type="button" className={`switch-btn ${st.onShift ? 'on' : ''}`} onClick={() => toggleStaffOnShift(st.id)}>
                      <span className="switch-thumb" />
                    </button>
                  </div>
                </div>

                <div className="mobile-record-meta" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>PIN: <span className="pill">{st.pinCode}</span></span>
                  <button
                    type="button"
                    className={`btn btn-sm ${currentStaff.id === st.id ? 'btn-primary' : ''}`}
                    onClick={() => switchStaff(st.id)}
                  >
                    <UserCheck size={12} /> {currentStaff.id === st.id ? (lang === 'ru' ? 'Активен' : 'Активдүү') : (lang === 'ru' ? 'Войти' : 'Кирүү')}
                  </button>
                  <span>{lang === 'ru' ? 'Выручка' : 'Сатуу'}: <strong>{formatSom(st.salesTotal)}</strong></span>
                </div>

                <div className="mobile-perm-grid">
                  {permKeys.map((pk) => (
                    <div key={pk.key} className="mobile-perm-row">
                      <span>{tx(pk.label, lang)}</span>
                      <button
                        type="button"
                        className={`switch-btn ${st.permissions[pk.key] ? 'on' : ''}`}
                        onClick={() => toggleStaffPermission(st.id, pk.key)}
                      >
                        <span className="switch-thumb" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'ru' ? 'Сотрудник' : 'Кызматкер'}</th>
                <th>{lang === 'ru' ? 'Роль / Доступ' : 'Роль'}</th>
                <th>PIN</th>
                <th>{lang === 'ru' ? 'На смене' : 'Нөөмөттө'}</th>
                {permKeys.map((pk) => (
                  <th key={pk.key}>{tx(pk.label, lang)}</th>
                ))}
                <th>{lang === 'ru' ? 'Выручка' : 'Сатуу'}</th>
                <th>{lang === 'ru' ? 'Вход' : 'Кирүү'}</th>
              </tr>
            </thead>
            <tbody>
              {staff
                .filter((st) => !q || st.name.toLowerCase().includes(q) || tx(st.role, lang).toLowerCase().includes(q))
                .map((st) => (
                  <tr key={st.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="avatar-circle" style={{ width: 26, height: 26 }}>{st.initials}</span>
                        <div>
                          <strong>{st.name}</strong>
                          {st.sharedPairNames && st.sharedPairNames.length > 0 && (
                            <div style={{ fontSize: 11, color: 'var(--warning)' }}>
                              {st.sharedPairNames.join(' & ')}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>{tx(st.role, lang)}</div>
                      <span className="pill">{tx(UI.roles[st.roleKey], lang)}</span>
                    </td>
                    <td><span className="pill">{st.pinCode}</span></td>
                    <td>
                      <button type="button" className={`switch-btn ${st.onShift ? 'on' : ''}`} onClick={() => toggleStaffOnShift(st.id)}>
                        <span className="switch-thumb" />
                      </button>
                    </td>
                    {permKeys.map((pk) => (
                      <td key={pk.key}>
                        <button
                          type="button"
                          className={`switch-btn ${st.permissions[pk.key] ? 'on' : ''}`}
                          onClick={() => toggleStaffPermission(st.id, pk.key)}
                        >
                          <span className="switch-thumb" />
                        </button>
                      </td>
                    ))}
                    <td><strong>{formatSom(st.salesTotal)}</strong></td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${currentStaff.id === st.id ? 'btn-primary' : ''}`}
                        onClick={() => switchStaff(st.id)}
                      >
                        <UserCheck size={12} /> {currentStaff.id === st.id ? (lang === 'ru' ? 'Активен' : 'Активдүү') : (lang === 'ru' ? 'Войти' : 'Кирүү')}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={staffModal}
        onClose={() => setStaffModal(false)}
        title={lang === 'ru' ? 'Новый сотрудник ресторана' : 'Ресторандын жаңы кызматкери'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setStaffModal(false)}>{tx(UI.common.cancel, lang)}</button>
            <button type="submit" form="st-add-form" className="btn btn-primary">{tx(UI.common.add, lang)}</button>
          </>
        }
      >
        <form id="st-add-form" className="form-grid" onSubmit={handleAddStaff}>
          <div className="field">
            <label>{lang === 'ru' ? 'ФИО' : 'Аты-жөнү'}</label>
            <input className="input" required value={sName} onChange={(e) => setSName(e.target.value)} />
          </div>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Роль доступа (RBAC)' : 'Кирүү ролу'}</label>
              <select className="input" value={sRoleKey} onChange={(e) => setSRoleKey(e.target.value as StaffRoleKey)}>
                <option value="admin">{tx(UI.roles.admin, lang)}</option>
                <option value="head_chef">{tx(UI.roles.head_chef, lang)}</option>
                <option value="waiter">{tx(UI.roles.waiter, lang)}</option>
                <option value="bakery_cook">{tx(UI.roles.bakery_cook, lang)}</option>
              </select>
            </div>
            <div className="field">
              <label>PIN (4 цифры)</label>
              <input className="input" value={sPin} onChange={(e) => setSPin(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>{lang === 'ru' ? 'Отображаемая должность (опц.)' : 'Кызматы (ыкт.)'}</label>
            <input className="input" value={sRole} onChange={(e) => setSRole(e.target.value)} placeholder={tx(roleDefaults[sRoleKey].label, lang)} />
          </div>
          {sRoleKey === 'bakery_cook' && (
            <div className="field">
              <label>{lang === 'ru' ? 'Имена двух поваров (через запятую)' : 'Эки наабайчынын аттары'}</label>
              <input className="input" value={sSharedPair} onChange={(e) => setSSharedPair(e.target.value)} placeholder="Алина Б., Гульмира Т." />
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
};
