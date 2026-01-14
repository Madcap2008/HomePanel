import React, { useState, useEffect } from 'react';

// Пресеты градиентов для вдохновения
const GRADIENTS = [
  { name: 'Deep Space', value: 'radial-gradient(circle at top right, #1e293b, #0f172a)' },
  { name: 'Cyberpunk', value: 'linear-gradient(135deg, #2a0845 0%, #6441A5 100%)' },
  { name: 'Sunset', value: 'linear-gradient(to right, #fa709a 0%, #fee140 100%)' },
  { name: 'Ocean', value: 'linear-gradient(to top, #1e3c72 0%, #2a5298 100%)' },
  { name: 'Forest', value: 'linear-gradient(to top, #134e5e 0%, #71b280 100%)' }
];

// Зоны для настройки типографики
const TYPO_TARGETS = [
  { id: 'global', label: '🌐 Общий шрифт' },
  { id: 'search', label: '🔍 Поисковая строка' },
  { id: 'headers', label: '📑 Заголовки блоков' },
  { id: 'tiles', label: '🧊 Подписи плиток' }
];

export default function DesignSettings() {
  // --- Состояние фона ---
  const [bgType, setBgType] = useState('gradient'); // 'color', 'gradient', 'image'
  const [bgValue, setBgValue] = useState(GRADIENTS[0].value);

  // --- Состояние шрифтов ---
  const [selectedTarget, setSelectedTarget] = useState('global');
  const [typoSettings, setTypoSettings] = useState({
    global: { size: 16, family: 'Inter', color: '#e2e8f0', bold: false, italic: false, shadow: false },
    search: { size: 18, family: 'Inter', color: '#ffffff', bold: false, italic: false, shadow: false },
    headers: { size: 16, family: 'Inter', color: '#e2e8f0', bold: true, italic: false, shadow: false },
    tiles: { size: 12, family: 'Inter', color: '#ffffff', bold: false, italic: false, shadow: true },
  });

  // Загружаем настройки при старте (или используем дефолтные)
  useEffect(() => {
    const savedTheme = JSON.parse(localStorage.getItem('hp_theme_design'));
    if (savedTheme) {
      setBgType(savedTheme.bgType);
      setBgValue(savedTheme.bgValue);
      setTypoSettings(prev => ({ ...prev, ...savedTheme.typoSettings }));
    }
  }, []);

  // Применяем настройки к CSS переменным
  useEffect(() => {
    const root = document.documentElement;

    // Фон
    root.style.setProperty('--main-bg', bgValue);
    if (bgType === 'image') {
       root.style.setProperty('--bg-size', 'cover');
       root.style.setProperty('--bg-repeat', 'no-repeat');
    }

    // Шрифты
    Object.entries(typoSettings).forEach(([target, style]) => {
      const prefix = `--font-${target}`;
      root.style.setProperty(`${prefix}-size`, `${style.size}px`);
      root.style.setProperty(`${prefix}-family`, style.family);
      root.style.setProperty(`${prefix}-color`, style.color);
      root.style.setProperty(`${prefix}-weight`, style.bold ? '700' : '400');
      root.style.setProperty(`${prefix}-style`, style.italic ? 'italic' : 'normal');
      root.style.setProperty(`${prefix}-shadow`, style.shadow ? '0 2px 4px rgba(0,0,0,0.8)' : 'none');
    });

    // Сохраняем в LS
    localStorage.setItem('hp_theme_design', JSON.stringify({ bgType, bgValue, typoSettings }));
  }, [bgType, bgValue, typoSettings]);

  // Хендлер для изменения шрифтов
  const handleTypoChange = (field, value) => {
    setTypoSettings(prev => ({
      ...prev,
      [selectedTarget]: { ...prev[selectedTarget], [field]: value }
    }));
  };

  return (
    <div className="design-settings-container">
      
      {/* 1. Секция ФОНА */}
      <div className="setting-section">
        <h3>🎨 Фон страницы</h3>
        <div className="tabs-row">
          <button className={bgType === 'color' ? 'active' : ''} onClick={() => setBgType('color')}>Цвет</button>
          <button className={bgType === 'gradient' ? 'active' : ''} onClick={() => setBgType('gradient')}>Градиент</button>
          <button className={bgType === 'image' ? 'active' : ''} onClick={() => setBgType('image')}>Картинка</button>
        </div>

        <div className="setting-controls">
          {bgType === 'color' && (
            <input type="color" value={bgValue} onChange={(e) => setBgValue(e.target.value)} className="full-width-color" />
          )}

          {bgType === 'gradient' && (
            <div className="gradient-grid">
              {GRADIENTS.map(g => (
                <div 
                  key={g.name} 
                  className={`gradient-preview ${bgValue === g.value ? 'selected' : ''}`}
                  style={{ background: g.value }}
                  onClick={() => setBgValue(g.value)}
                  title={g.name}
                />
              ))}
            </div>
          )}

          {bgType === 'image' && (
            <div className="image-input-group">
              <input 
                type="text" 
                placeholder="Ссылка на картинку (URL)" 
                value={bgValue.includes('url') ? bgValue.replace('url("', '').replace('")', '') : ''}
                onChange={(e) => setBgValue(`url("${e.target.value}")`)} 
              />
              <p className="hint">Совет: Используй Unsplash или прямые ссылки.</p>
            </div>
          )}
        </div>
      </div>

      <hr className="divider" />

      {/* 2. Секция ТИПОГРАФИКИ */}
      <div className="setting-section">
        <h3>🔤 Шрифты и Текст</h3>
        
        {/* Выбор элемента для настройки */}
        <div className="target-selector">
          <label>Что настраиваем:</label>
          <select value={selectedTarget} onChange={(e) => setSelectedTarget(e.target.value)}>
            {TYPO_TARGETS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </div>

        {/* Контролы для выбранного элемента */}
        <div className="typo-controls">
          <div className="control-row">
            <label>Шрифт:</label>
            <select 
              value={typoSettings[selectedTarget].family} 
              onChange={(e) => handleTypoChange('family', e.target.value)}
            >
              <option value="Inter">Inter (Стандарт)</option>
              <option value="'Courier New', monospace">Courier (Код)</option>
              <option value="'Georgia', serif">Georgia (Классика)</option>
              <option value="'Arial Black', sans-serif">Arial Black (Жирный)</option>
              <option value="system-ui">System UI</option>
            </select>
          </div>

          <div className="control-row">
            <label>Размер:</label>
            <input 
              type="range" min="10" max="40" 
              value={typoSettings[selectedTarget].size} 
              onChange={(e) => handleTypoChange('size', Number(e.target.value))} 
            />
            <span>{typoSettings[selectedTarget].size}px</span>
          </div>

          <div className="control-row">
            <label>Цвет:</label>
            <input 
              type="color" 
              value={typoSettings[selectedTarget].color} 
              onChange={(e) => handleTypoChange('color', e.target.value)} 
            />
          </div>

          <div className="checkbox-group">
            <label>
              <input 
                type="checkbox" 
                checked={typoSettings[selectedTarget].bold} 
                onChange={(e) => handleTypoChange('bold', e.target.checked)} 
              /> 
              Bold
            </label>
            <label>
              <input 
                type="checkbox" 
                checked={typoSettings[selectedTarget].italic} 
                onChange={(e) => handleTypoChange('italic', e.target.checked)} 
              /> 
              Italic
            </label>
            <label>
              <input 
                type="checkbox" 
                checked={typoSettings[selectedTarget].shadow} 
                onChange={(e) => handleTypoChange('shadow', e.target.checked)} 
              /> 
              Тень
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}