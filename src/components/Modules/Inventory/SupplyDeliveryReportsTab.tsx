import React, { useState } from 'react';
import { CheckCircle2, PackageCheck, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { DeliveryItemCondition, WarehouseZoneId } from '../../../types';
import { Modal } from '../../Layout/Modal';
import { FilterPillBar } from '../shared/FilterPillBar';

interface DraftLine {
  key: string;
  ingredientId: string;
  name: string;
  qty: string;
  unit: string;
  condition: DeliveryItemCondition;
}

const ALL_WAREHOUSES: WarehouseZoneId[] = ['kitchen', 'bar', 'bakery', 'cold'];
const UNIT_OPTIONS = ['кг', 'л', 'шт.', 'уп.', 'кор.'];

export const SupplyDeliveryReportsTab: React.FC<{ q: string }> = ({ q }) => {
  const {
    lang,
    supplyReports,
    suppliers,
    ingredients,
    currentStaff,
    addSupplyDeliveryReport,
    verifySupplyDeliveryReport,
    notify,
  } = useRestaurant();

  const isMobile = useIsMobile();
  const canReport = currentStaff.permissions.canReportSupplyDelivery;
  const canVerify = currentStaff.permissions.canManageInventory;

  const [statusFilter, setStatusFilter] = useState<'all' | 'reported' | 'verified' | 'issues'>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [supplierName, setSupplierName] = useState(suppliers[0]?.name ?? '');
  const [warehouseId, setWarehouseId] = useState<WarehouseZoneId>('kitchen');
  const [note, setNote] = useState('');
  const [lines, setLines] = useState<DraftLine[]>([
    {
      key: 'row-1',
      ingredientId: ingredients[0]?.id ?? '',
      name: ingredients[0] ? tx(ingredients[0].name, 'ru') : '',
      qty: '5',
      unit: ingredients[0] ? tx(ingredients[0].unit, 'ru') : 'кг',
      condition: 'ok',
    },
  ]);

  const resetForm = () => {
    const firstIng = ingredients[0];
    setSupplierName(suppliers[0]?.name ?? '');
    setWarehouseId('kitchen');
    setNote('');
    setLines([
      {
        key: `row-${Date.now()}`,
        ingredientId: firstIng?.id ?? '',
        name: firstIng ? tx(firstIng.name, 'ru') : '',
        qty: '5',
        unit: firstIng ? tx(firstIng.unit, 'ru') : 'кг',
        condition: 'ok',
      },
    ]);
  };

  const handleOpenModal = () => {
    resetForm();
    setModalOpen(true);
  };

  const addDraftRow = () => {
    const firstIng = ingredients[0];
    setLines((prev) => [
      ...prev,
      {
        key: `row-${Date.now()}-${prev.length}`,
        ingredientId: firstIng?.id ?? '',
        name: firstIng ? tx(firstIng.name, 'ru') : '',
        qty: '1',
        unit: firstIng ? tx(firstIng.unit, 'ru') : 'кг',
        condition: 'ok',
      },
    ]);
  };

  const updateRowIngredient = (key: string, ingredientId: string) => {
    const found = ingredients.find((i) => i.id === ingredientId);
    setLines((prev) =>
      prev.map((row) =>
        row.key === key
          ? {
              ...row,
              ingredientId,
              name: found ? tx(found.name, 'ru') : row.name,
              unit: found ? tx(found.unit, 'ru') : row.unit,
            }
          : row
      )
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = lines
      .map((l) => ({
        ingredientId: l.ingredientId || undefined,
        name: l.name.trim(),
        qty: Math.max(0.01, Number(l.qty) || 0),
        unit: l.unit.trim() || 'шт.',
        condition: l.condition,
      }))
      .filter((l) => l.name.length > 0 && l.qty > 0);

    if (!supplierName.trim() || validItems.length === 0) return;

    addSupplyDeliveryReport({
      supplierName: supplierName.trim(),
      warehouseId,
      items: validItems,
      note: note.trim() || undefined,
    });
    setModalOpen(false);
    notify(
      lang === 'ru'
        ? 'Отчёт о доставленных товарах отправлен'
        : 'Жеткирилген товарлар боюнча отчёт жөнөтүлдү'
    );
  };

  const visibleReports = supplyReports.filter((r) => {
    if (statusFilter === 'reported' && r.status !== 'reported') return false;
    if (statusFilter === 'verified' && r.status !== 'verified') return false;
    if (statusFilter === 'issues' && !r.items.some((it) => it.condition !== 'ok')) return false;
    if (!q) return true;
    return (
      r.reportNumber.toLowerCase().includes(q) ||
      r.supplierName.toLowerCase().includes(q) ||
      r.reportedBy.toLowerCase().includes(q) ||
      r.items.some((it) => it.name.toLowerCase().includes(q))
    );
  });

  const pendingCount = supplyReports.filter((r) => r.status === 'reported').length;
  const totalLinesCount = supplyReports.reduce((acc, r) => acc + r.items.length, 0);
  const issuesCount = supplyReports.filter((r) => r.items.some((it) => it.condition !== 'ok')).length;

  const filterOptions = [
    { id: 'all' as const, label: { ru: `Все (${supplyReports.length})`, ky: `Баары (${supplyReports.length})` } },
    { id: 'reported' as const, label: { ru: `Ожидают приёмки (${pendingCount})`, ky: `Текшерүүдө (${pendingCount})` } },
    { id: 'verified' as const, label: { ru: 'Принято складом', ky: 'Кампа кабыл алды' } },
    { id: 'issues' as const, label: { ru: `С замечаниями (${issuesCount})`, ky: `Эскертүүлүү (${issuesCount})` } },
  ];

  const conditionPillClass = (c: DeliveryItemCondition) =>
    c === 'ok' ? 'pill' : c === 'shortage' ? 'pill pill-warn' : 'pill pill-dark';

  return (
    <div>
      {currentStaff.roleKey === 'loader' && (
        <div
          className="card card-pad"
          style={{
            marginBottom: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: 'var(--bg-surface-soft)',
          }}
        >
          <ShieldAlert size={18} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 13.5 }}>
              {lang === 'ru'
                ? 'Временная роль: Грузчик (ограниченный доступ)'
                : 'Убактылуу роль: Жүк ташуучу (чектелген кирүү)'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>
              {lang === 'ru'
                ? 'Доступен только отчёт о доставленных поставках. Касса, зал, цены, финансы и настройки скрыты.'
                : 'Жеткирилген товарлар боюнча отчёт гана жеткиликтүү. Касса, зал жана каржы жабык.'}
            </div>
          </div>
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Всего отчётов' : 'Жалпы отчёттор'}</div>
          <div className="kpi-value">{supplyReports.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Доставлено позиций' : 'Жеткирилген позиция'}</div>
          <div className="kpi-value">{totalLinesCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Ожидают приёмки' : 'Текшерүү күтүүдө'}</div>
          <div className="kpi-value">{pendingCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{lang === 'ru' ? 'Недостача / Брак' : 'Жетишсиз / Бузулган'}</div>
          <div className="kpi-value">{issuesCount}</div>
        </div>
      </div>

      <div className="toolbar-row">
        <FilterPillBar
          options={filterOptions}
          value={statusFilter}
          onChange={setStatusFilter}
          lang={lang}
        />

        {canReport && (
          <button type="button" className="btn btn-primary" onClick={handleOpenModal}>
            <Plus size={15} />
            {lang === 'ru' ? 'Отчитаться о доставке' : 'Жеткирүү боюнча отчёт берүү'}
          </button>
        )}
      </div>

      {visibleReports.length === 0 ? (
        <div className="empty-state">
          {lang === 'ru' ? 'Отчётов о поставках пока нет' : 'Жеткирүү отчёттору жок'}
        </div>
      ) : isMobile ? (
        <div className="mobile-record-list">
          {visibleReports.map((r) => (
            <div key={r.id} className="mobile-record-card">
              <div className="mobile-record-head">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 14 }}>{r.reportNumber}</strong>
                    <span className="pill">{tx(UI.warehouseZones[r.warehouseId], lang)}</span>
                  </div>
                  <div style={{ fontWeight: 700, marginTop: 4 }}>{r.supplierName}</div>
                </div>
                <span className={`pill ${r.status === 'verified' ? 'pill-dark' : 'pill-mid'}`}>
                  {r.status === 'verified'
                    ? lang === 'ru'
                      ? 'Принят складом'
                      : 'Кабыл алынды'
                    : lang === 'ru'
                    ? 'Отправлен'
                    : 'Жөнөтүлдү'}
                </span>
              </div>
              <div className="mobile-record-meta">
                <span>
                  {r.date} {r.time}
                </span>
                <span>{r.reportedBy}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {r.items.map((it) => (
                  <div
                    key={it.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12.5,
                    }}
                  >
                    <span>
                      {it.name} — <strong>{it.qty} {it.unit}</strong>
                    </span>
                    <span className={conditionPillClass(it.condition)}>
                      {tx(UI.deliveryConditions[it.condition], lang)}
                    </span>
                  </div>
                ))}
              </div>
              {r.note && <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{r.note}</div>}
              {canVerify && r.status === 'reported' && (
                <div className="mobile-record-foot">
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => {
                      verifySupplyDeliveryReport(r.id);
                      notify(lang === 'ru' ? `Поставка ${r.reportNumber} принята на склад` : `${r.reportNumber} кабыл алынды`);
                    }}
                  >
                    <PackageCheck size={14} />
                    {lang === 'ru' ? 'Принять на склад' : 'Кампага кабыл алуу'}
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
                <th>№</th>
                <th>{lang === 'ru' ? 'Дата и время' : 'Күнү / Убактысы'}</th>
                <th>{lang === 'ru' ? 'Поставщик / Склад' : 'Жеткирүүчү / Кампа'}</th>
                <th>{lang === 'ru' ? 'Доставленные товары' : 'Жеткирилген товарлар'}</th>
                <th>{lang === 'ru' ? 'Отчитался' : 'Ким берди'}</th>
                <th>{tx(UI.common.status, lang)}</th>
                {canVerify && <th>{tx(UI.common.actions, lang)}</th>}
              </tr>
            </thead>
            <tbody>
              {visibleReports.map((r) => (
                <tr key={r.id}>
                  <td>
                    <strong>{r.reportNumber}</strong>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {r.date} · {r.time}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.supplierName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                      {tx(UI.warehouseZones[r.warehouseId], lang)}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {r.items.map((it) => (
                        <div key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span>
                            {it.name} — <strong>{it.qty} {it.unit}</strong>
                          </span>
                          <span className={conditionPillClass(it.condition)}>
                            {tx(UI.deliveryConditions[it.condition], lang)}
                          </span>
                        </div>
                      ))}
                      {r.note && (
                        <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>{r.note}</div>
                      )}
                    </div>
                  </td>
                  <td>{r.reportedBy}</td>
                  <td>
                    <span className={`pill ${r.status === 'verified' ? 'pill-dark' : 'pill-mid'}`}>
                      {r.status === 'verified'
                        ? lang === 'ru'
                          ? 'Принят складом'
                          : 'Кабыл алынды'
                        : lang === 'ru'
                        ? 'Отправлен'
                        : 'Жөнөтүлдү'}
                    </span>
                    {r.verifiedBy && (
                      <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 2 }}>
                        {r.verifiedBy}
                      </div>
                    )}
                  </td>
                  {canVerify && (
                    <td>
                      {r.status === 'reported' ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => {
                            verifySupplyDeliveryReport(r.id);
                            notify(
                              lang === 'ru'
                                ? `Поставка ${r.reportNumber} принята на склад`
                                : `${r.reportNumber} кабыл алынды`
                            );
                          }}
                        >
                          <PackageCheck size={13} />
                          {lang === 'ru' ? 'Принять' : 'Кабыл алуу'}
                        </button>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--ink-muted)' }}>
                          <CheckCircle2 size={13} />
                          {lang === 'ru' ? 'Проверен' : 'Текшерилди'}
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        wide
        title={lang === 'ru' ? 'Отчёт о доставленной поставке' : 'Жеткирилген товар боюнча отчёт'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setModalOpen(false)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="supply-report-form" className="btn btn-primary">
              {lang === 'ru' ? 'Отправить отчёт' : 'Отчётту жөнөтүү'}
            </button>
          </>
        }
      >
        <form id="supply-report-form" className="form-grid" onSubmit={handleSubmit}>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Поставщик' : 'Жеткирүүчү'}</label>
              <input
                className="input"
                required
                list="loader-suppliers-list"
                value={supplierName}
                onChange={(e) => setSupplierName(e.target.value)}
                placeholder={lang === 'ru' ? 'Название поставщика...' : 'Жеткирүүчү...'}
              />
              <datalist id="loader-suppliers-list">
                {suppliers.map((s) => (
                  <option key={s.id} value={s.name} />
                ))}
              </datalist>
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Куда доставлено (склад)' : 'Кайсы кампага'}</label>
              <select
                className="select"
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value as WarehouseZoneId)}
              >
                {ALL_WAREHOUSES.map((wz) => (
                  <option key={wz} value={wz}>
                    {tx(UI.warehouseZones[wz], lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)' }}>
                {lang === 'ru' ? 'Что привезено (позиции)' : 'Алынып келинген товарлар'}
              </label>
              <button type="button" className="btn btn-sm" onClick={addDraftRow}>
                <Plus size={13} />
                {lang === 'ru' ? 'Добавить позицию' : 'Позиция кошуу'}
              </button>
            </div>

            {lines.map((row) => (
              <div
                key={row.key}
                className="card"
                style={{ padding: 10, background: 'var(--bg-surface-soft)', display: 'flex', flexDirection: 'column', gap: 8 }}
              >
                <div className="form-row-2">
                  <div className="field">
                    <label>{lang === 'ru' ? 'Позиция со склада (опц.)' : 'Кампа тизмесинен'}</label>
                    <select
                      className="select"
                      value={row.ingredientId}
                      onChange={(e) => updateRowIngredient(row.key, e.target.value)}
                    >
                      <option value="">{lang === 'ru' ? '— Ввести вручную —' : '— Кол менен —'}</option>
                      {ingredients.map((ing) => (
                        <option key={ing.id} value={ing.id}>
                          {tx(ing.name, lang)} ({tx(ing.unit, lang)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>{lang === 'ru' ? 'Наименование товара' : 'Товардын аталышы'}</label>
                    <input
                      className="input"
                      required
                      value={row.name}
                      onChange={(e) =>
                        setLines((prev) =>
                          prev.map((x) => (x.key === row.key ? { ...x, name: e.target.value } : x))
                        )
                      }
                      placeholder={lang === 'ru' ? 'Напр. Мука пшеничная' : 'Ун, шекер...'}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 1fr auto', gap: 8, alignItems: 'end' }}>
                  <div className="field">
                    <label>{lang === 'ru' ? 'Кол-во' : 'Саны'}</label>
                    <input
                      className="input"
                      type="number"
                      min={0.01}
                      step="any"
                      required
                      value={row.qty}
                      onChange={(e) =>
                        setLines((prev) =>
                          prev.map((x) => (x.key === row.key ? { ...x, qty: e.target.value } : x))
                        )
                      }
                    />
                  </div>
                  <div className="field">
                    <label>{lang === 'ru' ? 'Ед.' : 'Бирдик'}</label>
                    <select
                      className="select"
                      value={row.unit}
                      onChange={(e) =>
                        setLines((prev) =>
                          prev.map((x) => (x.key === row.key ? { ...x, unit: e.target.value } : x))
                        )
                      }
                    >
                      {UNIT_OPTIONS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>{lang === 'ru' ? 'Состояние' : 'Абалы'}</label>
                    <select
                      className="select"
                      value={row.condition}
                      onChange={(e) =>
                        setLines((prev) =>
                          prev.map((x) =>
                            x.key === row.key
                              ? { ...x, condition: e.target.value as DeliveryItemCondition }
                              : x
                          )
                        )
                      }
                    >
                      <option value="ok">{tx(UI.deliveryConditions.ok, lang)}</option>
                      <option value="shortage">{tx(UI.deliveryConditions.shortage, lang)}</option>
                      <option value="damaged">{tx(UI.deliveryConditions.damaged, lang)}</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    className="btn btn-icon"
                    disabled={lines.length <= 1}
                    title={tx(UI.common.delete, lang)}
                    onClick={() => setLines((prev) => prev.filter((x) => x.key !== row.key))}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="field">
            <label>{tx(UI.common.comment, lang)}</label>
            <input
              className="input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={lang === 'ru' ? 'Номер машины, накладной или замечания...' : 'Эскертүү...'}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
