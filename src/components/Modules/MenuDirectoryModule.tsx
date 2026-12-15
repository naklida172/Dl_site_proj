import React, { useState } from 'react';
import { Eye, Flag, Globe, MessageCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import { useIsMobile } from '../../hooks/useIsMobile';
import { STATION_NAMES, UI, formatSom, tx } from '../../i18n/translations';
import { useRestaurant } from '../../store/RestaurantContext';
import { MenuDish, PrintStationId } from '../../types';
import { Modal } from '../Layout/Modal';

export const MenuDirectoryModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    categories,
    dishes,
    modifierGroups,
    combos,
    priceSchedules,
    currentStaff,
    dispatchWhatsApp,
    toggleDishActive,
    toggleDishStopList,
    toggleDishOnlineVisible,
    toggleDishFlagged,
    addMenuDish,
    updateMenuDish,
    deleteMenuDish,
    addModifierOption,
    addComboSet,
    togglePriceSchedule,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const canEditMenu = currentStaff.permissions.canManageOnlineMenu;
  const canEditStop = currentStaff.permissions.canEditStopList;
  const canSeeFlags = currentStaff.permissions.canViewFlaggedDishes;

  const [catFilter, setCatFilter] = useState<string>('all');
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [onlineMode, setOnlineMode] = useState<'editor' | 'guest'>(canEditMenu ? 'editor' : 'guest');

  // Shared Create / Edit Dish Modal (updates single source of truth for POS & Online Menu)
  const [dishModal, setDishModal] = useState(false);
  const [editingDish, setEditingDish] = useState<MenuDish | null>(null);
  const [dCode, setDCode] = useState('701');
  const [dNameRu, setDNameRu] = useState('');
  const [dNameKy, setDNameKy] = useState('');
  const [dDescRu, setDDescRu] = useState('');
  const [dDescKy, setDDescKy] = useState('');
  const [dWeight, setDWeight] = useState('300 г');
  const [dPrint, setDPrint] = useState('');
  const [dCatId, setDCatId] = useState(categories[0]?.id ?? 'cat_nat');
  const [dPrice, setDPrice] = useState('550');
  const [dStation, setDStation] = useState<PrintStationId>('hot');
  const [dOnlineVis, setDOnlineVis] = useState(true);
  const [dFlagged, setDFlagged] = useState(false);
  const [dFlagNote, setDFlagNote] = useState('');

  const [modModal, setModModal] = useState(false);
  const [mGroupId, setMGroupId] = useState(modifierGroups[0]?.id ?? '');
  const [mName, setMName] = useState('');
  const [mPrice, setMPrice] = useState('80');

  const [cmbModal, setCmbModal] = useState(false);
  const [cbName, setCbName] = useState('');
  const [cbPrice, setCbPrice] = useState('950');
  const [cbDesc, setCbDesc] = useState('');
  const [cbDishIds, setCbDishIds] = useState<string[]>(() => dishes.slice(0, 2).map((d) => d.id));

  const q = searchQuery.trim().toLowerCase();

  const openCreateDish = () => {
    setEditingDish(null);
    setDCode(String(700 + dishes.length + 1));
    setDNameRu('');
    setDNameKy('');
    setDDescRu('');
    setDDescKy('');
    setDWeight('300 г');
    setDPrint('');
    setDCatId(catFilter !== 'all' ? catFilter : categories[0]?.id ?? 'cat_nat');
    setDPrice('550');
    setDStation('hot');
    setDOnlineVis(true);
    setDFlagged(false);
    setDFlagNote('');
    setDishModal(true);
  };

  const openEditDish = (d: MenuDish) => {
    setEditingDish(d);
    setDCode(d.code);
    setDNameRu(tx(d.name, 'ru'));
    setDNameKy(tx(d.name, 'ky'));
    setDDescRu(d.description ? tx(d.description, 'ru') : '');
    setDDescKy(d.description && typeof d.description === 'object' ? d.description.ky : '');
    setDWeight(d.weight ?? '');
    setDPrint(tx(d.printName, 'ru'));
    setDCatId(d.categoryId);
    setDPrice(String(d.price));
    setDStation(d.stationId);
    setDOnlineVis(d.onlineVisible !== false);
    setDFlagged(Boolean(d.flagged));
    setDFlagNote(d.flagNote ? tx(d.flagNote, 'ru') : '');
    setDishModal(true);
  };

  const handleSaveDish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditMenu || !dNameRu.trim()) return;
    const parsedPrice = Number(dPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      notify(lang === 'ru' ? 'Цена не может быть отрицательной' : 'Баасы терс болбошу керек');
      return;
    }

    const upperPrint = (dPrint.trim() || dNameRu.trim()).toUpperCase();
    const preservedPrintName =
      editingDish && typeof editingDish.printName === 'object'
        ? { ru: upperPrint, ky: editingDish.printName.ky }
        : upperPrint;

    const existingFlagKy =
      editingDish?.flagNote && typeof editingDish.flagNote === 'object'
        ? editingDish.flagNote.ky
        : undefined;

    const payload: Omit<MenuDish, 'id'> = {
      code: dCode.trim() || String(700 + dishes.length),
      altCode: editingDish?.altCode ?? `NEW-${dishes.length + 1}`,
      categoryId: dCatId,
      name: { ru: dNameRu.trim(), ky: dNameKy.trim() || dNameRu.trim() },
      printName: preservedPrintName,
      price: Math.round(parsedPrice),
      taxRate: editingDish?.taxRate ?? 12,
      stationId: dStation,
      modifierGroupIds: editingDish?.modifierGroupIds ?? [],
      active: editingDish?.active ?? true,
      stopListed: editingDish?.stopListed ?? false,
      remainingLimit: editingDish?.remainingLimit,
      classification: categories.find((c) => c.id === dCatId)?.name ?? '',
      onlineVisible: dOnlineVis,
      weight: dWeight.trim() || undefined,
      description:
        dDescRu.trim() || dDescKy.trim()
          ? { ru: dDescRu.trim() || dDescKy.trim(), ky: dDescKy.trim() || dDescRu.trim() }
          : undefined,
      flagged: canSeeFlags ? dFlagged : editingDish?.flagged,
      flagNote:
        canSeeFlags && dFlagged
          ? {
              ru: dFlagNote.trim() || 'Отмечено на контроль',
              ky: existingFlagKy || dFlagNote.trim() || 'Көзөмөлгө алынды',
            }
          : canSeeFlags
          ? undefined
          : editingDish?.flagNote,
    };

    if (editingDish) {
      updateMenuDish(editingDish.id, payload);
      notify(lang === 'ru' ? 'Позиция обновлена в POS и Онлайн-меню' : 'Позиция POS жана Онлайн-менюда жаңыртылды');
    } else {
      addMenuDish(payload);
      notify(lang === 'ru' ? 'Блюдо добавлено и доступно на кассе и в онлайн-меню' : 'Тамак кошулду');
    }
    setDishModal(false);
  };

  const renderDishModal = () => (
    <Modal
      open={dishModal}
      onClose={() => setDishModal(false)}
      title={
        editingDish
          ? `${lang === 'ru' ? 'Редактировать блюдо' : 'Тамакты өзгөртүү'} · #${editingDish.code}`
          : lang === 'ru'
          ? 'Новое блюдо в меню и онлайн-меню'
          : 'Жаңы тамак'
      }
      footer={
        <>
          {editingDish && canEditMenu && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                deleteMenuDish(editingDish.id);
                setDishModal(false);
                notify(lang === 'ru' ? 'Блюдо удалено из меню' : 'Тамак менюдан өчүрүлдү');
              }}
            >
              <Trash2 size={14} />
              {lang === 'ru' ? 'Удалить' : 'Өчүрүү'}
            </button>
          )}
          <button type="button" className="btn" onClick={() => setDishModal(false)}>{tx(UI.common.cancel, lang)}</button>
          <button type="submit" form="dish-form" className="btn btn-primary">{tx(UI.common.save, lang)}</button>
        </>
      }
    >
      <form id="dish-form" className="form-grid" onSubmit={handleSaveDish}>
        <div className="form-row-2">
          <div className="field">
            <label>{lang === 'ru' ? 'Код блюда' : 'Тамак коду'}</label>
            <input className="input" value={dCode} onChange={(e) => setDCode(e.target.value)} />
          </div>
          <div className="field">
            <label>{lang === 'ru' ? 'Категория' : 'Категория'}</label>
            <select className="select" value={dCatId} onChange={(e) => setDCatId(e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{tx(c.name, lang)}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-row-2">
          <div className="field">
            <label>{lang === 'ru' ? 'Название (RU)' : 'Аталышы (RU)'}</label>
            <input className="input" required value={dNameRu} onChange={(e) => setDNameRu(e.target.value)} />
          </div>
          <div className="field">
            <label>{lang === 'ru' ? 'Название (КЫР)' : 'Аталышы (КЫР)'}</label>
            <input className="input" value={dNameKy} onChange={(e) => setDNameKy(e.target.value)} />
          </div>
        </div>
        <div className="form-row-2">
          <div className="field">
            <label>{lang === 'ru' ? 'Описание (RU)' : 'Сүрөттөмө (RU)'}</label>
            <input className="input" value={dDescRu} onChange={(e) => setDDescRu(e.target.value)} placeholder="Состав, подача..." />
          </div>
          <div className="field">
            <label>{lang === 'ru' ? 'Описание (КЫР)' : 'Сүрөттөмө (КЫР)'}</label>
            <input className="input" value={dDescKy} onChange={(e) => setDDescKy(e.target.value)} placeholder="Курамы..." />
          </div>
        </div>
        <div className="form-row-2">
          <div className="field">
            <label>{lang === 'ru' ? 'Выход / вес' : 'Салмагы'}</label>
            <input className="input" value={dWeight} onChange={(e) => setDWeight(e.target.value)} placeholder="320 г" />
          </div>
          <div className="field">
            <label>{lang === 'ru' ? 'Печатное имя (кухня)' : 'Басма аты (ашкана)'}</label>
            <input className="input" value={dPrint} onChange={(e) => setDPrint(e.target.value)} />
          </div>
        </div>
        <div className="form-row-2">
          <div className="field">
            <label>{lang === 'ru' ? 'Цена (сом)' : 'Баасы (сом)'}</label>
            <input className="input" type="number" min={0} required value={dPrice} onChange={(e) => setDPrice(e.target.value)} />
          </div>
          <div className="field">
            <label>{lang === 'ru' ? 'Станция печати' : 'Принтер цехи'}</label>
            <select className="select" value={dStation} onChange={(e) => setDStation(e.target.value as PrintStationId)}>
              {(Object.keys(STATION_NAMES) as PrintStationId[]).map((st) => (
                <option key={st} value={st}>{tx(STATION_NAMES[st], lang)}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: 6, background: 'var(--bg-surface-soft)', border: '1px solid var(--border)' }}>
          <span style={{ fontWeight: 600 }}>{lang === 'ru' ? 'Показывать в онлайн-меню' : 'Онлайн-менюда көрсөтүү'}</span>
          <button type="button" className={`switch-btn ${dOnlineVis ? 'on' : ''}`} onClick={() => setDOnlineVis((p) => !p)}>
            <span className="switch-thumb" />
          </button>
        </div>
        {canSeeFlags && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '8px 10px', borderRadius: 6, background: 'var(--bg-surface-soft)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600 }}>{lang === 'ru' ? 'Отмеченное блюдо (Шеф / Админ)' : 'Белгиленген тамак'}</span>
              <button type="button" className={`switch-btn ${dFlagged ? 'on' : ''}`} onClick={() => setDFlagged((p) => !p)}>
                <span className="switch-thumb" />
              </button>
            </div>
            {dFlagged && (
              <input
                className="input"
                value={dFlagNote}
                onChange={(e) => setDFlagNote(e.target.value)}
                placeholder={lang === 'ru' ? 'Причина отметки (контроль качества / себестоимость)' : 'Белгилөө себеби'}
              />
            )}
          </div>
        )}
      </form>
    </Modal>
  );

  // Online Menu Tab (Full Editor + Guest QR Preview)
  if (activeTab === 'online_menu') {
    const effectiveMode = canEditMenu ? onlineMode : 'guest';
    const baseOnlineDishes = dishes.filter((d) => {
      if (effectiveMode === 'guest' && (d.onlineVisible === false || !d.active)) return false;
      return (
        !q ||
        tx(d.name, lang).toLowerCase().includes(q) ||
        (d.description ? tx(d.description, lang).toLowerCase().includes(q) : false)
      );
    });
    const onlineDishes = baseOnlineDishes.filter(
      (d) => catFilter === 'all' || d.categoryId === catFilter
    );

    return (
      <div>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Globe size={16} />
              {lang === 'ru' ? 'Онлайн-меню (QR-меню и витрина с редактированием)' : 'Онлайн-меню (QR-меню)'}
            </strong>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
              {lang === 'ru'
                ? 'Синхронизировано со справочником и стоп-листом POS в реальном времени'
                : 'POS жана стоп-лист менен түз байланышкан'}
            </div>
          </div>

          <div className="mobile-action-grid">
            {canEditMenu && (
              <div className="seg-control">
                <button
                  type="button"
                  className={`seg-btn ${onlineMode === 'editor' ? 'active' : ''}`}
                  onClick={() => setOnlineMode('editor')}
                >
                  <Pencil size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                  {lang === 'ru' ? 'Редактор' : 'Түзөтүү'}
                </button>
                <button
                  type="button"
                  className={`seg-btn ${onlineMode === 'guest' ? 'active' : ''}`}
                  onClick={() => setOnlineMode('guest')}
                >
                  <Eye size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                  {lang === 'ru' ? 'Вид гостя' : 'Конок түрү'}
                </button>
              </div>
            )}

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                const summary = dishes
                  .filter((d) => d.onlineVisible !== false && !d.stopListed && d.active)
                  .slice(0, 6)
                  .map((d) => `• ${tx(d.name, 'ru')} — ${formatSom(d.price)}`)
                  .join('\n');
                const url = dispatchWhatsApp('Онлайн-меню', `Актуальное онлайн-меню ресторана:\n${summary}`);
                window.open(url, '_blank', 'noopener,noreferrer');
                notify(lang === 'ru' ? 'Ссылка/подборка меню отправлена в WhatsApp' : 'Меню WhatsAppка жөнөтүлдү');
              }}
            >
              <MessageCircle size={13} /> WhatsApp
            </button>

            {canEditMenu && (
              <button type="button" className="btn btn-primary btn-sm" onClick={openCreateDish}>
                <Plus size={14} /> {lang === 'ru' ? 'Добавить блюдо' : 'Тамак кошуу'}
              </button>
            )}
          </div>
        </div>

        <div className={isMobile ? 'hscroll-strip' : ''} style={{ marginBottom: 12, ...(isMobile ? {} : { display: 'flex', gap: 6, flexWrap: 'wrap' }) }}>
          <button
            type="button"
            className={`subnav-pill ${catFilter === 'all' ? 'active' : ''}`}
            style={{ border: '1px solid var(--border)' }}
            onClick={() => setCatFilter('all')}
          >
            {tx(UI.common.all, lang)} ({baseOnlineDishes.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`subnav-pill ${catFilter === c.id ? 'active' : ''}`}
              style={{ border: '1px solid var(--border)' }}
              onClick={() => setCatFilter(c.id)}
            >
              {tx(c.name, lang)}
            </button>
          ))}
        </div>

        <div className="online-menu-grid">
          {onlineDishes.map((d) => {
            const isHidden = d.onlineVisible === false || !d.active;
            return (
              <div key={d.id} className="card card-pad online-dish-card" style={{ opacity: d.stopListed || isHidden ? 0.65 : 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span className="pill">{tx(STATION_NAMES[d.stationId], lang)}</span>
                    {d.weight && <span className="pill">{d.weight}</span>}
                    {d.stopListed && <span className="pill pill-dark">{lang === 'ru' ? 'Нет в наличии (Стоп)' : 'Түгөндү'}</span>}
                    {isHidden && <span className="pill">{lang === 'ru' ? 'Скрыто онлайн' : 'Жашыруун'}</span>}
                  </div>
                  <strong style={{ fontSize: 15, whiteSpace: 'nowrap' }}>{formatSom(d.price)}</strong>
                </div>

                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{tx(d.name, lang)}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 4, lineHeight: 1.4 }}>
                    {d.description ? tx(d.description, lang) : tx(d.classification, lang)}
                  </div>
                </div>

                {effectiveMode === 'editor' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${d.onlineVisible !== false ? 'btn-primary' : ''}`}
                      onClick={() => {
                        toggleDishOnlineVisible(d.id);
                        notify(
                          d.onlineVisible !== false
                            ? lang === 'ru'
                              ? 'Скрыто из онлайн-меню'
                              : 'Онлайн-менюдан жашырылды'
                            : lang === 'ru'
                            ? 'Опубликовано в онлайн-меню'
                            : 'Онлайн-менюга жарыяланды'
                        );
                      }}
                    >
                      {d.onlineVisible !== false ? (lang === 'ru' ? 'Онлайн: ВКЛ' : 'Онлайн: КҮЙҮК') : (lang === 'ru' ? 'Скрыто' : 'Жашыруун')}
                    </button>
                    <button
                      type="button"
                      disabled={!canEditStop}
                      className={`btn btn-sm ${d.stopListed ? 'btn-primary' : ''}`}
                      onClick={() => canEditStop && toggleDishStopList(d.id)}
                    >
                      {d.stopListed ? 'Стоп-лист' : (lang === 'ru' ? 'В наличии' : 'Бар')}
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => openEditDish(d)}>
                      <Pencil size={12} /> {lang === 'ru' ? 'Изм.' : 'Өзг.'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {renderDishModal()}
      </div>
    );
  }

  if (activeTab === 'dishes') {
    const filtered = dishes.filter((d) => {
      const catOk = catFilter === 'all' || d.categoryId === catFilter;
      const flagOk = !canSeeFlags || !onlyFlagged || Boolean(d.flagged);
      const qOk =
        !q ||
        tx(d.name, lang).toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.altCode.toLowerCase().includes(q);
      return catOk && flagOk && qOk;
    });
    const flaggedCount = dishes.filter((d) => d.flagged).length;

    return (
      <div>
        <div className="toolbar-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'Иерархический справочник меню (RK7)' : 'Меню маалымдамасы (RK7)'} ({filtered.length})
            </strong>
            {canSeeFlags && (
              <button
                type="button"
                className={`btn btn-sm ${onlyFlagged ? 'btn-primary' : ''}`}
                onClick={() => setOnlyFlagged((p) => !p)}
              >
                <Flag size={12} />
                {lang === 'ru' ? `Отмеченные (${flaggedCount})` : `Белгиленген (${flaggedCount})`}
              </button>
            )}
          </div>
          {canEditMenu && (
            <button type="button" className="btn btn-primary" onClick={openCreateDish}>
              <Plus size={15} />
              {lang === 'ru' ? 'Добавить блюдо' : 'Тамак кошуу'}
            </button>
          )}
        </div>

        {isMobile ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="hscroll-strip">
              <button
                type="button"
                className={`subnav-pill ${catFilter === 'all' ? 'active' : ''}`}
                style={{ border: '1px solid var(--border)' }}
                onClick={() => setCatFilter('all')}
              >
                {tx(UI.common.all, lang)} ({dishes.length})
              </button>
              {categories.map((c) => {
                const cnt = dishes.filter((d) => d.categoryId === c.id).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`subnav-pill ${catFilter === c.id ? 'active' : ''}`}
                    style={{ border: '1px solid var(--border)' }}
                    onClick={() => setCatFilter(c.id)}
                  >
                    {tx(c.name, lang)} ({cnt})
                  </button>
                );
              })}
            </div>

            <div className="mobile-record-list">
              {filtered.map((d) => (
                <div key={d.id} className="mobile-record-card">
                  <div className="mobile-record-head">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, flexWrap: 'wrap' }}>
                        <span className="pill">{d.code}</span>
                        <span className="pill">{tx(STATION_NAMES[d.stationId], lang)}</span>
                        {canSeeFlags && d.flagged && (
                          <span className="flag-badge">
                            <Flag size={10} /> {lang === 'ru' ? 'Отмечено' : 'Белгиленген'}
                          </span>
                        )}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{tx(d.name, lang)}</div>
                      <div style={{ fontFamily: 'monospace', fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                        {tx(d.printName, lang)} · {d.altCode}
                      </div>
                      {canSeeFlags && d.flagged && d.flagNote && (
                        <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', marginTop: 3 }}>{tx(d.flagNote, lang)}</div>
                      )}
                    </div>
                    {canEditMenu && (
                      <button type="button" className={`switch-btn ${d.active ? 'on' : ''}`} onClick={() => toggleDishActive(d.id)}>
                        <span className="switch-thumb" />
                      </button>
                    )}
                  </div>
                  <div className="mobile-record-foot">
                    <strong style={{ fontSize: 15 }}>{formatSom(d.price)}</strong>
                    {canEditMenu && (
                      <div style={{ display: 'flex', gap: 6 }}>
                        {canSeeFlags && (
                          <button
                            type="button"
                            className={`btn btn-sm btn-icon ${d.flagged ? 'btn-primary' : ''}`}
                            onClick={() => toggleDishFlagged(d.id)}
                          >
                            <Flag size={12} />
                          </button>
                        )}
                        <button type="button" className="btn btn-sm" onClick={() => openEditDish(d)}>
                          <Pencil size={12} /> {lang === 'ru' ? 'Изменить' : 'Өзгөртүү'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="split-2">
            <div className="card" style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
              <button
                type="button"
                className={`rail-item ${catFilter === 'all' ? 'active' : ''}`}
                onClick={() => setCatFilter('all')}
              >
                <span>{tx(UI.common.all, lang)}</span>
                <span className="pill">{dishes.length}</span>
              </button>
              {categories.map((c) => {
                const cnt = dishes.filter((d) => d.categoryId === c.id).length;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`rail-item ${catFilter === c.id ? 'active' : ''}`}
                    onClick={() => setCatFilter(c.id)}
                  >
                    <span>{tx(c.name, lang)}</span>
                    <span className="pill">{cnt}</span>
                  </button>
                );
              })}
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{lang === 'ru' ? 'Код' : 'Код'}</th>
                    <th>{lang === 'ru' ? 'Наименование' : 'Аталышы'}</th>
                    <th>{lang === 'ru' ? 'Станция печати' : 'Принтер цехи'}</th>
                    <th>{lang === 'ru' ? 'Цена' : 'Баасы'}</th>
                    <th>{tx(UI.common.active, lang)}</th>
                    {canEditMenu && <th>{tx(UI.common.actions, lang)}</th>}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((d) => (
                    <tr key={d.id}>
                      <td><span className="pill">{d.code}</span></td>
                      <td>
                        <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span>{tx(d.name, lang)}</span>
                          {canSeeFlags && d.flagged && (
                            <span className="flag-badge">
                              <Flag size={10} /> {lang === 'ru' ? 'Отмечено' : 'Белги'}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                          {d.altCode} · {d.onlineVisible !== false ? 'Онлайн: Да' : 'Скрыто'}
                        </div>
                        {canSeeFlags && d.flagged && d.flagNote && (
                          <div style={{ fontSize: 11, color: 'var(--ink-secondary)' }}>{tx(d.flagNote, lang)}</div>
                        )}
                      </td>
                      <td><span className="pill">{tx(STATION_NAMES[d.stationId], lang)}</span></td>
                      <td><strong>{formatSom(d.price)}</strong></td>
                      <td>
                        <button
                          type="button"
                          className={`switch-btn ${d.active ? 'on' : ''}`}
                          disabled={!canEditMenu}
                          onClick={() => toggleDishActive(d.id)}
                        >
                          <span className="switch-thumb" />
                        </button>
                      </td>
                      {canEditMenu && (
                        <td>
                          <div style={{ display: 'flex', gap: 4 }}>
                            {canSeeFlags && (
                              <button
                                type="button"
                                className={`btn btn-sm btn-icon ${d.flagged ? 'btn-primary' : ''}`}
                                onClick={() => toggleDishFlagged(d.id)}
                                title={lang === 'ru' ? 'Отметить блюдо' : 'Белгилөө'}
                              >
                                <Flag size={12} />
                              </button>
                            )}
                            <button type="button" className="btn btn-sm" onClick={() => openEditDish(d)}>
                              <Pencil size={12} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {renderDishModal()}
      </div>
    );
  }

  if (activeTab === 'modifiers') {
    const filteredModGroups = modifierGroups.filter(
      (g) =>
        !q ||
        tx(g.name, lang).toLowerCase().includes(q) ||
        g.options.some((o) => tx(o.name, lang).toLowerCase().includes(q))
    );

    const handleAddMod = (e: React.FormEvent) => {
      e.preventDefault();
      if (!canEditMenu || !mName.trim()) return;
      const delta = Number(mPrice);
      if (!Number.isFinite(delta) || delta < 0) {
        notify(lang === 'ru' ? 'Надбавка не может быть отрицательной' : 'Кошумча терс болбошу керек');
        return;
      }
      addModifierOption(mGroupId, mName.trim(), Math.round(delta));
      setMName('');
      setModModal(false);
      notify(lang === 'ru' ? 'Модификатор добавлен в схему' : 'Модификатор схемага кошулду');
    };

    return (
      <div>
        <div className="toolbar-row">
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Группы и схемы модификаторов' : 'Модификатор топтору жана схемалары'}
          </strong>
          {canEditMenu && (
            <button type="button" className="btn btn-primary" onClick={() => setModModal(true)}>
              <Plus size={15} />
              {lang === 'ru' ? 'Добавить модификатор' : 'Модификатор кошуу'}
            </button>
          )}
        </div>

        <div className="cards-grid">
          {filteredModGroups.map((g) => (
            <div key={g.id} className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className={`pill ${g.required ? 'pill-dark' : 'pill-mid'}`}>
                  {g.required ? (lang === 'ru' ? 'Обязательная схема' : 'Милдеттүү') : (lang === 'ru' ? 'Необязательная' : 'Кошумча')}
                </span>
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                  max: {g.maxSelect}
                </span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>{tx(g.name, lang)}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {g.options.map((o) => (
                  <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 9px', background: 'var(--bg-surface-soft)', borderRadius: 6, border: '1px solid var(--border)' }}>
                    <span>{tx(o.name, lang)}</span>
                    <strong>{o.priceDelta > 0 ? `+${formatSom(o.priceDelta)}` : '0 сом'}</strong>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <Modal
          open={modModal}
          onClose={() => setModModal(false)}
          title={lang === 'ru' ? 'Добавить модификатор в группу' : 'Топко модификатор кошуу'}
          footer={
            <>
              <button type="button" className="btn" onClick={() => setModModal(false)}>{tx(UI.common.cancel, lang)}</button>
              <button type="submit" form="mod-opt-form" className="btn btn-primary">{tx(UI.common.save, lang)}</button>
            </>
          }
        >
          <form id="mod-opt-form" className="form-grid" onSubmit={handleAddMod}>
            <div className="field">
              <label>{lang === 'ru' ? 'Группа модификаторов' : 'Модификатор тобу'}</label>
              <select className="select" value={mGroupId} onChange={(e) => setMGroupId(e.target.value)}>
                {modifierGroups.map((g) => (
                  <option key={g.id} value={g.id}>{tx(g.name, lang)}</option>
                ))}
              </select>
            </div>
            <div className="form-row-2">
              <div className="field">
                <label>{lang === 'ru' ? 'Название опции' : 'Опция аталышы'}</label>
                <input className="input" required value={mName} onChange={(e) => setMName(e.target.value)} />
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Надбавка к цене (сом)' : 'Баа кошумчасы (сом)'}</label>
                <input className="input" type="number" min={0} value={mPrice} onChange={(e) => setMPrice(e.target.value)} />
              </div>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  if (activeTab === 'combos') {
    const filteredCombos = combos.filter(
      (c) =>
        !q ||
        tx(c.name, lang).toLowerCase().includes(q) ||
        tx(c.description, lang).toLowerCase().includes(q)
    );

    const toggleComboDish = (dishId: string) => {
      setCbDishIds((prev) =>
        prev.includes(dishId) ? prev.filter((id) => id !== dishId) : [...prev, dishId]
      );
    };

    const handleAddCombo = (e: React.FormEvent) => {
      e.preventDefault();
      if (!canEditMenu || !cbName.trim()) return;
      const priceVal = Number(cbPrice);
      if (!Number.isFinite(priceVal) || priceVal < 0) {
        notify(lang === 'ru' ? 'Цена набора не может быть отрицательной' : 'Баасы терс болбошу керек');
        return;
      }
      if (cbDishIds.length === 0) {
        notify(lang === 'ru' ? 'Выберите хотя бы одно блюдо для набора' : 'Жок дегенде бир тамак тандаңыз');
        return;
      }
      const pickedNames = cbDishIds
        .map((id) => dishes.find((d) => d.id === id))
        .filter((d): d is MenuDish => Boolean(d))
        .map((d) => tx(d.name, 'ru'))
        .join(', ');
      addComboSet(
        cbName.trim(),
        cbDishIds,
        Math.round(priceVal),
        cbDesc.trim() || pickedNames || 'Специальный набор'
      );
      setCbName('');
      setCbDesc('');
      setCbDishIds(dishes.slice(0, 2).map((d) => d.id));
      setCmbModal(false);
      notify(lang === 'ru' ? 'Комбо-набор создан' : 'Комбо топтом түзүлдү');
    };

    return (
      <div>
        <div className="toolbar-row">
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Комбо-наборы (комплексные предложения)' : 'Комбо топтомдор'}
          </strong>
          {canEditMenu && (
            <button type="button" className="btn btn-primary" onClick={() => setCmbModal(true)}>
              <Plus size={15} />
              {lang === 'ru' ? 'Новый комбо-набор' : 'Жаңы комбо'}
            </button>
          )}
        </div>

        <div className="cards-grid">
          {filteredCombos.map((c) => (
            <div key={c.id} className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="pill pill-dark">{formatSom(c.price)}</span>
                <span className="pill">{c.dishIds.length} {lang === 'ru' ? 'блюда' : 'тамак'}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{tx(c.name, lang)}</div>
              <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>{tx(c.description, lang)}</div>
            </div>
          ))}
        </div>

        <Modal
          open={cmbModal}
          onClose={() => setCmbModal(false)}
          title={lang === 'ru' ? 'Новый комбо-набор' : 'Жаңы комбо топтом'}
          footer={
            <>
              <button type="button" className="btn" onClick={() => setCmbModal(false)}>{tx(UI.common.cancel, lang)}</button>
              <button type="submit" form="cmb-form" className="btn btn-primary">{tx(UI.common.create, lang)}</button>
            </>
          }
        >
          <form id="cmb-form" className="form-grid" onSubmit={handleAddCombo}>
            <div className="field">
              <label>{lang === 'ru' ? 'Название комбо' : 'Комбо аталышы'}</label>
              <input className="input" required value={cbName} onChange={(e) => setCbName(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Цена набора (сом)' : 'Топтом баасы (сом)'}</label>
              <input className="input" type="number" min={0} required value={cbPrice} onChange={(e) => setCbPrice(e.target.value)} />
            </div>
            <div className="field">
              <label>
                {lang === 'ru'
                  ? `Блюда в составе (${cbDishIds.length})`
                  : `Курамындагы тамактар (${cbDishIds.length})`}
              </label>
              <div
                style={{
                  maxHeight: 160,
                  overflowY: 'auto',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                {dishes.map((d) => {
                  const checked = cbDishIds.includes(d.id);
                  return (
                    <label
                      key={d.id}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, cursor: 'pointer', fontSize: 12.5 }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleComboDish(d.id)}
                        />
                        {tx(d.name, lang)}
                      </span>
                      <span style={{ color: 'var(--ink-secondary)' }}>{formatSom(d.price)}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Описание состава (опц.)' : 'Курамынын сүрөттөмөсү'}</label>
              <input className="input" value={cbDesc} onChange={(e) => setCbDesc(e.target.value)} />
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // Price Schedules
  const filteredSchedules = priceSchedules.filter(
    (ps) =>
      !q ||
      tx(ps.name, lang).toLowerCase().includes(q) ||
      tx(ps.type, lang).toLowerCase().includes(q)
  );
  if (isMobile) {
    return (
      <div className="mobile-record-list">
        {filteredSchedules.map((ps) => (
          <div key={ps.id} className="mobile-record-card">
            <div className="mobile-record-head">
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{tx(ps.name, lang)}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>{tx(ps.type, lang)}</div>
              </div>
              <button type="button" className={`switch-btn ${ps.active ? 'on' : ''}`} disabled={!canEditMenu} onClick={() => togglePriceSchedule(ps.id)}>
                <span className="switch-thumb" />
              </button>
            </div>
            <div className="mobile-record-foot">
              <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{ps.timeWindow}</span>
              <span className="pill pill-mid">{ps.adjustmentLabel}</span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>{lang === 'ru' ? 'Ценовая схема' : 'Баа схемасы'}</th>
            <th>{lang === 'ru' ? 'Условие применения' : 'Колдонуу шарты'}</th>
            <th>{lang === 'ru' ? 'Время действия' : 'Иштөө убактысы'}</th>
            <th>{lang === 'ru' ? 'Коррекция цены' : 'Баа өзгөртүү'}</th>
            <th>{tx(UI.common.status, lang)}</th>
          </tr>
        </thead>
        <tbody>
          {filteredSchedules.map((ps) => (
            <tr key={ps.id}>
              <td style={{ fontWeight: 600 }}>{tx(ps.name, lang)}</td>
              <td style={{ color: 'var(--ink-secondary)' }}>{tx(ps.type, lang)}</td>
              <td>{ps.timeWindow}</td>
              <td><span className="pill pill-mid">{ps.adjustmentLabel}</span></td>
              <td>
                <button type="button" className={`switch-btn ${ps.active ? 'on' : ''}`} disabled={!canEditMenu} onClick={() => togglePriceSchedule(ps.id)}>
                  <span className="switch-thumb" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
