import React, { useState } from 'react';
import { BookOpen, Eye, Plus, Sparkles } from 'lucide-react';
import { UI, tx } from '../../i18n/translations';
import { useAppData } from '../../store/AppDataContext';
import { AdBanner, HelpArticle } from '../../types';
import { getAccess } from '../../utils/crmUtils';

export const ContentModule: React.FC = () => {
  const {
    lang,
    activeTab,
    currentStaff,
    homepageBlocks,
    helpArticles,
    banners,
    updateHomepageBlock,
    saveHelpArticle,
    saveAdBanner,
    toggleAdBanner,
  } = useAppData();

  const canWrite = getAccess(currentStaff.role, 'content') === 'full';

  // FAQ Editor state (FR-CRM-81)
  const [audience, setAudience] = useState<HelpArticle['audience']>('buyer');
  const [artTitleRu, setArtTitleRu] = useState('');
  const [artTitleKy, setArtTitleKy] = useState('');
  const [artBodyRu, setArtBodyRu] = useState('');
  const [artBodyKy, setArtBodyKy] = useState('');
  const [previewLang, setPreviewLang] = useState<'ru' | 'ky'>('ru');

  // Banner state (FR-CRM-82)
  const [bnTitle, setBnTitle] = useState('');
  const [bnSlot, setBnSlot] = useState<AdBanner['slot']>('home_top');
  const [bnUrl, setBnUrl] = useState('https://mebel.kg/promo');
  const [bnStart, setBnStart] = useState('2026-12-15');
  const [bnEnd, setBnEnd] = useState('2027-01-15');

  if (activeTab === 'faq') {
    const publishedCount = helpArticles.filter((a) => a.published).length;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              {lang === 'ru' ? 'Статьи помощи (FAQ RU/KY), SEO-тексты и статические страницы (FR-CRM-81)' : 'Жардам (FAQ) жана SEO-тексттер'}
            </strong>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {lang === 'ru' ? `Готовность к запуску: ${publishedCount} / 20 статей (FR-SUP-01, FR-ADM-08)` : `Даяр макалалар: ${publishedCount} / 20`}
            </div>
          </div>
          <span className="badge badge-mid">{publishedCount} / 20</span>
        </div>

        <div className="form-row-2" style={{ alignItems: 'start' }}>
          <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <strong style={{ fontSize: 14 }}>{lang === 'ru' ? 'Редактор статьи с предпросмотром' : 'Макала редактору'}</strong>
            <form
              className="form-grid"
              onSubmit={(e) => {
                e.preventDefault();
                if (!artTitleRu.trim()) return;
                saveHelpArticle({
                  audience,
                  title: { ru: artTitleRu.trim(), ky: artTitleKy.trim() || artTitleRu.trim() },
                  body: { ru: artBodyRu.trim(), ky: artBodyKy.trim() || artBodyRu.trim() },
                  published: true,
                });
                setArtTitleRu('');
                setArtTitleKy('');
                setArtBodyRu('');
                setArtBodyKy('');
              }}
            >
              <select className="select" disabled={!canWrite} value={audience} onChange={(e) => setAudience(e.target.value as HelpArticle['audience'])}>
                <option value="buyer">Покупателям (FAQ)</option>
                <option value="seller">Продавцам (FAQ)</option>
                <option value="seo">SEO-текст / Статическая страница</option>
              </select>
              <input className="input" disabled={!canWrite} placeholder="Заголовок (RU)" value={artTitleRu} onChange={(e) => setArtTitleRu(e.target.value)} />
              <input className="input" disabled={!canWrite} placeholder="Аталышы (KY)" value={artTitleKy} onChange={(e) => setArtTitleKy(e.target.value)} />
              <textarea className="textarea" disabled={!canWrite} placeholder="Текст статьи (RU)..." value={artBodyRu} onChange={(e) => setArtBodyRu(e.target.value)} />
              <textarea className="textarea" disabled={!canWrite} placeholder="Макаланын тексти (KY)..." value={artBodyKy} onChange={(e) => setArtBodyKy(e.target.value)} />
              {canWrite && (
                <button type="submit" className="btn btn-primary">
                  <Plus size={14} /> {lang === 'ru' ? 'Опубликовать на сайте' : 'Сайтка чыгаруу'}
                </button>
              )}
            </form>
          </div>

          {/* Live Preview */}
          <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 14 }}>
                <Eye size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                {lang === 'ru' ? 'Предпросмотр' : 'Алдын ала көрүү'}
              </strong>
              <div className="seg-control">
                <button type="button" className={`seg-btn ${previewLang === 'ru' ? 'active' : ''}`} onClick={() => setPreviewLang('ru')}>RU</button>
                <button type="button" className={`seg-btn ${previewLang === 'ky' ? 'active' : ''}`} onClick={() => setPreviewLang('ky')}>KY</button>
              </div>
            </div>
            <div className="context-card">
              <div style={{ fontWeight: 700, fontSize: 15 }}>
                {(previewLang === 'ru' ? artTitleRu : artTitleKy) || (previewLang === 'ru' ? 'Заголовок статьи (черновик)' : 'Макала аталышы')}
              </div>
              <p style={{ margin: '8px 0 0', fontSize: 13 }}>
                {(previewLang === 'ru' ? artBodyRu : artBodyKy) || (previewLang === 'ru' ? 'Начните ввод слева, чтобы увидеть итоговое оформление.' : 'Сол жакка текст жазыңыз.')}
              </p>
            </div>

            <strong style={{ fontSize: 13, marginTop: 4 }}>{lang === 'ru' ? 'Опубликованные материалы:' : 'Чыккан макалалар:'}</strong>
            {helpArticles.map((ha) => (
              <div key={ha.id} style={{ padding: 8, border: '1px solid var(--border)', borderRadius: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge"><BookOpen size={11} /> {ha.audience.toUpperCase()}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ha.updatedAt}</span>
                </div>
                <div style={{ fontWeight: 600, marginTop: 4 }}>{tx(ha.title, lang)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'banners') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="toolbar-row">
          <div>
            <strong style={{ fontSize: 15 }}>
              <span className="stage-pill m2" style={{ marginRight: 8 }}>M2</span>
              {lang === 'ru' ? 'Баннеры и рекламные места (FR-CRM-82)' : 'Баннерлер жана жарнама орундары'}
            </strong>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              {lang === 'ru' ? 'Автоматическое включение/выключение по датам и обязательная маркировка «Реклама».' : 'Даталар боюнча автоматтык күйүү/өчүү.'}
            </div>
          </div>
        </div>

        {canWrite && (
          <div className="card card-pad">
            <form
              style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!bnTitle.trim()) return;
                saveAdBanner({
                  title: bnTitle.trim(),
                  slot: bnSlot,
                  targetUrl: bnUrl,
                  startDate: bnStart,
                  endDate: bnEnd,
                  isAdMarked: true,
                  active: true,
                });
                setBnTitle('');
              }}
            >
              <input className="input" style={{ flex: 1, minWidth: 200 }} placeholder="Название баннера" value={bnTitle} onChange={(e) => setBnTitle(e.target.value)} />
              <select className="select" style={{ width: 'auto' }} value={bnSlot} onChange={(e) => setBnSlot(e.target.value as AdBanner['slot'])}>
                <option value="home_top">Главная · Верх</option>
                <option value="catalog_mid">Каталог · Центр</option>
                <option value="listing_side">Карточка · Сбоку</option>
              </select>
              <input className="input" type="date" style={{ width: 140 }} value={bnStart} onChange={(e) => setBnStart(e.target.value)} />
              <input className="input" type="date" style={{ width: 140 }} value={bnEnd} onChange={(e) => setBnEnd(e.target.value)} />
              <input className="input" style={{ width: 180 }} value={bnUrl} onChange={(e) => setBnUrl(e.target.value)} />
              <button type="submit" className="btn btn-primary"><Plus size={14} /> {tx(UI.common.add, lang)}</button>
            </form>
          </div>
        )}

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Баннер / Слот</th>
                <th>Даты показа</th>
                <th>Показы / Клики (CTR)</th>
                <th>Маркировка</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {banners.map((b) => {
                const ctr = b.impressions > 0 ? ((b.clicks / b.impressions) * 100).toFixed(2) : '0.00';
                return (
                  <tr key={b.id}>
                    <td>
                      <strong>{tx(b.title, lang)}</strong>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{b.slot} · {b.targetUrl}</div>
                    </td>
                    <td>{b.startDate} — {b.endDate}</td>
                    <td>
                      {b.impressions.toLocaleString('ru-RU')} / <strong>{b.clicks.toLocaleString('ru-RU')}</strong> ({ctr}%)
                    </td>
                    <td>{b.isAdMarked && <span className="badge badge-mid">Реклама</span>}</td>
                    <td>
                      <button type="button" disabled={!canWrite} className={`switch-btn ${b.active ? 'on' : ''}`} onClick={() => toggleAdBanner(b.id)}>
                        <span className="switch-thumb" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Homepage Rules (FR-CRM-80)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="toolbar-row">
        <div>
          <strong style={{ fontSize: 15 }}>
            {lang === 'ru' ? 'Настройка главной страницы сайта без релиза (FR-CRM-80)' : 'Башкы бет жөндөөлөрү (FR-CRM-80)'}
          </strong>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
            {lang === 'ru' ? 'Правила блоков FR-HOME-02 и FR-HOME-03 действуют на mebel.kg сразу.' : 'Өзгөрүүлөр сайтта дароо иштейт.'}
          </div>
        </div>
        <span className="badge sla-ok"><Sparkles size={11} /> Live API</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
        {homepageBlocks.map((block) => (
          <div key={block.id} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>{tx(block.title, lang)}</strong>
              <button
                type="button"
                disabled={!canWrite}
                className={`switch-btn ${block.enabled ? 'on' : ''}`}
                onClick={() => updateHomepageBlock(block.id, { enabled: !block.enabled })}
              >
                <span className="switch-thumb" />
              </button>
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Правило выборки и сортировки' : 'Тандоо эрежеси'}</label>
              <input
                className="input"
                disabled={!canWrite}
                value={block.sortRule}
                onChange={(e) => updateHomepageBlock(block.id, { sortRule: e.target.value })}
              />
            </div>
            <div className="field">
              <label>{lang === 'ru' ? 'Максимум карточек в блоке' : 'Макс. карточка саны'}</label>
              <input
                type="number"
                className="input"
                disabled={!canWrite}
                min={2}
                max={24}
                value={block.maxItems}
                onChange={(e) => updateHomepageBlock(block.id, { maxItems: Math.max(2, Number(e.target.value) || 6) })}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
