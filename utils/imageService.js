/**
 * Сервис для получения качественных изображений для плиток
 */

// Кэш в памяти для ускорения повторных запросов
const imageCache = new Map();
const CACHE_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 дней

/**
 * Получает лучшие изображения с сайта
 * @param {string} url - URL сайта
 * @returns {Promise<Array>} Массив объектов с изображениями
 */
export async function getSiteImages(url) {
  const cacheKey = `site-images:${url}`;
  const cached = getFromCache(cacheKey);
  if (cached) {
    console.log('Изображения из кэша:', cached);
    return cached;
  }

  try {
    console.log('Начинаем поиск изображений для:', url);
    
    // Пробуем несколько источников параллельно
    const sources = [
      getFaviconsFromAPI(url),
      getScreenshotServices(url),
      getOpenGraphImages(url)
    ];

    const results = await Promise.allSettled(sources);
    const images = [];

    // Собираем все изображения из всех источников
    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) {
        if (Array.isArray(result.value)) {
          images.push(...result.value);
        } else if (result.value.url) {
          images.push(result.value);
        }
      }
    }

    // Убираем дубликаты по URL
    const uniqueImages = images.filter((img, index, self) =>
      index === self.findIndex((t) => t.url === img.url)
    );
    
    console.log('Найдено изображений:', uniqueImages.length);
    
    // Сохраняем в кэш
    saveToCache(cacheKey, uniqueImages);
    
    return uniqueImages;
  } catch (error) {
    console.error('Ошибка при поиске изображений:', error);
    return [];
  }
}

/**
 * Получает фавиконки через Favicon API
 */
async function getFaviconsFromAPI(url) {
  try {
    const domain = getDomain(url);
    console.log('Ищем фавиконки для домена:', domain);
    
    const sources = [
      // Google Favicon API
      {
        url: `https://www.google.com/s2/favicons?domain=${domain}&sz=256`,
        type: 'favicon',
        source: 'google',
        size: '256x256'
      },
      // DuckDuckGo Favicon API
      {
        url: `https://icons.duckduckgo.com/ip3/${domain}.ico`,
        type: 'favicon',
        source: 'duckduckgo',
        size: '32x32'
      }
    ];

    // Проверяем, какие URL рабочие
    const validSources = [];
    for (const source of sources) {
      try {
        // Используем cors-anywhere прокси для проверки доступности
        const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(source.url)}`;
        const response = await fetch(proxyUrl, { method: 'HEAD' });
        if (response.ok) {
          validSources.push({
            ...source,
            url: source.url // Используем оригинальный URL, не прокси
          });
        }
      } catch (e) {
        continue;
      }
    }

    console.log('Доступные фавиконки:', validSources.length);
    return validSources;
  } catch (error) {
    console.error('Ошибка при получении фавиконок:', error);
    return [];
  }
}

/**
 * Получает скриншоты через рабочие сервисы
 */
async function getScreenshotServices(url) {
  try {
    console.log('Ищем скриншоты для:', url);
    
    const services = [
      // WordPress MShots (рабочий)
      {
        url: `https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=400&h=300`,
        type: 'screenshot',
        source: 'wordpress-mshots',
        size: '400x300'
      },
      // Microlink Screenshot (изначальный сервис)
      {
        url: `https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&embed=screenshot.url`,
        type: 'screenshot',
        source: 'microlink',
        size: '1024x768'
      },
      // PagePeeker (резервный)
      {
        url: `https://api.pagepeeker.com/v2/thumbs.php?size=l&url=${encodeURIComponent(url)}`,
        type: 'screenshot',
        source: 'pagepeeker',
        size: '200x150'
      }
    ];

    // Возвращаем все сервисы, пусть пользователь выбирает
    return services;
  } catch (error) {
    console.warn('Скриншоты не доступны:', error);
    return [];
  }
}

/**
 * Получает Open Graph изображения
 */
async function getOpenGraphImages(url) {
  try {
    console.log('Ищем Open Graph изображения для:', url);
    
    // Используем простой подход - пробуем стандартные пути к логотипам
    const domain = getDomain(url);
    
    const possibleLogos = [
      // Стандартные пути к логотипам
      `https://${domain}/logo.png`,
      `https://${domain}/logo.svg`,
      `https://${domain}/favicon.ico`,
      `https://${domain}/apple-touch-icon.png`,
      `https://${domain}/apple-touch-icon-precomposed.png`,
      `https://www.${domain}/logo.png`,
      `https://www.${domain}/logo.svg`,
      `https://www.${domain}/favicon.ico`
    ];
    
    const images = [];
    
    // Проверяем каждый возможный путь
    for (const logoUrl of possibleLogos) {
      try {
        const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(logoUrl)}`;
        const response = await fetch(proxyUrl, { method: 'HEAD' });
        if (response.ok) {
          images.push({
            url: logoUrl,
            type: 'logo',
            source: 'standard-path'
          });
        }
      } catch (e) {
        continue;
      }
    }
    
    return images;
  } catch (error) {
    console.warn('Open Graph изображения не найдены:', error);
    return [];
  }
}

/**
 * Получает URL изображения по типу
 */
export async function getImageByType(url, imageType) {
  console.log('getImageByType:', url, imageType);
  
  if (!url || imageType === 'emoji') {
    return null;
  }
  
  try {
    const domain = getDomain(url);
    
    switch (imageType) {
      case 'favicon':
        // Стандартная фавиконка от Google
        return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
        
      case 'favicon-large':
        // Увеличенная фавиконка
        return `https://www.google.com/s2/favicons?domain=${domain}&sz=256`;
        
      case 'screenshot':
        // Скриншот через WordPress MShots (рабочий)
        return `https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=320&h=240`;
        
      case 'screenshot-hq':
        // Скриншот через Microlink (изначальный)
        return `https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&embed=screenshot.url`;
        
      case 'logo':
        // Пробуем стандартные пути к логотипам
        return `https://${domain}/logo.png`;
        
      case 'custom':
        // Пользовательская картинка обрабатывается отдельно
        return null;
        
      default:
        return null;
    }
  } catch (error) {
    console.error('Ошибка при получении изображения:', error);
    return null;
  }
}

/**
 * Проверяет доступность изображения
 */
export async function checkImageAvailability(url) {
  if (!url) return false;
  
  try {
    // Пробуем через corsproxy
    const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    console.warn('Изображение недоступно:', url, error);
    return false;
  }
}

/**
 * Извлекает домен из URL
 */
function getDomain(url) {
  try {
    // Убедимся, что URL имеет протокол
    let urlToParse = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      urlToParse = 'https://' + url;
    }
    
    const urlObj = new URL(urlToParse);
    let hostname = urlObj.hostname;
    
    // Убираем www. если есть
    if (hostname.startsWith('www.')) {
      hostname = hostname.substring(4);
    }
    
    return hostname;
  } catch (error) {
    console.error('Ошибка при извлечении домена:', url, error);
    return url.replace(/^https?:\/\//, '').split('/')[0];
  }
}

/**
 * Кэширование в памяти
 */
function getFromCache(key) {
  const cached = imageCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
}

function saveToCache(key, data) {
  imageCache.set(key, {
    data,
    timestamp: Date.now()
  });
}