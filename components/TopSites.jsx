import React from 'react';

export default function TopSites({ sites, currentTab, setCurrentTab, onAdd, onEdit, onDelete }) {
  const tabs = ['Нейросети', 'Магазины', 'Медиа', 'Разное'];

  return (
    <div className="tabs-container">
      {/* Переключатель вкладок */}
      <div className="tabs-header">
        {tabs.map(t => (
          <button 
            key={t} 
            onClick={() => setCurrentTab(t)} 
            className={currentTab === t ? 'active' : ''}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Контент вкладки (плитки) */}
      <div className="tabs-content">
        {sites.filter(s => s.cat === currentTab).map(site => (
          <div key={site.id} className="top-site-wrapper">
            <a href={site.url} target="_blank" rel="noreferrer" className="top-site-card card">
              <span className="top-site-img">{site.img || '🌐'}</span>
              <span className="top-site-name">{site.name}</span>
            </a>
            {/* Кнопки управления плиткой */}
            <div className="top-site-actions">
              <button onClick={() => onEdit(site.id)}>✏️</button>
              <button onClick={() => onDelete(site.id)}>×</button>
            </div>
          </div>
        ))}
        {/* Кнопка добавления новой плитки */}
        <button className="add-site-card" onClick={() => onAdd(currentTab)}>+</button>
      </div>
    </div>
  );
}