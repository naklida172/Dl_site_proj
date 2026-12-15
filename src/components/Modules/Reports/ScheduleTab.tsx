import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { StaffAbsence } from '../../../types';
import { Modal } from '../../Layout/Modal';

export const ScheduleTab: React.FC = () => {
  const {
    lang,
    searchQuery,
    staff,
    currentStaff,
    weeklyShifts,
    staffAbsences,
    cycleStaffShift,
    addStaffAbsence,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const canManageAccounts = currentStaff.permissions.canManageAccounts;

  const [absModal, setAbsModal] = useState(false);
  const [abStaff, setAbStaff] = useState(staff[0]?.name ?? 'Айжан Садыкова');
  const [abType, setAbType] = useState<StaffAbsence['type']>('vacation');
  const [abFrom, setAbFrom] = useState('18.12.2026');
  const [abTo, setAbTo] = useState('20.12.2026');
  const [abComment, setAbComment] = useState('');

  const q = searchQuery.trim().toLowerCase();
  const dayNames =
    lang === 'ru'
      ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
      : ['Дш', 'Шш', 'Шр', 'Бш', 'Жм', 'Иш', 'Жк'];

  const visibleShifts = useMemo(
    () => weeklyShifts.filter((ws) => !q || ws.staffName.toLowerCase().includes(q)),
    [q, weeklyShifts]
  );

  const visibleAbsences = useMemo(
    () =>
      staffAbsences.filter(
        (ab) =>
          !q ||
          ab.staffName.toLowerCase().includes(q) ||
          tx(ab.comment, lang).toLowerCase().includes(q) ||
          tx(UI.absenceTypes[ab.type], lang).toLowerCase().includes(q)
      ),
    [lang, q, staffAbsences]
  );

  const handleAddAbs = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageAccounts || !abStaff) return;
    addStaffAbsence({
      staffName: abStaff,
      type: abType,
      from: abFrom.trim() || '18.12.2026',
      to: abTo.trim() || '20.12.2026',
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
            {lang === 'ru'
              ? 'График смен персонала (Пн–Вс)'
              : 'Кызматкерлердин нөөмөт графиги (Дш–Жк)'}
          </strong>
          <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            {canManageAccounts
              ? lang === 'ru'
                ? 'Нажмите на ячейку дня, чтобы сменить смену: Утро → Вечер → Выходной'
                : 'Алмаштыруу үчүн уячаны басыңыз: Эртең → Кеч → Дем алыш'
              : tx(UI.common.viewOnly, lang)}
          </div>
        </div>
      </div>

      {isMobile ? (
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            <span className="pill pill-mid">
              {lang === 'ru' ? 'У = Утро (09–17)' : 'Э = Эртең (09–17)'}
            </span>
            <span className="pill pill-dark">
              {lang === 'ru' ? 'В = Вечер (15–23)' : 'К = Кеч (15–23)'}
            </span>
            <span className="pill">{lang === 'ru' ? '— = Выходной' : '— = Дем алыш'}</span>
          </div>
          <div className="mobile-record-list">
            {visibleShifts.map((ws) => (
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
                        disabled={!canManageAccounts}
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
                  <th key={dn} style={{ textAlign: 'center' }}>
                    {dn}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleShifts.map((ws) => (
                <tr key={ws.staffId}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{ws.staffName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{tx(ws.role, lang)}</div>
                  </td>
                  {ws.days.map((slot, idx) => (
                    <td key={idx} style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        disabled={!canManageAccounts}
                        className={`pill ${
                          slot === 'morning' ? 'pill-mid' : slot === 'evening' ? 'pill-dark' : ''
                        }`}
                        style={{
                          border: 'none',
                          cursor: canManageAccounts ? 'pointer' : 'default',
                          opacity: canManageAccounts ? 1 : 0.8,
                        }}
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
        {canManageAccounts && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              if (!abStaff && staff[0]) setAbStaff(staff[0].name);
              setAbsModal(true);
            }}
          >
            <Plus size={14} />
            {lang === 'ru' ? 'Добавить отсутствие' : 'Жок болуу кошуу'}
          </button>
        )}
      </div>

      {isMobile ? (
        <div className="mobile-record-list">
          {visibleAbsences.map((ab) => (
            <div key={ab.id} className="mobile-record-card">
              <div className="mobile-record-head">
                <strong style={{ fontSize: 14 }}>{ab.staffName}</strong>
                <span className="pill pill-mid">{tx(UI.absenceTypes[ab.type], lang)}</span>
              </div>
              <div className="mobile-record-meta">
                <span>
                  {ab.from} — {ab.to}
                </span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                {tx(ab.comment, lang)}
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
                <th>{lang === 'ru' ? 'Причина' : 'Себеби'}</th>
                <th>{lang === 'ru' ? 'Период' : 'Мезгил'}</th>
                <th>{tx(UI.common.comment, lang)}</th>
              </tr>
            </thead>
            <tbody>
              {visibleAbsences.map((ab) => (
                <tr key={ab.id}>
                  <td style={{ fontWeight: 600 }}>{ab.staffName}</td>
                  <td>
                    <span className="pill pill-mid">{tx(UI.absenceTypes[ab.type], lang)}</span>
                  </td>
                  <td>
                    {ab.from} — {ab.to}
                  </td>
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
            <button type="button" className="btn" onClick={() => setAbsModal(false)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="st-abs-form" className="btn btn-primary">
              {tx(UI.common.save, lang)}
            </button>
          </>
        }
      >
        <form id="st-abs-form" className="form-grid" onSubmit={handleAddAbs}>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Сотрудник' : 'Кызматкер'}</label>
              <select
                className="select"
                value={abStaff}
                onChange={(e) => setAbStaff(e.target.value)}
              >
                {staff.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Причина' : 'Себеби'}</label>
              <select
                className="select"
                value={abType}
                onChange={(e) => setAbType(e.target.value as StaffAbsence['type'])}
              >
                <option value="vacation">{tx(UI.absenceTypes.vacation, lang)}</option>
                <option value="sick">{tx(UI.absenceTypes.sick, lang)}</option>
                <option value="day_off">{tx(UI.absenceTypes.day_off, lang)}</option>
              </select>
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'С' : 'Башталышы'}</label>
              <input
                className="input"
                required
                value={abFrom}
                onChange={(e) => setAbFrom(e.target.value)}
              />
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'По' : 'Аякташы'}</label>
              <input
                className="input"
                required
                value={abTo}
                onChange={(e) => setAbTo(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>{tx(UI.common.comment, lang)}</label>
            <input
              className="input"
              value={abComment}
              onChange={(e) => setAbComment(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
