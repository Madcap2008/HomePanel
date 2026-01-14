export const defaultTopSites = [
  { id: 1, name: 'YouTube', url: 'https://youtube.com', img: '🎬', cat: 'Медиа', bgColor: '#ff0000', imageType: 'emoji' },
  { id: 2, name: 'ChatGPT', url: 'https://chat.openai.com', img: '🤖', cat: 'Нейросети', bgColor: '#10a37f', imageType: 'emoji' },
  { id: 3, name: 'Ozon', url: 'https://ozon.ru', img: '📦', cat: 'Магазины', bgColor: '#005bff', imageType: 'emoji' },
];

export const defaultDashboardItems = [
  { 
    id: 'cat_1', 
    type: 'links',
    title: 'Мои сайты', 
    emoji: '🖥️', 
    color: '#4ade80', 
    isOpen: true, 
    isProject: true, 
    links: [] 
  },
  {
    id: 'widget_weather',
    type: 'widget',
    widgetType: 'weather',
    title: 'Погода',
    config: { city: 'Moscow' }
  },
  { 
    id: 'cat_2', 
    type: 'links',
    title: 'Работа', 
    emoji: '💼', 
    color: '#3b82f6', 
    isOpen: true, 
    links: [{ name: 'SAPE', url: 'https://sape.ru' }] 
  },
  {
    id: 'widget_quote',
    type: 'widget',
    widgetType: 'quote',
    title: 'Цитата дня',
    config: {}
  }
];