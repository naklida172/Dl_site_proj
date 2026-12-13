import { Lang, LText, ModuleDef } from '../types';

export function tx(value: LText, lang: Lang): string {
  if (typeof value === 'string') return value;
  return value[lang] ?? value.ru;
}

export function formatSom(amount: number, lang: Lang = 'ru'): string {
  const formatted = amount.toLocaleString('ru-RU');
  return lang === 'ru' ? `${formatted} сом` : `${formatted} сом`;
}

export const MODULES: ModuleDef[] = [
  {
    id: 'dashboard',
    label: { ru: 'Дашборд', ky: 'Башкы панель' },
    shortLabel: { ru: 'Дашборд', ky: 'Панель' },
    icon: 'LayoutDashboard',
    tabs: [
      { id: 'overview', label: { ru: 'Сводка (M1)', ky: 'Жыйынтык (M1)' } },
      { id: 'funnel', label: { ru: 'Спрос и воронка', ky: 'Суроо-талап' } },
      { id: 'finance_churn', label: { ru: 'Деньги и отток (M2)', ky: 'Каржы жана агым (M2)' } },
    ],
  },
  {
    id: 'moderation',
    label: { ru: 'Модерация', ky: 'Модерация' },
    shortLabel: { ru: 'Модерация', ky: 'Текшерүү' },
    icon: 'ShieldCheck',
    tabs: [
      { id: 'queue', label: { ru: 'Очередь проверки', ky: 'Текшерүү кезеги' } },
      { id: 'directories', label: { ru: 'Справочники и правила', ky: 'Маалымдамалар' } },
    ],
  },
  {
    id: 'users',
    label: { ru: 'Пользователи и компании', ky: 'Колдонуучулар' },
    shortLabel: { ru: 'Компании', ky: 'Компаниялар' },
    icon: 'Users',
    tabs: [
      { id: 'all', label: { ru: 'Все аккаунты', ky: 'Бардык аккаунттар' } },
      { id: 'companies', label: { ru: 'Компании', ky: 'Компаниялар' } },
      { id: 'blacklist', label: { ru: 'Чёрный список', ky: 'Кара тизме' } },
    ],
  },
  {
    id: 'rfq',
    label: { ru: 'Заявки (RFQ) и лиды', ky: 'Өтүнмөлөр (RFQ)' },
    shortLabel: { ru: 'Заявки', ky: 'Өтүнмөлөр' },
    icon: 'FileSpreadsheet',
    tabs: [
      { id: 'orders', label: { ru: 'Заявки на заказ', ky: 'Буйрутмалар' } },
      { id: 'suspicious', label: { ru: 'Подозрительные', ky: 'Шектүү өтүнмөлөр' } },
      { id: 'disputes', label: { ru: 'Споры лидов (M2)', ky: 'Лид талаштары (M2)' } },
      { id: 'lead_settings', label: { ru: 'Правила и цены', ky: 'Эрежелер жана баалар' } },
    ],
  },
  {
    id: 'finance',
    label: { ru: 'Финансы и тарифы', ky: 'Каржы жана тарифтер' },
    shortLabel: { ru: 'Финансы', ky: 'Каржы' },
    icon: 'Wallet',
    tabs: [
      { id: 'payments', label: { ru: 'Журнал платежей', ky: 'Төлөмдөр журналы' } },
      { id: 'manual_ops', label: { ru: 'Ручные операции', ky: 'Кол операциялар' } },
      { id: 'invoices', label: { ru: 'Счета и акты PDF', ky: 'Эсептер жана актылар' } },
      { id: 'reconciliation', label: { ru: 'Сверка и 1С', ky: 'Салыштыруу жана 1С' } },
      { id: 'tariffs', label: { ru: 'Тарифы и промокоды', ky: 'Тарифтер жана промо' } },
    ],
  },
  {
    id: 'support',
    label: { ru: 'Жалобы и поддержка', ky: 'Колдоо кызматы' },
    shortLabel: { ru: 'Поддержка', ky: 'Колдоо' },
    icon: 'LifeBuoy',
    tabs: [
      { id: 'tickets', label: { ru: 'Очередь обращений', ky: 'Кайрылуулар' } },
      { id: 'live_chat', label: { ru: 'Чат поддержки (Э2)', ky: 'Онлайн чат (Э2)' } },
      { id: 'templates', label: { ru: 'Шаблоны RU / KY', ky: 'Калыптар RU / KY' } },
    ],
  },
  {
    id: 'account_mgr',
    label: { ru: 'Аккаунт-менеджер', ky: 'Аккаунт-менеджер' },
    shortLabel: { ru: 'AM (Э2)', ky: 'AM (Э2)' },
    icon: 'Briefcase',
    tabs: [
      { id: 'my_companies', label: { ru: 'Мои компании', ky: 'Менин компанияларым' } },
      { id: 'pipeline', label: { ru: 'Воронка подключений', ky: 'Кошуу воронкасы' } },
      { id: 'tasks', label: { ru: 'Задачи и продления', ky: 'Тапшырмалар' } },
    ],
  },
  {
    id: 'content',
    label: { ru: 'Контент сайта', ky: 'Сайт контенти' },
    shortLabel: { ru: 'Контент', ky: 'Контент' },
    icon: 'LayoutTemplate',
    tabs: [
      { id: 'homepage', label: { ru: 'Главная страница', ky: 'Башкы бет' } },
      { id: 'faq', label: { ru: 'Помощь (FAQ) и SEO', ky: 'Жардам (FAQ)' } },
      { id: 'banners', label: { ru: 'Баннеры и реклама', ky: 'Баннерлер' } },
    ],
  },
  {
    id: 'system',
    label: { ru: 'Сотрудники и система', ky: 'Кызматкерлер' },
    shortLabel: { ru: 'Система', ky: 'Система' },
    icon: 'Settings2',
    tabs: [
      { id: 'staff', label: { ru: 'Сотрудники и RBAC', ky: 'Кызматкерлер (RBAC)' } },
      { id: 'audit', label: { ru: 'Журнал действий', ky: 'Аракеттер журналы' } },
      { id: 'integrations', label: { ru: 'Интеграции', ky: 'Интеграциялар' } },
    ],
  },
];

