import React, { useState } from 'react';
import { Phone, Plus, ShoppingCart } from 'lucide-react';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { UI, tx } from '../../../i18n/translations';
import { useRestaurant } from '../../../store/RestaurantContext';
import { Modal } from '../../Layout/Modal';

export const SuppliersTab: React.FC<{ q: string }> = ({ q }) => {
  const { lang, suppliers, currentStaff, addSupplier, orderFromSupplier, notify } = useRestaurant();
  const isMobile = useIsMobile();
  const canManageStock = currentStaff.permissions.canManageInventory;

  const [supModal, setSupModal] = useState(false);
  const [spName, setSpName] = useState('');
  const [spCat, setSpCat] = useState('');
  const [spContact, setSpContact] = useState('');
  const [spPhone, setSpPhone] = useState('+996 555 ');
  const [spDays, setSpDays] = useState('Пн, Чт');

  const filteredSup = suppliers.filter(
    (s) => !q || s.name.toLowerCase().includes(q) || tx(s.category, lang).toLowerCase().includes(q)
  );

  const handleAddSup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spName.trim()) return;
    addSupplier({
      name: spName.trim(),
      category: spCat.trim() || { ru: 'Продукты питания', ky: 'Азык-түлүк' },
      contact: spContact.trim() || (lang === 'ru' ? 'Менеджер' : 'Менеджер'),
      phone: spPhone.trim(),
      deliveryDays: spDays.trim() || { ru: 'Пн, Чт', ky: 'Дш, Бш' },
      leadTime: { ru: '24 часа', ky: '24 саат' },
    });
    setSpName('');
    setSpCat('');
    setSpContact('');
    setSupModal(false);
    notify(lang === 'ru' ? 'Поставщик добавлен' : 'Жеткирүүчү кошулду');
  };

  return (
    <div>
      <div className="toolbar-row">
        <strong style={{ fontSize: 15 }}>
          {lang === 'ru'
            ? 'Поставщики продуктов и заявки на закупку'
            : 'Азык жеткирүүчүлөр жана буйрутмалар'}
        </strong>
        {canManageStock && (
          <button type="button" className="btn btn-primary" onClick={() => setSupModal(true)}>
            <Plus size={15} />
            {lang === 'ru' ? 'Добавить поставщика' : 'Жеткирүүчү кошуу'}
          </button>
        )}
      </div>

      {isMobile ? (
        <div className="mobile-record-list">
          {filteredSup.map((s) => (
            <div key={s.id} className="mobile-record-card">
              <div className="mobile-record-head">
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 2 }}>{s.contact}</div>
                </div>
                <span className="pill">{tx(s.category, lang)}</span>
              </div>
              <div className="mobile-record-meta">
                <a
                  href={`tel:${s.phone.replace(/\s+/g, '')}`}
                  style={{
                    color: 'var(--ink-secondary)',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Phone size={12} /> {s.phone}
                </a>
                <span>
                  {tx(s.deliveryDays, lang)} · {tx(s.leadTime, lang)}
                </span>
              </div>
              {canManageStock && (
                <div className="mobile-record-foot">
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => {
                      orderFromSupplier(s.id);
                      notify(
                        lang === 'ru'
                          ? `Черновик прихода создан (${s.name})`
                          : `Кирим долбоору түзүлдү (${s.name})`
                      );
                    }}
                  >
                    <ShoppingCart size={13} />
                    {lang === 'ru' ? 'Заказать поставку' : 'Буйрутма берүү'}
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
                <th>{lang === 'ru' ? 'Поставщик' : 'Жеткирүүчү'}</th>
                <th>{lang === 'ru' ? 'Категория' : 'Категория'}</th>
                <th>{lang === 'ru' ? 'Контакт' : 'Байланыш'}</th>
                <th>{tx(UI.common.phone, lang)}</th>
                <th>{lang === 'ru' ? 'Дни доставки' : 'Жеткирүү күндөрү'}</th>
                <th>{lang === 'ru' ? 'Срок' : 'Мөөнөт'}</th>
                {canManageStock && <th>{tx(UI.common.actions, lang)}</th>}
              </tr>
            </thead>
            <tbody>
              {filteredSup.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td>
                    <span className="pill">{tx(s.category, lang)}</span>
                  </td>
                  <td>{s.contact}</td>
                  <td>{s.phone}</td>
                  <td>{tx(s.deliveryDays, lang)}</td>
                  <td style={{ color: 'var(--ink-secondary)' }}>{tx(s.leadTime, lang)}</td>
                  {canManageStock && (
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => {
                          orderFromSupplier(s.id);
                          notify(
                            lang === 'ru'
                              ? `Черновик прихода создан (${s.name})`
                              : `Кирим долбоору түзүлдү (${s.name})`
                          );
                        }}
                      >
                        <ShoppingCart size={12} />
                        {lang === 'ru' ? 'Заказать поставку' : 'Буйрутма берүү'}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={supModal}
        onClose={() => setSupModal(false)}
        title={lang === 'ru' ? 'Новый поставщик' : 'Жаңы жеткирүүчү'}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setSupModal(false)}>
              {tx(UI.common.cancel, lang)}
            </button>
            <button type="submit" form="sup-add-form" className="btn btn-primary">
              {tx(UI.common.save, lang)}
            </button>
          </>
        }
      >
        <form id="sup-add-form" className="form-grid" onSubmit={handleAddSup}>
          <div className="field">
            <label>{lang === 'ru' ? 'Компания' : 'Компания'}</label>
            <input className="input" required value={spName} onChange={(e) => setSpName(e.target.value)} />
          </div>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Категория товаров' : 'Товар түрү'}</label>
              <input className="input" value={spCat} onChange={(e) => setSpCat(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Дни доставки' : 'Жеткирүү күндөрү'}</label>
              <input className="input" value={spDays} onChange={(e) => setSpDays(e.target.value)} />
            </div>
          </div>
          <div className="form-row-2">
            <div className="field">
              <label>{lang === 'ru' ? 'Контактное лицо' : 'Байланыш адамы'}</label>
              <input className="input" value={spContact} onChange={(e) => setSpContact(e.target.value)} />
            </div>
            <div className="field">
              <label>{tx(UI.common.phone, lang)}</label>
              <input className="input" value={spPhone} onChange={(e) => setSpPhone(e.target.value)} />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
