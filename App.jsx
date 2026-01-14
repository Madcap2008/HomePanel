import React, { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import CategoryCard from './components/CategoryCard';
import VisualTiles from './components/VisualTiles';
import SettingsModal from './components/SettingsModal';
import WidgetWrapper from './components/WidgetWrapper';
import { translations } from './config/translations';
import { defaultDashboardItems, defaultTopSites } from './initialData';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import { getSiteImages } from './utils/imageService';

export default function App() {
  const [config, setConfig] = useState(() => JSON.parse(localStorage.getItem('hp_config')) || { lang: 'ru', theme: 'dark', currentEngine: 'google' });
  const t = translations[config.lang] || translations.ru;
  const [topSites, setTopSites] = useState(() => JSON.parse(localStorage.getItem('hp_tops')) || defaultTopSites);
  const [tileTabs, setTileTabs] = useState(() => JSON.parse(localStorage.getItem('hp_tile_tabs')) || ['Нейросети', 'Магазины']);
  const [dashboardItems, setDashboardItems] = useState(() => JSON.parse(localStorage.getItem('hp_items')) || defaultDashboardItems);
  const [currentTab, setCurrentTab] = useState(tileTabs[0] || 'Общее');
  const [query, setQuery] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [modal, setModal] = useState({ show: false, type: 'link', catId: null, editId: null, deleteData: null });
  const [form, setForm] = useState({ 
    name: '', 
    url: '', 
    adminUrl: '', 
    bgColor: '#ffffff', 
    imageType: 'emoji', 
    cat: '', 
    img: '🌐', 
    customImg: '',
    availableImages: []
  });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  useEffect(() => { localStorage.setItem('hp_config', JSON.stringify(config)); }, [config]);
  useEffect(() => { localStorage.setItem('hp_items', JSON.stringify(dashboardItems)); }, [dashboardItems]);
  useEffect(() => { localStorage.setItem('hp_tops', JSON.stringify(topSites)); }, [topSites]);
  useEffect(() => { localStorage.setItem('hp_tile_tabs', JSON.stringify(tileTabs)); }, [tileTabs]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (modal.type === 'addTab' || modal.type === 'renameTab') {
      if (modal.type === 'addTab') {
        setTileTabs([...tileTabs, form.name]);
        setCurrentTab(form.name);
      } else {
        const oldName = modal.editId;
        setTileTabs(tileTabs.map(tn => tn === oldName ? form.name : tn));
        setTopSites(topSites.map(s => s.cat === oldName ? { ...s, cat: form.name } : s));
        if (currentTab === oldName) setCurrentTab(form.name);
      }
    } else if (modal.type === 'category') {
      if (modal.editId) {
        setDashboardItems(dashboardItems.map(i => i.id === modal.editId ? { ...i, title: form.name, emoji: form.img } : i));
      } else {
        const newCat = { id: 'cat_' + Date.now(), type: form.adminUrl === 'true' ? 'links-project' : 'links-simple', title: form.name, emoji: form.img || '📁', color: '#3b82f6', isOpen: true, links: [] };
        setDashboardItems([...dashboardItems, newCat]);
      }
    } else if (modal.type === 'link') {
      let url = form.url.trim(); if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
      let admin = form.adminUrl?.trim(); if (admin && !/^https?:\/\//i.test(admin)) admin = 'https://' + admin;
      setDashboardItems(prev => prev.map(item => {
        if (item.id === modal.catId) {
          const links = [...(item.links || [])];
          if (modal.editId !== null && modal.editId !== undefined) links[modal.editId] = { name: form.name, url, adminUrl: admin };
          else links.push({ name: form.name, url, adminUrl: admin });
          return { ...item, links };
        }
        return item;
      }));
    } else if (modal.type === 'topSite') {
      let url = form.url.trim(); if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
      const tileData = { 
        ...form, 
        url, 
        id: modal.editId || Date.now(),
        bgColor: form.bgColor === 'transparent' ? 'transparent' : form.bgColor,
        customImg: form.imageType === 'custom' ? form.customImg : ''
      };
      if (modal.editId) setTopSites(topSites.map(s => s.id === modal.editId ? tileData : s));
      else setTopSites([...topSites, tileData]);
    }
    setModal({ show: false });
  };

  const triggerDelete = (type, id, extra = null) => setModal({ show: true, type: 'confirm-delete', deleteData: { type, id, extra } });
  const confirmDelete = () => {
    const { type, id, extra } = modal.deleteData;
    if (type === 'tab') { setTileTabs(tileTabs.filter(t => t !== id)); setTopSites(topSites.filter(s => s.cat !== id)); }
    else if (type === 'item') setDashboardItems(dashboardItems.filter(i => i.id !== id));
    else if (type === 'link') setDashboardItems(dashboardItems.map(i => i.id === id ? { ...i, links: i.links.filter((_, idx) => idx !== extra) } : i));
    else if (type === 'topSite') setTopSites(topSites.filter(s => s.id !== id));
    setModal({ show: false });
  };

  const handleFindImages = async () => {
    if (!form.url) return;
    
    try {
      alert('Начинаем поиск изображений... Это может занять несколько секунд.');
      
      const images = await getSiteImages(form.url);
      if (images.length > 0) {
        setForm(prev => ({ ...prev, availableImages: images }));
        setModal({ 
          show: true, 
          type: 'imageSelector', 
          editId: modal.editId,
          catId: modal.catId 
        });
      } else {
        alert('Изображения не найдены. Возможно, сайт недоступен или заблокировал запрос. Попробуйте другой URL или тип изображения.');
      }
    } catch (error) {
      console.error('Error loading images:', error);
      alert('Ошибка при поиске изображений. Проверьте консоль для подробностей.');
    }
  };

  return (
    <div className="dashboard-container">
      <div className="top-right-actions">
        <button className="icon-btn" onClick={() => window.open('chrome://history')}>📜</button>
        <button className="icon-btn" onClick={() => setIsSettingsOpen(true)}>⚙️</button>
      </div>

      <SearchBar query={query} setQuery={setQuery} currentEngine={config.currentEngine} setCurrentEngine={(v) => setConfig({...config, currentEngine: v})} t={t} />

      <VisualTiles 
        sites={topSites} setSites={setTopSites} tabs={tileTabs} setTabs={setTileTabs} currentTab={currentTab} setCurrentTab={setCurrentTab}
        onAddTab={() => { setForm({name:''}); setModal({show:true, type:'addTab'}); }}
        onRenameTab={(old) => { setForm({name:old}); setModal({show:true, type:'renameTab', editId:old}); }}
        onDeleteTab={(name) => triggerDelete('tab', name)}
        onAdd={(cat) => { 
          setForm({
            name:'', 
            url:'', 
            cat, 
            imageType:'emoji', 
            img:'🌐', 
            bgColor:'#ffffff',
            customImg: '',
            availableImages: []
          }); 
          setModal({show:true, type:'topSite', editId:null}); 
        }}
        onEdit={(id) => { 
          const site = topSites.find(s => s.id === id);
          setForm({
            ...site,
            cat: site.cat || currentTab,
            availableImages: []
          }); 
          setModal({show:true, type:'topSite', editId:id}); 
        }}
        onDelete={(id) => triggerDelete('topSite', id)}
      />

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={(e) => {
        if (e.over && e.active.id !== e.over.id) {
          const oldIdx = dashboardItems.findIndex(i => i.id === e.active.id);
          const newIdx = dashboardItems.findIndex(i => i.id === e.over.id);
          setDashboardItems(arrayMove(dashboardItems, oldIdx, newIdx));
        }
      }}>
        <div className="category-grid">
          <SortableContext items={dashboardItems.map(i => i.id)} strategy={rectSortingStrategy}>
            {dashboardItems.map(item => (
              item.type.startsWith('links') ? (
                <CategoryCard key={item.id} cat={item} 
                  toggleOpen={(id) => setDashboardItems(dashboardItems.map(i => i.id === id ? {...i, isOpen: !i.isOpen} : i))}
                  onAdd={(id) => { setForm({name:'', url:'', adminUrl:''}); setModal({show:true, type:'link', catId:id}); }}
                  onEdit={(catId, idx) => { setForm(dashboardItems.find(i => i.id === catId).links[idx]); setModal({show:true, type:'link', catId, editId:idx}); }}
                  onDelete={(catId, idx) => triggerDelete('link', catId, idx)}
                  onRenameCat={(id, title, emoji) => { setForm({name:title, img:emoji}); setModal({show:true, type:'category', editId:id}); }}
                  onDeleteCat={(id) => triggerDelete('item', id)}
                  updateColor={(id, col) => setDashboardItems(dashboardItems.map(i => i.id === id ? {...i, color: col} : i))}
                />
              ) : (
                <WidgetWrapper key={item.id} item={item} t={t} onDelete={(id) => triggerDelete('item', id)} />
              )
            ))}
          </SortableContext>
          <button className="add-category-block-btn" onClick={() => { setForm({name:'', img:'📁', adminUrl: ''}); setModal({show:true, type:'category', editId: null}); }}>{t.addBlock || '+ Блок'}</button>
        </div>
      </DndContext>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} config={config} setConfig={setConfig} t={t} />

      {modal.show && (
        <div className="modal-overlay">
          <div className="modal-content glass">
            {modal.type === 'confirm-delete' ? (
              <div className="confirm-box">
                <h3>{t.confirmDelete || 'Удалить?'}</h3>
                <div className="modal-buttons">
                  <button onClick={confirmDelete} className="save-btn delete">Да</button>
                  <button onClick={() => setModal({show:false})} className="cancel-btn">Нет</button>
                </div>
              </div>
            ) : modal.type === 'imageSelector' ? (
              <div className="image-selector-modal">
                <h3>Выберите изображение для плитки</h3>
                <p style={{ color: 'var(--text-dim)', fontSize: '14px', marginBottom: '20px' }}>
                  Найдено изображений: {form.availableImages.length}
                </p>
                <div className="image-grid">
                  {form.availableImages.map((image, index) => (
                    <div 
                      key={index}
                      className="image-option"
                      onClick={() => {
                        let imageType = 'custom';
                        if (image.type === 'favicon' || image.source === 'favicon' || image.source === 'google' || image.source === 'duckduckgo') {
                          imageType = 'favicon-large';
                        } else if (image.type === 'screenshot') {
                          imageType = image.source === 'wordpress-mshots' ? 'screenshot' : 'screenshot-hq';
                        }
                        
                        setForm(prev => ({
                          ...prev,
                          imageType,
                          customImg: image.url
                        }));
                        setModal({ 
                          show: true, 
                          type: 'topSite', 
                          editId: modal.editId,
                          catId: modal.catId 
                        });
                      }}
                    >
                      <div 
                        className="image-preview"
                        style={{ backgroundImage: `url(${image.url})` }}
                      />
                      <div className="image-info">
                        <small>{image.source || image.type || 'изображение'}</small>
                        {image.size && <br />}
                        {image.size && <small>{image.size}</small>}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="modal-buttons">
                  <button 
                    onClick={() => setModal({ 
                      show: true, 
                      type: 'topSite', 
                      editId: modal.editId,
                      catId: modal.catId 
                    })} 
                    className="cancel-btn"
                  >
                    Назад к настройкам
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <h3>
                  {modal.type === 'category' ? 'Блок' : 
                   modal.type === 'topSite' ? 'Визуальная плитка' : 
                   modal.type === 'link' ? 'Ссылка' : 
                   modal.type === 'addTab' ? 'Новая вкладка' :
                   modal.type === 'renameTab' ? 'Переименовать вкладку' : 'Настройка'}
                </h3>
                
                <label>Название</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required autoFocus />
                
                {modal.type === 'category' && (
                  <label>
                    <input 
                      type="checkbox" 
                      checked={form.adminUrl === 'true'} 
                      onChange={e => setForm({...form, adminUrl: e.target.checked ? 'true' : ''})} 
                    /> 
                    С админкой?
                  </label>
                )}
                
                {(modal.type === 'link' || modal.type === 'topSite') && (
                  <>
                    <label>URL</label>
                    <input value={form.url} onChange={e => setForm({...form, url: e.target.value})} required placeholder="https://example.com" />
                  </>
                )}
                
                {modal.type === 'link' && dashboardItems.find(i => i.id === modal.catId)?.type === 'links-project' && (
                  <>
                    <label>Admin URL</label>
                    <input value={form.adminUrl} onChange={e => setForm({...form, adminUrl: e.target.value})} placeholder="https://admin.example.com" />
                  </>
                )}
                
                {modal.type === 'topSite' && (
                  <>
                    <label>Категория (вкладка)</label>
                    <select 
                      value={form.cat} 
                      onChange={e => setForm({...form, cat: e.target.value})}
                    >
                      {tileTabs.map(tab => (
                        <option key={tab} value={tab}>{tab}</option>
                      ))}
                    </select>
                    
                    <label>Тип изображения</label>
                    <select 
                      value={form.imageType} 
                      onChange={e => setForm({...form, imageType: e.target.value, img: e.target.value === 'emoji' ? '🌐' : form.img})}
                    >
                      <option value="emoji">Эмодзи</option>
                      <option value="favicon">Фавиконка (стандартная 64px)</option>
                      <option value="favicon-large">Фавиконка (большая 256px)</option>
                      <option value="screenshot">Скриншот (WordPress MShots)</option>
                      <option value="screenshot-hq">Скриншот (Microlink)</option>
                      <option value="custom">Ссылка на картинку</option>
                    </select>
                    
                    {form.imageType === 'emoji' && (
                      <>
                        <label>Эмодзи</label>
                        <input value={form.img} onChange={e => setForm({...form, img: e.target.value})} placeholder="Введите эмодзи" />
                        <small style={{color: '#94a3b8', fontSize: '12px'}}>Например: 🌐, 🏠, 🔍</small>
                      </>
                    )}
                    
                    {form.imageType === 'custom' && (
                      <>
                        <label>URL картинки</label>
                        <input 
                          value={form.customImg} 
                          onChange={e => setForm({...form, customImg: e.target.value})} 
                          placeholder="https://example.com/image.png"
                        />
                        <small style={{color: '#94a3b8', fontSize: '12px'}}>Укажите прямую ссылку на изображение</small>
                      </>
                    )}
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '5px' }}>
                      <label style={{ marginBottom: 0, flex: 1 }}>
                        <input 
                          type="checkbox" 
                          checked={form.bgColor === 'transparent'} 
                          onChange={e => setForm({...form, bgColor: e.target.checked ? 'transparent' : '#ffffff'})} 
                        /> 
                        Прозрачный фон
                      </label>
                      
                      {form.bgColor !== 'transparent' && (
                        <input 
                          type="color" 
                          value={form.bgColor === 'transparent' ? '#ffffff' : form.bgColor} 
                          onChange={e => setForm({...form, bgColor: e.target.value})} 
                          style={{ width: '40px', height: '40px', padding: '5px' }}
                          title="Выберите цвет фона"
                        />
                      )}
                    </div>
                    
                    {form.bgColor !== 'transparent' && (
                      <div style={{ display: 'flex', gap: '5px', marginTop: '5px', flexWrap: 'wrap' }}>
                        <button 
                          type="button"
                          onClick={() => setForm({...form, bgColor: '#ffffff'})}
                          style={{ 
                            padding: '5px 10px', 
                            fontSize: '12px', 
                            background: '#ffffff', 
                            color: '#000', 
                            border: '1px solid #ccc', 
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Белый
                        </button>
                        <button 
                          type="button"
                          onClick={() => setForm({...form, bgColor: '#1e293b'})}
                          style={{ 
                            padding: '5px 10px', 
                            fontSize: '12px', 
                            background: '#1e293b', 
                            color: '#fff', 
                            border: '1px solid #1e293b', 
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Темный
                        </button>
                        <button 
                          type="button"
                          onClick={() => setForm({...form, bgColor: '#f8fafc'})}
                          style={{ 
                            padding: '5px 10px', 
                            fontSize: '12px', 
                            background: '#f8fafc', 
                            color: '#000', 
                            border: '1px solid #ccc', 
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Светлый
                        </button>
                        <button 
                          type="button"
                          onClick={() => setForm({...form, bgColor: '#3b82f6'})}
                          style={{ 
                            padding: '5px 10px', 
                            fontSize: '12px', 
                            background: '#3b82f6', 
                            color: '#fff', 
                            border: '1px solid #3b82f6', 
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Синий
                        </button>
                      </div>
                    )}
                    
                    {form.url && (
                      <button 
                        type="button"
                        onClick={handleFindImages}
                        style={{ 
                          marginTop: '15px', 
                          padding: '10px 15px', 
                          background: 'rgba(59, 130, 246, 0.1)', 
                          border: '1px solid rgba(59, 130, 246, 0.3)', 
                          borderRadius: '8px',
                          color: 'var(--primary)',
                          cursor: 'pointer',
                          transition: '0.2s',
                          width: '100%'
                        }}
                        onMouseOver={e => e.target.style.background = 'rgba(59, 130, 246, 0.2)'}
                        onMouseOut={e => e.target.style.background = 'rgba(59, 130, 246, 0.1)'}
                      >
                        🔍 Найти изображения с сайта
                      </button>
                    )}
                    
                    {form.imageType && form.imageType !== 'emoji' && form.imageType !== 'custom' && (
                      <div style={{ 
                        marginTop: '10px', 
                        padding: '10px', 
                        background: 'rgba(0,0,0,0.2)', 
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#94a3b8'
                      }}>
                        <strong>Информация:</strong><br />
                        {form.imageType === 'favicon' && 'Стандартная фавиконка сайта (64x64) - Google'}
                        {form.imageType === 'favicon-large' && 'Увеличенная фавиконка сайта (256x256) - Google'}
                        {form.imageType === 'screenshot' && 'Скриншот главной страницы - WordPress MShots'}
                        {form.imageType === 'screenshot-hq' && 'Качественный скриншот - Microlink API'}
                      </div>
                    )}
                  </>
                )}
                
                <div className="modal-buttons">
                  <button type="submit" className="save-btn">ОК</button>
                  <button type="button" onClick={() => setModal({show:false})} className="cancel-btn">Отмена</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}