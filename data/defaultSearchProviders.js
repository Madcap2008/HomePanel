// src/data/defaultSearchProviders.js

const now = Date.now();

export const defaultSearchProviders = [
  {
    id: "google",
    title: "Google",
    queryUrl: "https://google.com/search?q={query}",
    homeUrl: "https://google.com",
    enabled: true,
    order: 0,
    source: "system",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "yandex",
    title: "Яндекс",
    queryUrl: "https://yandex.ru/search/?text={query}",
    homeUrl: "https://yandex.ru",
    enabled: true,
    order: 1,
    source: "system",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "perplexity",
    title: "Perplexity",
    queryUrl: "https://www.perplexity.ai/search?q={query}",
    homeUrl: "https://www.perplexity.ai",
    enabled: false,
    order: 2,
    source: "system",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "maps_google",
    title: "Google Карты",
    queryUrl: "https://www.google.com/maps/search/{query}",
    homeUrl: "https://maps.google.com",
    enabled: false,
    order: 3,
    source: "system",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "maps_yandex",
    title: "Яндекс Карты",
    queryUrl: "https://yandex.ru/maps/?text={query}",
    homeUrl: "https://maps.yandex.ru",
    enabled: false,
    order: 4,
    source: "system",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "whois",
    title: "Whois (Reg.ru)",
    queryUrl: "https://www.reg.ru/whois/?dname={query}",
    homeUrl: "https://www.reg.ru/whois/",
    enabled: false,
    order: 5,
    source: "system",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "analyze",
    title: "Анализ (Be1)",
    queryUrl: "https://be1.ru/stat/{query}",
    homeUrl: "https://be1.ru",
    enabled: false,
    order: 6,
    source: "system",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "ozon",
    title: "Ozon",
    queryUrl: "https://www.ozon.ru/search/?text={query}",
    homeUrl: "https://ozon.ru",
    enabled: false,
    order: 7,
    source: "system",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "wb",
    title: "Wildberries",
    queryUrl: "https://www.wildberries.ru/catalog/0/search.aspx?search={query}",
    homeUrl: "https://wildberries.ru",
    enabled: false,
    order: 8,
    source: "system",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "avito",
    title: "Avito",
    queryUrl: "https://www.avito.ru/rossiya?q={query}",
    homeUrl: "https://avito.ru",
    enabled: false,
    order: 9,
    source: "system",
    createdAt: now,
    updatedAt: now
  },
  {
    id: "youtube",
    title: "YouTube",
    queryUrl: "https://www.youtube.com/results?search_query={query}",
    homeUrl: "https://youtube.com",
    enabled: false,
    order: 10,
    source: "system",
    createdAt: now,
    updatedAt: now
  }
];
