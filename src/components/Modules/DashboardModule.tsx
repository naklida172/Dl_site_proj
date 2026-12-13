import React, { useState } from 'react';
import { UI, formatSom, tx } from '../../i18n/translations';
import { useAppData } from '../../store/AppDataContext';

export const DashboardModule: React.FC = () => {
  const {
    lang,
    activeTab,
    categories,
    users,
    moderationQueue,
    rfqs,
    financeOps,
    limits,
    currentStaff,
  } = useAppData();

  const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [catFilter, setCatFilter] = useState<string>('all');

  const periodFactor = period === '7d' ? 0.35 : period === '90d' ? 2.6 : 1;
  const cityFactor = cityFilter === 'all' ? 1 : cityFilter === 'Бишкек' ? 0.62 : 0.22;

  const filteredCategories = categories.filter((c) => catFilter === 'all' || c.id === catFilter);
  const totalPublishedListings = Math.round(
    filteredCategories.reduce((acc, c) => acc + c.listingsCount, 0) * cityFactor
  );
  const verifiedCompaniesCount = users.filter(
    (u) => u.type === 'company' && u.verifiedBadge && (cityFilter === 'all' || u.city === cityFilter)
  ).length;
  // Scale prototype demo metric toward monetization thresholds (2000 / 100 / 300)
  const projectedCompanies = Math.round(verifiedCompaniesCount * 41 * cityFactor);
  const monthlyRfqMetric = Math.round((rfqs.length * 48) * periodFactor * cityFactor);

  const listingsPct = Math.min(100, Math.round((totalPublishedListings / limits.monetizationTargets.listings) * 100));
  const companiesPct = Math.min(100, Math.round((projectedCompanies / limits.monetizationTargets.companies) * 100));
  const rfqPct = Math.min(100, Math.round((monthlyRfqMetric / limits.monetizationTargets.rfqMonth) * 100));

  const filterBar = (
    <div className="toolbar-row card card-pad" style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 14 }}>
          {lang === 'ru' ? 'Дашборд mebel.kg' : 'mebel.kg дашборду'}
        </strong>
        {currentStaff.role === 'financier' && (
          <span className="badge badge-mid">
            {lang === 'ru' ? 'Финансист: фокус на денежные показатели' : 'Финансист режими'}
          </span>
        )}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <select className="select" style={{ width: 'auto' }} value={period} onChange={(e) => setPeriod(e.target.value as '7d' | '30d' | '90d')}>
          <option value="7d">{lang === 'ru' ? 'За 7 дней' : '7 күн'}</option>
          <option value="30d">{lang === 'ru' ? 'За 30 дней' : '30 күн'}</option>
          <option value="90d">{lang === 'ru' ? 'За 90 дней' : '90 күн'}</option>
        </select>
        <select className="select" style={{ width: 'auto' }} value={cityFilter} onChange={(e) => setCityFilter(e.target.value)}>
          <option value="all">{tx(UI.common.all, lang)} ({lang === 'ru' ? 'города' : 'шаарлар'})</option>
          <option value="Бишкек">Бишкек</option>
          <option value="Ош">Ош</option>
          <option value="Каракол">Каракол</option>
          <option value="Джалал-Абад">Джалал-Абад</option>
        </select>
        <select className="select" style={{ width: 'auto' }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="all">{tx(UI.common.all, lang)} ({lang === 'ru' ? 'категории' : 'категориялар'})</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{tx(c.name, lang)}</option>
          ))}
        </select>
      </div>
    </div>
  );

  if (activeTab === 'funnel') {
    const visitors = Math.round(28400 * periodFactor * cityFactor);
    const contactClicks = Math.round(3180 * periodFactor * cityFactor);
    const rfqCreated = Math.round(342 * periodFactor * cityFactor);
    const rfqClaimed = Math.round(274 * periodFactor * cityFactor);

    const funnelSteps = [
      { label: { ru: 'Посетители каталога', ky: 'Каталог көрүүлөрү' }, value: visitors, pct: 100 },
      { label: { ru: 'Запросы контактов (Показать телефон)', ky: 'Телефон ачуу сурамдары' }, value: contactClicks, pct: 48 },
      { label: { ru: 'Заявки на заказ (RFQ)', ky: 'Буйрутма өтүнмөлөрү (RFQ)' }, value: rfqCreated, pct: 26 },
      { label: { ru: 'Взято цехами в работу', ky: 'Цехтер кабыл алды' }, value: rfqClaimed, pct: 21 },
    ];

    const topCats = [...filteredCategories].sort((a, b) => b.listingsCount - a.listingsCount).slice(0, 10);
    const maxCat = Math.max(1, ...topCats.map((c) => c.listingsCount));

    return (
      <div>
        {filterBar}
        <div className="form-row-2" style={{ alignItems: 'start' }}>
          <div className="card card-pad">
            <h3 style={{ margin: '0 0 12px', fontSize: 14.5 }}>
              {lang === 'ru' ? 'Спрос и воронка заявок (FR-RFQ-11)' : 'Суроо-талап жана өтүнмө воронкасы'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {funnelSteps.map((step, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13 }}>{tx(step.label, lang)}</span>
                    <strong>{step.value.toLocaleString('ru-RU')}</strong>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${step.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad">
            <h3 style={{ margin: '0 0 12px', fontSize: 14.5 }}>
              {lang === 'ru' ? 'Топ категорий по спросу и объявлениям' : 'Категориялар рейтинги'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {topCats.map((cat) => {
                const count = Math.round(cat.listingsCount * cityFactor);
                const pct = Math.round((cat.listingsCount / maxCat) * 100);
                return (
                  <div key={cat.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span>{tx(cat.name, lang)}</span>
                      <strong>{count}</strong>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'finance_churn') {
    const completed = financeOps.filter((f) => f.status === 'completed');
    const tariffRev = completed.filter((f) => f.type === 'tariff' || f.type === 'bank_transfer').reduce((a, b) => a + Math.abs(b.amount), 0);
    const promoRev = completed.filter((f) => f.type === 'promo').reduce((a, b) => a + Math.abs(b.amount), 0);
    const leadRev = completed.filter((f) => f.type === 'lead').reduce((a, b) => a + Math.abs(b.amount), 0);
    const refundsTotal = financeOps
      .filter((f) => f.type === 'refund_balance' || f.type === 'refund_card')
      .reduce((a, b) => a + Math.abs(b.amount), 0);
    const payingCompanies = users.filter((u) => u.type === 'company' && u.tariff !== 'free');
    const expiringSoon = users.filter((u) => u.type === 'company' && u.tariff !== 'free' && Boolean(u.tariffExpiresAt));

    return (
      <div>
        {filterBar}
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Тарифы и безнал (M2)' : 'Тарифтер (M2)'}</div>
            <div className="kpi-value">{formatSom(tariffRev, lang)}</div>
            <div className="kpi-meta">{payingCompanies.length} {lang === 'ru' ? 'платящих компаний' : 'төлөөчү компания'}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Продвижение (M2)' : 'Жылдыруу (M2)'}</div>
            <div className="kpi-value">{formatSom(promoRev, lang)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Лиды RFQ (M2)' : 'Лиддер RFQ (M2)'}</div>
            <div className="kpi-value">{formatSom(leadRev, lang)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">{lang === 'ru' ? 'Возвраты (M2)' : 'Кайтаруулар (M2)'}</div>
            <div className="kpi-value">{formatSom(refundsTotal, lang)}</div>
            <div className="kpi-meta">
              {financeOps.filter((f) => f.status === 'pending_admin').length} {lang === 'ru' ? 'ожидают Админа' : 'Админди күтүүдө'}
            </div>
          </div>
        </div>

        <div className="form-row-2" style={{ alignItems: 'start' }}>
          <div className="card card-pad">
            <h3 style={{ margin: '0 0 10px', fontSize: 14.5 }}>
              {lang === 'ru' ? 'Отток: тарифы, истекающие в ближайшие 7 дней' : '7 күндө мөөнөтү бүтүүчү тарифтер'}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {expiringSoon.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{c.companyName ?? c.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      Тариф: {c.tariff} · до {c.tariffExpiresAt}
                    </div>
                  </div>
                  <span className="badge sla-urgent">{lang === 'ru' ? 'Риск оттока' : 'Тобокел'}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad">
            <h3 style={{ margin: '0 0 10px', fontSize: 14.5 }}>
              {lang === 'ru' ? 'Компании, не продлившие тариф' : 'Тарифти узартпаган компаниялар'}
            </h3>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
              {lang === 'ru'
                ? 'За последние 30 дней: 2 компании перешли на Базовый тариф после окончания периода.'
                : 'Акыркы 30 күндө: 2 компания базалык тарифке өттү.'}
            </div>
            <div className="context-card">
              <strong>Цех «БайТерек Диваны»</strong> — {lang === 'ru' ? 'баланс 1 850 сом (недостаточно для автопродления 2 900 сом).' : 'баланс 1 850 сом.'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Overview (M1 + Moderation + Launch Thresholds)
  return (
    <div>
      {filterBar}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">
            <span className="stage-pill m1" style={{ marginRight: 6 }}>M1</span>
            {lang === 'ru' ? 'Активные объявления' : 'Активдүү жарыялар'}
          </div>
          <div className="kpi-value">{totalPublishedListings.toLocaleString('ru-RU')}</div>
          <div className="kpi-meta">{lang === 'ru' ? `Порог оплаты: ${limits.monetizationTargets.listings}` : `Чек: ${limits.monetizationTargets.listings}`}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span className="stage-pill m1" style={{ marginRight: 6 }}>M1</span>
            {lang === 'ru' ? 'Проверенные компании' : 'Текшерилген компаниялар'}
          </div>
          <div className="kpi-value">{projectedCompanies}</div>
          <div className="kpi-meta">{lang === 'ru' ? `Порог оплаты: ${limits.monetizationTargets.companies}` : `Чек: ${limits.monetizationTargets.companies}`}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span className="stage-pill m1" style={{ marginRight: 6 }}>M1</span>
            {lang === 'ru' ? 'Очередь модерации' : 'Модерация кезеги'}
          </div>
          <div className="kpi-value">{moderationQueue.length}</div>
          <div className="kpi-meta">
            {lang === 'ru' ? 'Ср. время проверки: 14 мин · Отказы: 18%' : 'Орт. убакыт: 14 мүн · Баш тартуу: 18%'}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span className="stage-pill m1" style={{ marginRight: 6 }}>M1</span>
            {lang === 'ru' ? 'Заявки (RFQ) / мес' : 'Өтүнмөлөр / ай'}
          </div>
          <div className="kpi-value">{monthlyRfqMetric}</div>
          <div className="kpi-meta">{lang === 'ru' ? `Порог оплаты: ${limits.monetizationTargets.rfqMonth}` : `Чек: ${limits.monetizationTargets.rfqMonth}`}</div>
        </div>
      </div>

      <div className="form-row-2" style={{ alignItems: 'start' }}>
        <div className="card card-pad">
          <h3 style={{ margin: '0 0 12px', fontSize: 14.5 }}>
            {lang === 'ru' ? 'Пороги включения платной монетизации M2 (2 000 / 100 / 300)' : 'Монетизация чектери (2 000 / 100 / 300)'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span>{lang === 'ru' ? 'Объявления в каталоге' : 'Каталогдогу жарыялар'}</span>
                <strong>{totalPublishedListings} / {limits.monetizationTargets.listings} ({listingsPct}%)</strong>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${listingsPct}%` }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span>{lang === 'ru' ? 'Проверенные компании' : 'Текшерилген компаниялар'}</span>
                <strong>{projectedCompanies} / {limits.monetizationTargets.companies} ({companiesPct}%)</strong>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${companiesPct}%` }} />
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span>{lang === 'ru' ? 'Заявки RFQ в месяц' : 'Айлык RFQ өтүнмөлөр'}</span>
                <strong>{monthlyRfqMetric} / {limits.monetizationTargets.rfqMonth} ({rfqPct}%)</strong>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${rfqPct}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className="card card-pad">
          <h3 style={{ margin: '0 0 12px', fontSize: 14.5 }}>
            {lang === 'ru' ? 'Модерация: доля отказов по причинам (FR-ADM-09)' : 'Модерация: четке кагуу себептери'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { name: lang === 'ru' ? 'Контакты или ссылки в тексте' : 'Тексттеги телефон/шилтеме', pct: 42 },
              { name: lang === 'ru' ? 'Символическая цена (1 / 100 сом)' : 'Шарттуу баа (1 / 100 сом)', pct: 29 },
              { name: lang === 'ru' ? 'Дубликаты объявлений' : 'Кайталанган жарыялар', pct: 19 },
              { name: lang === 'ru' ? 'Неверная категория / стоп-слова' : 'Туура эмес категория', pct: 10 },
            ].map((item, idx) => (
              <div key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span>{item.name}</span>
                  <strong>{item.pct}%</strong>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