export const UI = {
  common: {
    searchPlaceholder: { ru: 'Поиск: телефон, ИНН, имя, ID...', ky: 'Издөө: телефон, ИНН, ат, ID...' },
    syncNote: { ru: 'Единое API · mebel.kg', ky: 'Бирдиктүү API · mebel.kg' },
    add: { ru: 'Добавить', ky: 'Кошуу' },
    create: { ru: 'Создать', ky: 'Түзүү' },
    save: { ru: 'Сохранить', ky: 'Сактоо' },
    cancel: { ru: 'Отмена', ky: 'Жокко чыгаруу' },
    close: { ru: 'Закрыть', ky: 'Жабуу' },
    all: { ru: 'Все', ky: 'Баары' },
    status: { ru: 'Статус', ky: 'Абалы' },
    date: { ru: 'Дата', ky: 'Күнү' },
    amount: { ru: 'Сумма', ky: 'Суммасы' },
    actions: { ru: 'Действия', ky: 'Аракеттер' },
    comment: { ru: 'Комментарий', ky: 'Түшүндүрмө' },
    nothingFound: { ru: 'Записи не найдены', ky: 'Маалымат табылган жок' },
    send: { ru: 'Отправить', ky: 'Жөнөтүү' },
    viewOnly: { ru: 'Только просмотр', ky: 'Көрүү гана' },
    approve: { ru: 'Одобрить', ky: 'Бекитүү' },
    reject: { ru: 'Отклонить', ky: 'Четке кагуу' },
    exportCsv: { ru: 'Экспорт Excel (CSV)', ky: 'Excel экспорт (CSV)' },
  },
  roles: {
    admin: { ru: 'Администратор / Модератор', ky: 'Администратор / Модератор' },
    financier: { ru: 'Финансист', ky: 'Финансист' },
    account_manager: { ru: 'Аккаунт-менеджер', ky: 'Аккаунт-менеджер' },
  },
  accountStatuses: {
    active: { ru: 'Активен', ky: 'Активдүү' },
    pending_verify: { ru: 'На проверке', ky: 'Текшерүүдө' },
    verified: { ru: 'Проверен', ky: 'Текшерилди' },
    blocked: { ru: 'Заблокирован', ky: 'Бөгөттөлдү' },
  },
  listingStatuses: {
    pending: { ru: 'На проверке', ky: 'Текшерүүдө' },
    published: { ru: 'Опубликовано', ky: 'Жарыяланды' },
    rejected: { ru: 'Отклонено', ky: 'Четке кагылды' },
    removed: { ru: 'Снято', ky: 'Алынып салынды' },
    sold: { ru: 'Продано', ky: 'Сатылды' },
    expired: { ru: 'Истёк срок', ky: 'Мөөнөтү бүттү' },
    blocked: { ru: 'Заблокировано', ky: 'Бөгөттөлдү' },
  },
  rfqStatuses: {
    new: { ru: 'Новая', ky: 'Жаңы' },
    dispatched: { ru: 'Разослана', ky: 'Жөнөтүлдү' },
    claimed: { ru: 'Взята компанией', ky: 'Компания алды' },
    closed: { ru: 'Закрыта', ky: 'Жабылды' },
    rejected: { ru: 'Отклонена', ky: 'Четке кагылды' },
  },
  financeTypes: {
    tariff: { ru: 'Оплата тарифа', ky: 'Тариф төлөмү' },
    promo: { ru: 'Продвижение', ky: 'Жылдыруу' },
    lead: { ru: 'Списание за лид', ky: 'Лид төлөмү' },
    bank_transfer: { ru: 'Безналичная оплата по счёту', ky: 'Эсеп боюнча төлөм' },
    bonus: { ru: 'Начисление бонуса', ky: 'Бонус кошуу' },
    refund_balance: { ru: 'Возврат на баланс', ky: 'Баланска кайтаруу' },
    refund_card: { ru: 'Возврат на карту', ky: 'Картага кайтаруу' },
  },
  ticketStatuses: {
    new: { ru: 'Новое', ky: 'Жаңы' },
    in_work: { ru: 'В работе', ky: 'Иштелүүдө' },
    resolved: { ru: 'Решено', ky: 'Чечилди' },
  },
  amStages: {
    contact: { ru: 'Контакт', ky: 'Байланыш' },
    negotiation: { ru: 'Переговоры', ky: 'Сүйлөшүү' },
    connected: { ru: 'Подключена', ky: 'Кошулду' },
    declined: { ru: 'Отказ', ky: 'Баш тартуу' },
  },
  mobile: {
    more: { ru: 'Ещё', ky: 'Дагы' },
    allModules: { ru: 'Все разделы CRM', ky: 'Бардык бөлүмдөр' },
    quickSettings: { ru: 'Роль, синхронизация и язык', ky: 'Роль, API жана тил' },
    installApp: { ru: 'Установить приложение', ky: 'Тиркемени орнотуу' },
    search: { ru: 'Поиск', ky: 'Издөө' },
  },
};
