import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check, Clock, Eye, Flag, Plus, ShieldCheck, X, ZoomIn } from 'lucide-react';
import { UI, formatSom, tx } from '../../i18n/translations';
import { useAppData } from '../../store/AppDataContext';
import { ModerationItemType } from '../../types';
import { getAccess } from '../../utils/crmUtils';
import { Modal } from '../Layout/Modal';

export const ModerationModule: React.FC = () => {
  const {
    lang,
    activeTab,
    searchQuery,
    currentStaff,
    moderationQueue,
    categories,
    stopWords,
    rejectionTemplates,
    limits,
    featureFlags,
    approveModerationItem,
    rejectModerationItem,
    changeModerationCategory,
    bulkModerateListings,
    fileComplaintOnListing,
    addCategory,
    addStopWord,
    removeStopWord,
    addRejectionTemplate,
    updateLimits,
    toggleFeatureFlag,
  } = useAppData();

  const isReadOnly = getAccess(currentStaff.role, 'moderation') !== 'full';

  const [typeFilter, setTypeFilter] = useState<'all' | ModerationItemType>('all');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string>(moderationQueue[0]?.id ?? '');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [photoZoomed, setPhotoZoomed] = useState(false);

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectTplId, setRejectTplId] = useState<string>(rejectionTemplates[0]?.id ?? '');
  const [rejectNote, setRejectNote] = useState('');
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkMoveCat, setBulkMoveCat] = useState(categories[0]?.id ?? '');

  // Directories state (FR-CRM-24)
  const [newCatRu, setNewCatRu] = useState('');
  const [newCatKy, setNewCatKy] = useState('');
  const [newCatAttrs, setNewCatAttrs] = useState('Материал, Ширина, Цвет');
  const [newStopWord, setNewStopWord] = useState('');
  const [tplCode, setTplCode] = useState('');
  const [tplTitleRu, setTplTitleRu] = useState('');
  const [tplBodyRu, setTplBodyRu] = useState('');
  const [tplBodyKy, setTplBodyKy] = useState('');

  const q = searchQuery.trim().toLowerCase();

  const sortedQueue = [...moderationQueue]
    .filter((item) => {
      if (typeFilter !== 'all' && item.itemType !== typeFilter) return false;
      if (catFilter !== 'all' && item.categoryId !== catFilter) return false;
      if (q) {
        const hay = `${tx(item.title, lang)} ${item.sellerName} ${item.id} ${item.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => a.slaMinutesLeft - b.slaMinutesLeft);

  const activeItem = sortedQueue.find((m) => m.id === selectedId) ?? sortedQueue[0] ?? null;

  useEffect(() => {
    if (activeItem && activeItem.id !== selectedId) {
      setSelectedId(activeItem.id);
    }
  }, [activeItem, selectedId]);

  // Hotkeys (FR-CRM-22): A = Approve, R = Reject modal, J/K = Next/Prev
  useEffect(() => {
    if (activeTab !== 'queue' || isReadOnly) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || rejectModalOpen) return;
      if (!activeItem || sortedQueue.length === 0) return;

      const idx = sortedQueue.findIndex((x) => x.id === activeItem.id);
      if (e.key === 'j' || e.key === 'J') {
        const next = sortedQueue[Math.min(sortedQueue.length - 1, idx + 1)];
        if (next) setSelectedId(next.id);
      } else if (e.key === 'k' || e.key === 'K') {
        const prev = sortedQueue[Math.max(0, idx - 1)];
        if (prev) setSelectedId(prev.id);
      } else if (e.key === 'a' || e.key === 'A') {
        approveModerationItem(activeItem.id);
      } else if (e.key === 'r' || e.key === 'R') {
        setBulkMode(false);
        setRejectModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, isReadOnly, rejectModalOpen, activeItem, sortedQueue, approveModerationItem]);

  if (activeTab === 'directories') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'Справочники и правила без разработчика (FR-CRM-24)' : 'Маалымдамалар жана эрежелер (FR-CRM-24)'}
            </strong>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {lang === 'ru'
                ? 'Все изменения применяются на сайте мгновенно без релиза и записываются в журнал.'
                : 'Бардык өзгөрүүлөр сайтта дароо иштейт.'}
            </div>
          </div>
          {isReadOnly && <span className="badge badge-mid">{tx(UI.common.viewOnly, lang)}</span>}
        </div>

        <div className="form-row-2" style={{ alignItems: 'start' }}>
          {/* Categories */}
          <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <strong style={{ fontSize: 14 }}>{lang === 'ru' ? 'Категории и атрибуты (Приложение А)' : 'Категориялар'}</strong>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {categories.map((cat) => (
                <div key={cat.id} style={{ padding: '7px 10px', border: '1px solid var(--border)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{tx(cat.name, lang)}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{cat.attributes.join(', ')}</div>
                  </div>
                  <span className="badge">{cat.listingsCount}</span>
                </div>
              ))}
            </div>
            {!isReadOnly && (
              <form
                className="form-grid"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCatRu.trim()) return;
                  addCategory(
                    newCatRu.trim(),
                    newCatKy.trim() || newCatRu.trim(),
                    newCatAttrs.split(',').map((s) => s.trim()).filter(Boolean)
                  );
                  setNewCatRu('');
                  setNewCatKy('');
                }}
              >
                <div className="form-row-2">
                  <input className="input" placeholder="Название RU" value={newCatRu} onChange={(e) => setNewCatRu(e.target.value)} />
                  <input className="input" placeholder="Аталышы KY" value={newCatKy} onChange={(e) => setNewCatKy(e.target.value)} />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="input" placeholder="Атрибуты через запятую" value={newCatAttrs} onChange={(e) => setNewCatAttrs(e.target.value)} />
                  <button type="submit" className="btn btn-primary">
                    <Plus size={14} /> {tx(UI.common.add, lang)}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Stop-words & Feature flags */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <strong style={{ fontSize: 14 }}>{lang === 'ru' ? 'Стоп-слова автопроверки' : 'Автотекшерүү стоп-сөздөрү'}</strong>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {stopWords.map((w) => (
                  <span key={w} className="badge badge-mid" style={{ gap: 6 }}>
                    {w}
                    {!isReadOnly && (
                      <button type="button" style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 }} onClick={() => removeStopWord(w)}>
                        <X size={11} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              {!isReadOnly && (
                <form
                  style={{ display: 'flex', gap: 8 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    addStopWord(newStopWord);
                    setNewStopWord('');
                  }}
                >
                  <input className="input" value={newStopWord} onChange={(e) => setNewStopWord(e.target.value)} placeholder="Добавить стоп-слово..." />
                  <button type="submit" className="btn btn-primary">{tx(UI.common.add, lang)}</button>
                </form>
              )}
            </div>

            <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <strong style={{ fontSize: 14 }}>{lang === 'ru' ? 'Пороги автопроверок и лимиты' : 'Порогдор жана лимиттер'}</strong>
              <div className="form-row-2">
                <div className="field">
                  <label>{lang === 'ru' ? 'Порог возврата для Админа (сом)' : 'Админ бекитүү порогу (сом)'}</label>
                  <input
                    type="number"
                    className="input"
                    disabled={isReadOnly}
                    value={limits.refundApprovalThreshold}
                    onChange={(e) => updateLimits({ refundApprovalThreshold: Math.max(0, Number(e.target.value) || 0) })}
                  />
                </div>
                <div className="field">
                  <label>{lang === 'ru' ? 'Жалоб для авто-скрытия (FR-AF-06)' : 'Авто-жашыруу даттануу саны'}</label>
                  <input
                    type="number"
                    className="input"
                    disabled={isReadOnly}
                    value={limits.autoHideComplaintsCount}
                    onChange={(e) => updateLimits({ autoHideComplaintsCount: Math.max(1, Number(e.target.value) || 3) })}
                  />
                </div>
              </div>
              <div className="field">
                <label>{lang === 'ru' ? 'Бесплатных объявлений на физ. лицо' : 'Акысыз жарыя чеги'}</label>
                <input
                  type="number"
                  className="input"
                  disabled={isReadOnly}
                  value={limits.maxFreeListingsPerUser}
                  onChange={(e) => updateLimits({ maxFreeListingsPerUser: Math.max(1, Number(e.target.value) || 5) })}
                />
              </div>
            </div>

            <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <strong style={{ fontSize: 14 }}>{lang === 'ru' ? 'Флаги функций сайта' : 'Сайт функцияларынын флагдары'}</strong>
              {featureFlags.map((flag) => (
                <div key={flag.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '6px 8px', border: '1px solid var(--border)', borderRadius: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 12.5 }}>
                      <span className={`stage-pill ${flag.stageTag === 'M1' ? 'm1' : flag.stageTag === 'M2' ? 'm2' : 'e2'}`} style={{ marginRight: 6 }}>
                        {flag.stageTag}
                      </span>
                      {tx(flag.label, lang)}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{tx(flag.description, lang)}</div>
                  </div>
                  <button type="button" disabled={isReadOnly} className={`switch-btn ${flag.enabled ? 'on' : ''}`} onClick={() => toggleFeatureFlag(flag.id)}>
                    <span className="switch-thumb" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Rejection Templates */}
        <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <strong style={{ fontSize: 14 }}>{lang === 'ru' ? 'Шаблоны причин отказа (RU / KY)' : 'Четке кагуу калыптары'}</strong>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
            {rejectionTemplates.map((t) => (
              <div key={t.id} style={{ padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
                <span className="badge">{t.code}</span>
                <div style={{ fontWeight: 600, marginTop: 4 }}>{tx(t.title, lang)}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{tx(t.body, lang)}</div>
              </div>
            ))}
          </div>
          {!isReadOnly && (
            <form
              className="form-grid"
              onSubmit={(e) => {
                e.preventDefault();
                if (!tplCode.trim() || !tplTitleRu.trim()) return;
                addRejectionTemplate(tplCode.trim(), tplTitleRu.trim(), tplTitleRu.trim(), tplBodyRu.trim(), tplBodyKy.trim() || tplBodyRu.trim());
                setTplCode('');
                setTplTitleRu('');
                setTplBodyRu('');
                setTplBodyKy('');
              }}
            >
              <div className="form-row-2">
                <input className="input" placeholder="Код (напр. BAD_PHOTO)" value={tplCode} onChange={(e) => setTplCode(e.target.value)} />
                <input className="input" placeholder="Заголовок причины RU" value={tplTitleRu} onChange={(e) => setTplTitleRu(e.target.value)} />
              </div>
              <div className="form-row-2">
                <input className="input" placeholder="Текст продавцу RU" value={tplBodyRu} onChange={(e) => setTplBodyRu(e.target.value)} />
                <input className="input" placeholder="Текст продавцу KY" value={tplBodyKy} onChange={(e) => setTplBodyKy(e.target.value)} />
              </div>
              <div>
                <button type="submit" className="btn btn-primary"><Plus size={14} /> {tx(UI.common.add, lang)}</button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Queue Tab (FR-CRM-20..23, FR-CRM-50/51, FR-CRM-83)
  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    const tpl = rejectionTemplates.find((t) => t.id === rejectTplId);
    const reasonText = tpl ? tx(tpl.title, lang) : 'Нарушение правил';
    if (bulkMode && checkedIds.length > 0) {
      bulkModerateListings(checkedIds, 'reject', reasonText);
      setCheckedIds([]);
    } else if (activeItem) {
      rejectModerationItem(activeItem.id, reasonText, rejectNote.trim());
    }
    setRejectNote('');
    setRejectModalOpen(false);
  };

  const typeLabel = (t: ModerationItemType) => {
    if (t === 'listing') return lang === 'ru' ? 'Объявление' : 'Жарыя';
    if (t === 'company_verify') return lang === 'ru' ? 'Верификация' : 'Текшерүү';
    if (t === 'complaint') return lang === 'ru' ? 'Жалоба' : 'Даттануу';
    return lang === 'ru' ? 'Вопрос Q&A' : 'Суроо Q&A';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="toolbar-row">
        <div className="hscroll-strip">
          {(['all', 'listing', 'company_verify', 'complaint', 'qa'] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={`subnav-pill ${typeFilter === t ? 'active' : ''}`}
              onClick={() => setTypeFilter(t)}
            >
              {t === 'all' ? `${tx(UI.common.all, lang)} (${moderationQueue.length})` : typeLabel(t)}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <select className="select" style={{ width: 'auto' }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">{tx(UI.common.all, lang)} ({lang === 'ru' ? 'категории' : 'категориялар'})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{tx(c.name, lang)}</option>
            ))}
          </select>
          {!isReadOnly && (
            <span className="badge" title="Горячие клавиши">
              Hotkeys: A / R / J / K
            </span>
          )}
          {isReadOnly && <span className="badge badge-mid">{tx(UI.common.viewOnly, lang)}</span>}
        </div>
      </div>

      {/* Bulk action bar up to 100 items (FR-CRM-23) */}
      {!isReadOnly && checkedIds.length > 0 && (
        <div className="card card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', borderColor: 'var(--accent)' }}>
          <strong>
            {lang === 'ru'
              ? `Выбрано: ${checkedIds.length} (до 100 · одна запись в журнале FR-CRM-23)`
              : `Тандалды: ${checkedIds.length}`}
          </strong>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                bulkModerateListings(checkedIds, 'approve');
                setCheckedIds([]);
              }}
            >
              <Check size={13} /> {tx(UI.common.approve, lang)}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setBulkMode(true);
                setRejectModalOpen(true);
              }}
            >
              <X size={13} /> {tx(UI.common.reject, lang)}
            </button>
            <select className="select" style={{ width: 'auto', height: 28 }} value={bulkMoveCat} onChange={(e) => setBulkMoveCat(e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{tx(c.name, lang)}</option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                bulkModerateListings(checkedIds, 'move', bulkMoveCat);
                setCheckedIds([]);
              }}
            >
              {lang === 'ru' ? 'Перенести' : 'Которуу'}
            </button>
          </div>
        </div>
      )}

      {sortedQueue.length === 0 ? (
        <div className="card card-pad" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          {tx(UI.common.nothingFound, lang)}
        </div>
      ) : (
        <div className="inspect-split">
          {/* Left Queue List sorted by SLA */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sortedQueue.map((item) => {
              const isSelected = activeItem?.id === item.id;
              const urgent = item.slaMinutesLeft <= 20;
              return (
                <div
                  key={item.id}
                  className="card card-pad"
                  style={{
                    cursor: 'pointer',
                    borderColor: isSelected ? 'var(--accent)' : undefined,
                    background: isSelected ? 'var(--bg-surface-alt)' : undefined,
                    padding: 12,
                  }}
                  onClick={() => {
                    setSelectedId(item.id);
                    setPhotoZoomed(false);
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {!isReadOnly && (
                        <input
                          type="checkbox"
                          checked={checkedIds.includes(item.id)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleCheck(item.id)}
                        />
                      )}
                      <span className={`stage-pill ${item.stageTag === 'M1' ? 'm1' : 'e2'}`}>{item.stageTag}</span>
                      <span className="badge">{typeLabel(item.itemType)}</span>
                    </div>
                    <span className={`badge ${urgent ? 'sla-urgent' : 'sla-ok'}`}>
                      <Clock size={11} /> SLA {item.slaMinutesLeft} мин
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{tx(item.title, lang)}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 4, display: 'flex', justifyContent: 'space-between' }}>
                    <span>{item.sellerName} · {item.city}</span>
                    {item.price !== undefined && <strong>{formatSom(item.price, lang)}</strong>}
                  </div>
                  {item.autoFlags.length > 0 && (
                    <div style={{ marginTop: 6, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {item.autoFlags.map((flag, i) => (
                        <span key={i} className="badge sla-urgent" style={{ fontSize: 10.5 }}>
                          <AlertTriangle size={10} /> {flag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Inspection Panel (FR-CRM-21 & FR-CRM-22) */}
          {activeItem && (
            <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', marginBottom: 4 }}>
                    <span className="badge badge-dark">{typeLabel(activeItem.itemType)}</span>
                    <span className="badge">{activeItem.id}</span>
                    {activeItem.listingStatus && (
                      <span className="badge badge-mid">{tx(UI.listingStatuses[activeItem.listingStatus], lang)}</span>
                    )}
                    <span className={`badge ${activeItem.slaMinutesLeft <= 20 ? 'sla-urgent' : 'sla-ok'}`}>
                      SLA: {activeItem.slaMinutesLeft} / {activeItem.slaLimitMinutes} мин
                    </span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: 16 }}>{tx(activeItem.title, lang)}</h3>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {activeItem.sellerName} · {activeItem.city} · {activeItem.createdAt}
                  </div>
                </div>
                {activeItem.price !== undefined && (
                  <div style={{ fontSize: 19, fontWeight: 700 }}>{formatSom(activeItem.price, lang)}</div>
                )}
              </div>

              {activeItem.autoFlags.length > 0 && (
                <div className="context-card" style={{ borderLeftColor: '#b42318' }}>
                  <strong style={{ fontSize: 12.5, color: '#b42318' }}>
                    {lang === 'ru' ? 'Сработавшие автопроверки (FR-AF):' : 'Автотекшерүү эскертүүлөрү:'}
                  </strong>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                    {activeItem.autoFlags.map((f, i) => (
                      <span key={i} className="badge sla-urgent">{f}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Photo Zoom */}
              {activeItem.photos.length > 0 && (
                <div
                  className={`photo-zoom-box ${photoZoomed ? 'zoomed' : ''}`}
                  onClick={() => setPhotoZoomed((v) => !v)}
                  title={lang === 'ru' ? 'Нажмите для увеличения фото' : 'Чоңойтуу үчүн басыңыз'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-mid">
                      <ZoomIn size={12} /> {photoZoomed ? 'Увеличено 2× (клик чтобы свернуть)' : `Фото (${activeItem.photos.length}) — клик для увеличения`}
                    </span>
                    <Eye size={15} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {activeItem.photos.map((ph, idx) => (
                      <div key={idx} style={{ fontSize: photoZoomed ? 14 : 12.5, fontWeight: 500 }}>• {ph}</div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <strong style={{ fontSize: 12.5 }}>{lang === 'ru' ? 'Описание / суть:' : 'Сүрөттөмө:'}</strong>
                <p style={{ margin: '4px 0 0', fontSize: 13 }}>{tx(activeItem.description, lang)}</p>
              </div>

              {activeItem.qaQuestion && (
                <div className="context-card">
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                    {activeItem.qaListingTitle ? tx(activeItem.qaListingTitle, lang) : ''}
                  </div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>{tx(activeItem.qaQuestion, lang)}</div>
                </div>
              )}

              {activeItem.complaints && (
                <div className="context-card">
                  <strong>
                    {lang === 'ru'
                      ? `Счётчик жалоб: ${activeItem.complaints.count} / ${limits.autoHideComplaintsCount}`
                      : `Даттануулар: ${activeItem.complaints.count}`}
                  </strong>
                  <div style={{ fontSize: 12, marginTop: 4 }}>
                    {lang === 'ru' ? 'Причины:' : 'Себептер:'} {activeItem.complaints.reasons.join(', ')}
                  </div>
                  {activeItem.complaints.autoHideAt48h && (
                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                      {lang === 'ru'
                        ? `FR-CRM-51: Продавцу отправлен автозапрос «Товар актуален?» (${activeItem.complaints.soldPromptSentAt}); без ответа 48ч объявление скроется само.`
                        : '48 саат ичинде жооп болбосо автоматтык жашырылат.'}
                    </div>
                  )}
                </div>
              )}

              {/* Attributes */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {Object.entries(activeItem.attributes).map(([k, v]) => (
                  <span key={k} className="badge">{k}: <strong>{v}</strong></span>
                ))}
              </div>

              {/* Seller history */}
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', background: 'var(--bg-surface-alt)', padding: 10, borderRadius: 8 }}>
                <strong>{lang === 'ru' ? 'История решений по продавцу:' : 'Сатуучунун тарыхы:'}</strong>
                {activeItem.sellerHistory.map((h, i) => (
                  <div key={i}>• {h}</div>
                ))}
              </div>

              {/* Actions */}
              {!isReadOnly && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <button type="button" className="btn btn-primary" onClick={() => approveModerationItem(activeItem.id)}>
                      <Check size={14} /> {tx(UI.common.approve, lang)} (A)
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setBulkMode(false);
                        setRejectModalOpen(true);
                      }}
                    >
                      <X size={14} /> {tx(UI.common.reject, lang)} (R)
                    </button>
                    <select
                      className="select"
                      style={{ width: 'auto' }}
                      value={activeItem.categoryId}
                      onChange={(e) => changeModerationCategory(activeItem.id, e.target.value)}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{lang === 'ru' ? `Категория: ${c.name.ru}` : c.name.ky}</option>
                      ))}
                    </select>
                  </div>

                  {activeItem.itemType !== 'company_verify' && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => fileComplaintOnListing(activeItem.id, 'Продано')}
                      >
                        <Flag size={12} /> {lang === 'ru' ? '+ Жалоба «Продано» (FR-CRM-51)' : '+ «Сатылды» даттануу'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => fileComplaintOnListing(activeItem.id, 'Фейк / неверная цена')}
                      >
                        <ShieldCheck size={12} /> {lang === 'ru' ? '+ Жалоба (тест порога 3/3)' : '+ Даттануу (тест)'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Reject Modal */}
      <Modal
        open={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title={bulkMode ? `Отклонить ${checkedIds.length} объявлений` : 'Отклонить с причиной (FR-CRM-22)'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setRejectModalOpen(false)}>{tx(UI.common.cancel, lang)}</button>
            <button type="submit" form="mod-reject-form" className="btn btn-primary">{tx(UI.common.reject, lang)}</button>
          </>
        }
      >
        <form id="mod-reject-form" className="form-grid" onSubmit={handleConfirmReject}>
          <div className="field">
            <label>{lang === 'ru' ? 'Шаблон причины (уйдёт продавцу на RU/KY)' : 'Себеп калыбы'}</label>
            <select className="select" value={rejectTplId} onChange={(e) => setRejectTplId(e.target.value)}>
              {rejectionTemplates.map((t) => (
                <option key={t.id} value={t.id}>{tx(t.title, lang)}</option>
              ))}
            </select>
          </div>
          {rejectionTemplates.find((t) => t.id === rejectTplId) && (
            <div className="context-card" style={{ fontSize: 12 }}>
              {tx(rejectionTemplates.find((t) => t.id === rejectTplId)!.body, lang)}
            </div>
          )}
          <div className="field">
            <label>{lang === 'ru' ? 'Подсказка продавцу, что исправить (опц.)' : 'Кошумча түшүндүрмө'}</label>
            <textarea className="textarea" value={rejectNote} onChange={(e) => setRejectNote(e.target.value)} placeholder="Укажите реальную цену в сомах..." />
          </div>
        </form>
      </Modal>
    </div>
  );
};
