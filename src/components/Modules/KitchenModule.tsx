import React, { useEffect, useState } from 'react';
import { Archive, Check, Clock, Flag, Flame, Printer, Volume2, VolumeX } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { STATION_NAMES, UI, formatSom, tx } from '../../i18n/translations';
import { useRestaurant } from '../../store/RestaurantContext';
import { PrintStationId } from '../../types';

export const KitchenModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    kitchenTickets,
    printStations,
    advanceKitchenTicket,
    togglePrintStation,
    dishes,
    toggleDishStopList,
    toggleDishFlagged,
    setDishLimit,
    currentStaff,
    activeBakeryOperator,
    setActiveBakeryOperator,
    hardwareSettings,
    updateHardwareSettings,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const isBakeryCook = currentStaff.roleKey === 'bakery_cook';
  const [stationFilter, setStationFilter] = useState<'all' | PrintStationId>(
    isBakeryCook ? 'pastry' : 'all'
  );
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const q = searchQuery.trim().toLowerCase();

  useEffect(() => {
    setStationFilter(currentStaff.roleKey === 'bakery_cook' ? 'pastry' : 'all');
  }, [currentStaff.roleKey]);

  const canViewFlagged = currentStaff.permissions.canViewFlaggedDishes;
  const canEditStop = currentStaff.permissions.canEditStopList;
  const canManageStations = canEditStop && !isBakeryCook;

  if (activeTab === 'kds') {
    const effectiveStation = isBakeryCook ? 'pastry' : stationFilter;
    const activeTickets = kitchenTickets.filter(
      (kt) =>
        kt.status !== 'served' &&
        (effectiveStation === 'all' || kt.stationId === effectiveStation) &&
        (!q ||
          kt.orderNumber.toLowerCase().includes(q) ||
          tx(kt.tableLabel, lang).toLowerCase().includes(q) ||
          kt.items.some((item) => tx(item.name, lang).toLowerCase().includes(q)))
    );

    return (
      <div>
        {currentStaff.roleKey === 'bakery_cook' && currentStaff.sharedPairNames && currentStaff.sharedPairNames.length > 0 && (
          <div className="card card-pad" style={{ marginBottom: 12, borderLeft: '3px solid var(--warning)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>
                  {lang === 'ru' ? 'Повар выпечки для двоих (совместная смена)' : 'Эки наабайчы (биргелешкен нөөмөт)'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>
                  {lang === 'ru'
                    ? `Сейчас за планшетом цеха Выпечки: ${activeBakeryOperator}`
                    : `Азыр планшетте: ${activeBakeryOperator}`}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {currentStaff.sharedPairNames.map((op) => (
                  <button
                    key={op}
                    type="button"
                    className={`btn btn-sm ${activeBakeryOperator === op ? 'btn-primary' : ''}`}
                    onClick={() => {
                      setActiveBakeryOperator(op);
                      notify(lang === 'ru' ? `Оператор выпечки: ${op}` : `Оператор: ${op}`);
                    }}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="toolbar-row">
          <div className={isMobile ? 'hscroll-strip' : ''} style={isMobile ? undefined : { display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {!isBakeryCook && (
              <button
                type="button"
                className={`subnav-pill ${effectiveStation === 'all' ? 'active' : ''}`}
                style={{ border: '1px solid var(--border)' }}
                onClick={() => setStationFilter('all')}
              >
                {tx(UI.common.all, lang)} ({kitchenTickets.filter((k) => k.status !== 'served').length})
              </button>
            )}
            {(isBakeryCook ? (['pastry'] as PrintStationId[]) : (Object.keys(STATION_NAMES) as PrintStationId[])).map((st) => (
              <button
                key={st}
                type="button"
                className={`subnav-pill ${effectiveStation === st ? 'active' : ''}`}
                style={{ border: '1px solid var(--border)' }}
                onClick={() => setStationFilter(st)}
              >
                {tx(STATION_NAMES[st], lang)}
              </button>
            ))}
          </div>
        </div>

        {activeTickets.length === 0 ? (
          <div className="empty-state">
            {lang === 'ru' ? 'Все заказы приготовлены и отданы в зал' : 'Бардык буйрутмалар даярдалып берилди'}
          </div>
        ) : (
          <div className="kds-grid">
            {activeTickets.map((kt) => (
              <div key={kt.id} className={`kds-ticket status-${kt.status}`}>
                <div className="kds-ticket-head">
                  <div>
                    <strong>{kt.orderNumber} · {tx(kt.tableLabel, lang)}</strong>
                    <div style={{ fontSize: 11, opacity: 0.85 }}>
                      {tx(STATION_NAMES[kt.stationId], lang)} · {kt.course} {lang === 'ru' ? 'курс' : 'курс'}
                    </div>
                  </div>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: 12 }}>
                    <Clock size={12} /> {kt.elapsedMin}m
                  </span>
                </div>

                <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                  {kt.items.map((item, idx) => (
                    <div key={`${kt.id}-item-${idx}`} style={{ paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                        <span>{tx(item.name, lang)}</span>
                        <span>×{item.qty}</span>
                      </div>
                      {item.modifiers.length > 0 && (
                        <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
                          {item.modifiers.map((m) => tx(m, lang)).join(' · ')}
                        </div>
                      )}
                      {item.note && (
                        <div style={{ fontSize: 11.5, fontStyle: 'italic', color: 'var(--ink-secondary)', marginTop: 2 }}>
                          «{item.note}»
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="pill">{tx(UI.kitchenStatus[kt.status], lang)}</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      advanceKitchenTicket(kt.id);
                      notify(`${kt.orderNumber} → ${tx(UI.kitchenStatus[kt.status === 'new' ? 'cooking' : kt.status === 'cooking' ? 'ready' : 'served'], lang)}`);
                    }}
                  >
                    {kt.status === 'new' && (
                      <>
                        <Flame size={13} /> {lang === 'ru' ? 'Готовить' : 'Даярдоо'}
                      </>
                    )}
                    {kt.status === 'cooking' && (
                      <>
                        <Check size={13} /> {lang === 'ru' ? 'Готово' : 'Даяр'}
                      </>
                    )}
                    {kt.status === 'ready' && (
                      <>
                        <Check size={13} /> {lang === 'ru' ? 'Отдать' : 'Берүү'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'stations') {
    return (
      <div>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'Станции сервис-печати и резервирование (r_keeper)' : 'Сервис-басып чыгаруу станциялары'}
            </strong>
            {!canManageStations && (
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>
                {tx(UI.common.viewOnly, lang)}
              </div>
            )}
          </div>
        </div>

        <div className="card card-pad" style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {hardwareSettings.mutePrintSounds ? <VolumeX size={16} color="var(--warning)" /> : <Volume2 size={16} color="var(--success)" />}
              <strong style={{ fontSize: 14 }}>
                {lang === 'ru' ? 'Оборудование, звук и архив чеков' : 'Жабдуулар, үн жана чек архиви'}
              </strong>
            </div>
            <span className="pill">
              <Archive size={12} /> {lang === 'ru' ? 'Локальный архив активен' : 'Жергиликтүү архив күйүк'}
            </span>
          </div>

          <div className="cards-grid" style={{ gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 8 }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>
                  {lang === 'ru' ? 'Отключить звук печати чеков' : 'Чек басуу үнүн өчүрүү'}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                  {lang === 'ru' ? 'Убирает звуковой сигнал POS при выходе чека' : 'Чек чыккандагы үндү өчүрөт'}
                </div>
              </div>
              <button
                type="button"
                disabled={!canManageStations}
                className={`switch-btn ${hardwareSettings.mutePrintSounds ? 'on' : ''}`}
                onClick={() => canManageStations && updateHardwareSettings({ mutePrintSounds: !hardwareSettings.mutePrintSounds })}
              >
                <span className="switch-thumb" />
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 8 }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>
                  {lang === 'ru' ? 'Печатать 2 экземпляра (Оригинал + Копия)' : '2 нуска басуу (Оригинал + Көчүрмө)'}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                  {lang === 'ru' ? 'При закрытии счёта официантом' : 'Официант эсепти жапканда'}
                </div>
              </div>
              <button
                type="button"
                disabled={!canManageStations}
                className={`switch-btn ${hardwareSettings.printTwoCopies ? 'on' : ''}`}
                onClick={() => canManageStations && updateHardwareSettings({ printTwoCopies: !hardwareSettings.printTwoCopies })}
              >
                <span className="switch-thumb" />
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 8 }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>
                  {lang === 'ru' ? 'Автосохранение чеков на ПК' : 'Чектерди компьютерге сактоо'}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                  {lang === 'ru' ? 'Локальный журнал в памяти браузера' : 'Браузердин эсиндеги архив'}
                </div>
              </div>
              <button
                type="button"
                disabled={!canManageStations}
                className={`switch-btn ${hardwareSettings.autoArchiveLocal ? 'on' : ''}`}
                onClick={() => canManageStations && updateHardwareSettings({ autoArchiveLocal: !hardwareSettings.autoArchiveLocal })}
              >
                <span className="switch-thumb" />
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 8 }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>
                  {lang === 'ru' ? 'Скачивать .txt копию чека при закрытии' : 'Жапканда .txt көчүрмөсүн жүктөө'}
                </div>
                <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                  {lang === 'ru' ? 'Авто-файл на диск при каждой оплате' : 'Ар бир төлөмдө файл сактоо'}
                </div>
              </div>
              <button
                type="button"
                disabled={!canManageStations}
                className={`switch-btn ${hardwareSettings.autoDownloadReceiptFile ? 'on' : ''}`}
                onClick={() => canManageStations && updateHardwareSettings({ autoDownloadReceiptFile: !hardwareSettings.autoDownloadReceiptFile })}
              >
                <span className="switch-thumb" />
              </button>
            </div>
          </div>
        </div>

        <div className="cards-grid">
          {printStations.map((st) => (
            <div key={st.id} className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span className={`pill ${st.online ? 'pill-dark' : ''}`}>
                  <Printer size={12} /> {st.online ? (lang === 'ru' ? 'В сети' : 'Онлайн') : (lang === 'ru' ? 'Оффлайн → Резерв' : 'Оффлайн → Резерв')}
                </span>
                <button
                  type="button"
                  disabled={!canManageStations}
                  className={`switch-btn ${st.online ? 'on' : ''}`}
                  onClick={() => canManageStations && togglePrintStation(st.id)}
                >
                  <span className="switch-thumb" />
                </button>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{tx(st.name, lang)}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 4 }}>
                {lang === 'ru' ? 'Основной принтер' : 'Негизги принтер'}: <strong>{st.printerName}</strong>
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>
                {lang === 'ru' ? 'Резервный' : 'Резервдик'}: {st.backupPrinter}
              </div>
              <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: 12, color: 'var(--ink-muted)' }}>
                {lang === 'ru' ? 'Напечатано марок за смену' : 'Нөөмөттө басылды'}: <strong>{st.printedCount}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Stop-List tab
  const filteredDishes = dishes.filter((d) => {
    const matchesSearch = !q || tx(d.name, lang).toLowerCase().includes(q) || d.code.toLowerCase().includes(q);
    const matchesFlag = !canViewFlagged || !onlyFlagged || Boolean(d.flagged);
    return matchesSearch && matchesFlag;
  });
  const stoppedCount = dishes.filter((d) => d.stopListed).length;
  const flaggedCount = dishes.filter((d) => d.flagged).length;

  return (
    <div>
      <div className="toolbar-row">
        <div>
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? `Управление стоп-листом и лимитами (${stoppedCount} в стоп-листе)` : `Стоп-лист жана чектөөлөр (${stoppedCount} стопто)`}
          </strong>
          {!canEditStop && (
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>
              {lang === 'ru' ? 'Режим просмотра: изменение стоп-листа ограничено для вашей роли.' : 'Көрүү режими гана.'}
            </div>
          )}
        </div>
        {canViewFlagged && (
          <button
            type="button"
            className={`btn btn-sm ${onlyFlagged ? 'btn-primary' : ''}`}
            onClick={() => setOnlyFlagged((v) => !v)}
          >
            <Flag size={13} />
            {lang === 'ru' ? `Отмеченные блюда (${flaggedCount})` : `Белгиленген тамактар (${flaggedCount})`}
          </button>
        )}
      </div>

      {isMobile ? (
        <div className="mobile-record-list">
          {filteredDishes.map((d) => (
            <div key={d.id} className="mobile-record-card">
              <div className="mobile-record-head">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3, flexWrap: 'wrap' }}>
                    <span className="pill">{d.code}</span>
                    <span className="pill">{tx(STATION_NAMES[d.stationId], lang)}</span>
                    {canViewFlagged && d.flagged && (
                      <span className="flag-badge">
                        <Flag size={11} /> {d.flagNote ? tx(d.flagNote, lang) : (lang === 'ru' ? 'Отмечено' : 'Белгиленген')}
                      </span>
                    )}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{tx(d.name, lang)}</div>
                </div>
                <strong>{formatSom(d.price)}</strong>
              </div>

              <div className="mobile-record-foot">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{lang === 'ru' ? 'Лимит' : 'Чек'}:</span>
                  <input
                    type="number"
                    className="input"
                    style={{ width: 82, height: 32, minHeight: 32 }}
                    disabled={!canEditStop}
                    value={d.remainingLimit ?? ''}
                    placeholder="∞"
                    min={0}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '') {
                        setDishLimit(d.id, undefined);
                        return;
                      }
                      const parsed = Math.floor(Number(val));
                      if (Number.isFinite(parsed)) {
                        setDishLimit(d.id, Math.max(0, parsed));
                      }
                    }}
                  />
                  {canEditStop && d.remainingLimit !== undefined && (
                    <button type="button" className="btn btn-sm" onClick={() => setDishLimit(d.id, undefined)}>
                      ∞
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {canViewFlagged && (
                    <button
                      type="button"
                      className={`btn btn-sm ${d.flagged ? 'btn-primary' : ''}`}
                      onClick={() => toggleDishFlagged(d.id, d.flagNote || { ru: 'Особый контроль шефа', ky: 'Ашпозчунун көзөмөлү' })}
                      title={lang === 'ru' ? 'Отметить блюдо' : 'Тамакты белгилөө'}
                    >
                      <Flag size={12} />
                    </button>
                  )}
                  <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                    {d.stopListed ? (lang === 'ru' ? 'Стоп' : 'Стоп') : (lang === 'ru' ? 'В наличии' : 'Бар')}
                  </span>
                  <button
                    type="button"
                    className={`switch-btn ${d.stopListed ? 'on' : ''}`}
                    disabled={!canEditStop}
                    onClick={() => {
                      if (!canEditStop) return;
                      toggleDishStopList(d.id);
                      notify(`${tx(d.name, lang)} ${!d.stopListed ? '→ Стоп-лист' : '→ Доступно'}`);
                    }}
                  >
                    <span className="switch-thumb" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{lang === 'ru' ? 'Код' : 'Код'}</th>
                <th>{lang === 'ru' ? 'Блюдо' : 'Тамак'}</th>
                <th>{lang === 'ru' ? 'Цех' : 'Цех'}</th>
                <th>{lang === 'ru' ? 'Цена' : 'Баасы'}</th>
                <th>{lang === 'ru' ? 'Лимит порций' : 'Порция чеги'}</th>
                {canViewFlagged && <th>{lang === 'ru' ? 'Отметка (Шеф/Админ)' : 'Белги'}</th>}
                <th>{lang === 'ru' ? 'В стоп-листе' : 'Стоп-листте'}</th>
              </tr>
            </thead>
            <tbody>
              {filteredDishes.map((d) => (
                <tr key={d.id}>
                  <td><span className="pill">{d.code}</span></td>
                  <td style={{ fontWeight: 600 }}>
                    {tx(d.name, lang)}
                    {canViewFlagged && d.flagged && d.flagNote && (
                      <div style={{ fontSize: 11, color: 'var(--danger)', fontWeight: 500 }}>{tx(d.flagNote, lang)}</div>
                    )}
                  </td>
                  <td>{tx(STATION_NAMES[d.stationId], lang)}</td>
                  <td>{formatSom(d.price)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input
                        type="number"
                        className="input"
                        style={{ width: 78, height: 28 }}
                        disabled={!canEditStop}
                        value={d.remainingLimit ?? ''}
                        placeholder="∞"
                        min={0}
                      onChange={(e) => {
                          const val = e.target.value;
                          if (val === '') {
                            setDishLimit(d.id, undefined);
                            return;
                          }
                          const parsed = Math.floor(Number(val));
                          if (Number.isFinite(parsed)) {
                            setDishLimit(d.id, Math.max(0, parsed));
                          }
                        }}
                      />
                      {canEditStop && d.remainingLimit !== undefined && (
                        <button type="button" className="btn btn-sm" onClick={() => setDishLimit(d.id, undefined)}>
                          ∞
                        </button>
                      )}
                    </div>
                  </td>
                  {canViewFlagged && (
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${d.flagged ? 'btn-primary' : ''}`}
                        onClick={() => toggleDishFlagged(d.id, d.flagNote || { ru: 'Особый контроль шефа', ky: 'Ашпозчунун көзөмөлү' })}
                      >
                        <Flag size={12} /> {d.flagged ? (lang === 'ru' ? 'Отмечено' : 'Белгиленген') : (lang === 'ru' ? 'Отметить' : 'Белгилөө')}
                      </button>
                    </td>
                  )}
                  <td>
                    <button
                      type="button"
                      className={`switch-btn ${d.stopListed ? 'on' : ''}`}
                      disabled={!canEditStop}
                      onClick={() => {
                        if (!canEditStop) return;
                        toggleDishStopList(d.id);
                        notify(`${tx(d.name, lang)} ${!d.stopListed ? '→ Стоп-лист' : '→ Доступно'}`);
                      }}
                    >
                      <span className="switch-thumb" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
