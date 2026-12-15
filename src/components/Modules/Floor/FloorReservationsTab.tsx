import React, { useState } from 'react';
import { CalendarPlus, Check, Phone, Plus } from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, formatSom, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { HallZoneId } from '../../../types';
import { TODAY_DISPLAY } from '../../../utils/dateTime';

interface FloorReservationsTabProps {
  mode: 'reservations' | 'booking_widget';
  q: string;
  onOpenNewReservation: () => void;
}

export const FloorReservationsTab: React.FC<FloorReservationsTabProps> = ({
  mode,
  q,
  onOpenNewReservation,
}) => {
  const { lang, tables, reservations, seatReservation, addReservation, notify } = useRestaurant();
  const isMobile = useIsMobile();

  const [wZone, setWZone] = useState<HallZoneId>('main');
  const [wGuests, setWGuests] = useState('4');
  const [wDate, setWDate] = useState(TODAY_DISPLAY);
  const [wTime, setWTime] = useState('19:30');
  const [wName, setWName] = useState('');
  const [wPhone, setWPhone] = useState('');
  const [wNote, setWNote] = useState('');

  if (mode === 'reservations') {
    const filteredRes = reservations.filter(
      (r) => !q || r.guestName.toLowerCase().includes(q) || r.tableNumber.toLowerCase().includes(q)
    );

    return (
      <div>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru'
                ? `Журнал бронирования столов · ${TODAY_DISPLAY}`
                : `Столдорду брондоо журналы · ${TODAY_DISPLAY}`}
            </strong>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            disabled={tables.length === 0}
            onClick={onOpenNewReservation}
          >
            <Plus size={15} />
            {lang === 'ru' ? 'Новая бронь' : 'Жаңы бронь'}
          </button>
        </div>

        {isMobile ? (
          <div className="mobile-record-list">
            {filteredRes.map((r) => (
              <div key={r.id} className="mobile-record-card">
                <div className="mobile-record-head">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{r.guestName}</div>
                    <a
                      href={`tel:${r.phone.replace(/\s+/g, '')}`}
                      style={{
                        fontSize: 12,
                        color: 'var(--ink-secondary)',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        marginTop: 2,
                      }}
                    >
                      <Phone size={12} /> {r.phone}
                    </a>
                  </div>
                  <span className={`pill ${r.status === 'seated' ? 'pill-dark' : 'pill-mid'}`}>
                    {r.status === 'confirmed'
                      ? lang === 'ru'
                        ? 'Ожидается'
                        : 'Күтүлүүдө'
                      : lang === 'ru'
                      ? 'Посажен'
                      : 'Отургузулду'}
                  </span>
                </div>
                <div className="mobile-record-meta">
                  <span>
                    <span className="pill">
                      {tx(UI.common.table, lang)} {r.tableNumber}
                    </span>
                  </span>
                  <span>
                    <strong>{r.time}</strong>
                  </span>
                  <span>
                    {r.guestsCount} {lang === 'ru' ? 'гост.' : 'конок'}
                  </span>
                  {r.deposit > 0 && (
                    <span>
                      {lang === 'ru' ? 'Депозит' : 'Депозит'}: <strong>{formatSom(r.deposit)}</strong>
                    </span>
                  )}
                </div>
                {tx(r.note, lang) && (
                  <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{tx(r.note, lang)}</div>
                )}
                {r.status === 'confirmed' && (
                  <div className="mobile-record-foot">
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                      onClick={() => seatReservation(r.id)}
                    >
                      <Check size={14} /> {lang === 'ru' ? 'Посадить' : 'Отургузуу'}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{tx(UI.common.guest, lang)}</th>
                  <th>{tx(UI.common.phone, lang)}</th>
                  <th>{tx(UI.common.table, lang)}</th>
                  <th>{tx(UI.common.guests, lang)}</th>
                  <th>{tx(UI.common.time, lang)}</th>
                  <th>{lang === 'ru' ? 'Депозит' : 'Депозит'}</th>
                  <th>{tx(UI.common.comment, lang)}</th>
                  <th>{tx(UI.common.status, lang)}</th>
                  <th>{tx(UI.common.actions, lang)}</th>
                </tr>
              </thead>
              <tbody>
                {filteredRes.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.guestName}</td>
                    <td>{r.phone}</td>
                    <td>
                      <span className="pill">{r.tableNumber}</span>
                    </td>
                    <td>{r.guestsCount}</td>
                    <td>
                      <strong>{r.time}</strong>
                    </td>
                    <td>{r.deposit > 0 ? formatSom(r.deposit) : '—'}</td>
                    <td style={{ color: 'var(--ink-secondary)' }}>{tx(r.note, lang)}</td>
                    <td>
                      <span className={`pill ${r.status === 'seated' ? 'pill-dark' : 'pill-mid'}`}>
                        {r.status === 'confirmed'
                          ? lang === 'ru'
                            ? 'Ожидается'
                            : 'Күтүлүүдө'
                          : lang === 'ru'
                          ? 'Посажен'
                          : 'Отургузулду'}
                      </span>
                    </td>
                    <td>
                      {r.status === 'confirmed' ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => seatReservation(r.id)}
                        >
                          <Check size={13} /> {lang === 'ru' ? 'Посадить' : 'Отургузуу'}
                        </button>
                      ) : (
                        <span style={{ color: 'var(--ink-muted)' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // Booking Widget
  const handleWidgetBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wName.trim()) return;
    const freeTbl =
      tables.find((t) => t.zone === wZone && t.status === 'free') ??
      tables.find((t) => t.status === 'free') ??
      tables[0];
    if (!freeTbl) {
      notify(lang === 'ru' ? 'Нет доступных столов для брони' : 'Бош стол жок');
      return;
    }
    addReservation({
      guestName: wName.trim(),
      phone: wPhone.trim() || '+996 555 000 000',
      tableId: freeTbl.id,
      tableNumber: freeTbl.number,
      guestsCount: Math.max(1, Number(wGuests) || 2),
      time: wTime,
      date: wDate,
      deposit: 0,
      note: wNote.trim() || { ru: 'Онлайн-бронь с виджета', ky: 'Виджеттен онлайн-бронь' },
    });
    setWName('');
    setWPhone('');
    setWNote('');
    notify(
      lang === 'ru'
        ? `Стол ${freeTbl.number} забронирован через виджет!`
        : `Виджет аркылуу ${freeTbl.number}-стол брондолду!`
    );
  };

  return (
    <div style={{ maxWidth: 490, margin: '10px auto' }} className="card card-pad">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          paddingBottom: 12,
          marginBottom: 14,
          borderBottom: '1px solid var(--border)',
        }}
      >
        <span className="brand-emblem">R</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>
            {lang === 'ru' ? 'Виджет онлайн-бронирования стола' : 'Столду онлайн-брондоо виджети'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            {lang === 'ru'
              ? 'Гостевая форма для сайта — сразу создаёт бронь в журнале'
              : 'Сайт үчүн конок формасы'}
          </div>
        </div>
      </div>

      <form className="form-grid" onSubmit={handleWidgetBooking}>
        <div className="form-row-2">
          <div className="field">
            <label>{lang === 'ru' ? 'Зона зала' : 'Зал бөлүгү'}</label>
            <select className="select" value={wZone} onChange={(e) => setWZone(e.target.value as HallZoneId)}>
              <option value="main">{lang === 'ru' ? 'Основной зал' : 'Негизги зал'}</option>
              <option value="terrace_vip">{lang === 'ru' ? 'Терраса и VIP' : 'Терраса жана VIP'}</option>
            </select>
          </div>
          <div className="field">
            <label>{tx(UI.common.guests, lang)}</label>
            <input
              className="input"
              type="number"
              min={1}
              max={16}
              value={wGuests}
              onChange={(e) => setWGuests(e.target.value)}
            />
          </div>
        </div>
        <div className="form-row-2">
          <div className="field">
            <label>{tx(UI.common.date, lang)}</label>
            <input className="input" value={wDate} onChange={(e) => setWDate(e.target.value)} />
          </div>
          <div className="field">
            <label>{tx(UI.common.time, lang)}</label>
            <input className="input" value={wTime} onChange={(e) => setWTime(e.target.value)} />
          </div>
        </div>
        <div className="form-row-2">
          <div className="field">
            <label>{lang === 'ru' ? 'Ваше имя' : 'Атыңыз'}</label>
            <input className="input" required value={wName} onChange={(e) => setWName(e.target.value)} />
          </div>
          <div className="field">
            <label>{tx(UI.common.phone, lang)}</label>
            <input
              className="input"
              value={wPhone}
              onChange={(e) => setWPhone(e.target.value)}
              placeholder="+996 ..."
            />
          </div>
        </div>
        <div className="field">
          <label>{lang === 'ru' ? 'Пожелания к столу' : 'Каалоолор'}</label>
          <input className="input" value={wNote} onChange={(e) => setWNote(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary" style={{ marginTop: 4 }} disabled={tables.length === 0}>
          <CalendarPlus size={15} />
          {lang === 'ru' ? 'Забронировать стол' : 'Стол брондоо'}
        </button>
      </form>
    </div>
  );
};
