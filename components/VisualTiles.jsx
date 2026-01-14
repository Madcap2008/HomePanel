import React, { useRef, useState, useEffect } from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, rectSortingStrategy, horizontalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { getImageByType, checkImageAvailability } from '../utils/imageService';

// Компонент одной плитки
function SortableTile({ site, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ 
    id: site.id 
  });
  
  const [isClick, setIsClick] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const dragStartTime = useRef(0);
  const dragStartPos = useRef({ x: 0, y: 0 });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    zIndex: isDragging ? 100 : 1,
    '--tile-bg': site.bgColor && site.bgColor !== 'transparent' ? site.bgColor : 'transparent'
  };

  // Загружаем изображение при изменении типа или URL
  useEffect(() => {
    const loadImage = async () => {
      console.log('Загрузка изображения для плитки:', site.name, 'тип:', site.imageType);
      
      if (!site.imageType || site.imageType === 'emoji') {
        console.log('Тип emoji или не указан, изображение не нужно');
        setImageUrl('');
        setHasError(false);
        return;
      }

      if (site.imageType === 'custom' && site.customImg) {
        console.log('Пользовательское изображение:', site.customImg);
        setImageUrl(site.customImg);
        setHasError(false);
        return;
      }

      setIsLoading(true);
      setHasError(false);
      setImageUrl(''); // Сбрасываем предыдущее изображение
      
      try {
        let url = null;
        
        // Получаем URL изображения по типу
        if (site.imageType && site.imageType !== 'custom' && site.imageType !== 'emoji') {
          url = await getImageByType(site.url, site.imageType);
          console.log('Получен URL изображения:', url);
        }
        
        if (url) {
          // Для скриншотов используем прямое обращение (они обычно доступны)
          if (site.imageType.includes('screenshot')) {
            setImageUrl(url);
            console.log('Скриншот установлен:', url);
          } else {
            // Для других типов проверяем доступность
            const isAvailable = await checkImageAvailability(url);
            if (isAvailable) {
              setImageUrl(url);
              console.log('Изображение доступно:', url);
            } else {
              console.warn('Изображение недоступно:', url);
              setHasError(true);
              setImageUrl('');
            }
          }
        } else {
          console.log('URL изображения не получен');
          setHasError(true);
          setImageUrl('');
        }
      } catch (error) {
        console.error('Ошибка при загрузке изображения:', error);
        setHasError(true);
        setImageUrl('');
      } finally {
        setIsLoading(false);
      }
    };

    loadImage();
  }, [site.imageType, site.url, site.customImg, site.name]);

  // Обработчик начала взаимодействия
  const handleMouseDown = (e) => {
    dragStartTime.current = Date.now();
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    setIsClick(true);
    
    if (listeners?.onMouseDown) {
      listeners.onMouseDown(e);
    }
  };

  // Обработчик окончания взаимодействия
  const handleMouseUp = (e) => {
    const dragDuration = Date.now() - dragStartTime.current;
    const dragDistance = Math.sqrt(
      Math.pow(e.clientX - dragStartPos.current.x, 2) +
      Math.pow(e.clientY - dragStartPos.current.y, 2)
    );

    if (dragDuration < 200 && dragDistance < 5 && isClick && !isDragging) {
      window.open(site.url, '_blank', 'noopener,noreferrer');
    }
    
    setIsClick(true);
  };

  const handleDragStart = () => {
    setIsClick(false);
  };

  // Логика рендеринга содержимого
  const renderTileContent = () => {
    console.log('Рендер плитки:', site.name, 'imageType:', site.imageType, 'imageUrl:', imageUrl, 'hasError:', hasError);
    
    // 1. Эмодзи
    if (site.imageType === 'emoji' || !site.imageType || hasError || !imageUrl) {
      console.log('Показываем эмодзи');
      return <span className="top-site-emoji">{site.img || '🌐'}</span>;
    }

    // 2. Изображения
    console.log('Показываем изображение:', imageUrl);
    
    let className = 'top-site-img-bg';
    
    // Добавляем класс в зависимости от типа изображения
    if (site.imageType.includes('favicon')) {
      className += ' favicon-type';
    } else if (site.imageType.includes('screenshot')) {
      className += ' screenshot-type';
    } else if (site.imageType === 'logo') {
      className += ' logo-type';
    } else if (site.imageType === 'custom') {
      className += ' custom-type';
    }

    return (
      <>
        <div 
          className={className} 
          style={{ 
            backgroundImage: `url("${imageUrl}")`,
            opacity: isLoading ? 0.5 : 1
          }} 
          onError={() => {
            console.error('Ошибка загрузки изображения:', imageUrl);
            setHasError(true);
          }}
        />
        {isLoading && (
          <div className="image-loading">
            <div className="loading-spinner"></div>
          </div>
        )}
      </>
    );
  };

  return (
    <div ref={setNodeRef} style={style} className="top-site-wrapper">
      <div 
        className="top-site-card card"
        {...attributes}
        {...listeners}
        style={{ 
          cursor: isDragging ? 'grabbing' : 'grab',
          position: 'relative',
          userSelect: 'none'
        }}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onDragStart={handleDragStart}
        title={`${site.name}\nКлик: открыть сайт\nПеретащить: изменить порядок`}
      >
        {renderTileContent()}
        <span className="top-site-name">{site.name}</span>
      </div>

      <div className="top-site-actions">
        <button onClick={(e) => { 
          e.preventDefault(); 
          e.stopPropagation(); 
          onEdit(site.id); 
        }} title="Редактировать">
          ✏️
        </button>
        <button onClick={(e) => { 
          e.preventDefault(); 
          e.stopPropagation(); 
          onDelete(site.id); 
        }} title="Удалить">
          🗑️
        </button>
      </div>
    </div>
  );
}

// Компонент вкладки
function SortableTab({ tab, isActive, onClick, onRename, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: tab });
  
  const style = { 
    transform: CSS.Transform.toString(transform), 
    transition 
  };

  const handleButtonClick = (e, action) => {
    e.stopPropagation();
    action();
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`tab-item ${isActive ? 'active' : ''}`}
      {...attributes}
      {...listeners}
      onClick={onClick}
      style={{ cursor: 'grab', userSelect: 'none' }}
    >
      <span className="tab-text">{tab}</span>
      
      <div className="tab-actions">
        <button 
          onMouseDown={(e) => e.stopPropagation()} 
          onClick={(e) => handleButtonClick(e, () => onRename(tab))} 
          title="Переименовать"
        >
          ✏️
        </button>
        <button 
          onMouseDown={(e) => e.stopPropagation()} 
          onClick={(e) => handleButtonClick(e, () => onDelete(tab))} 
          title="Удалить"
        >
          ×
        </button>
      </div>
    </div>
  );
}

export default function VisualTiles({ 
  sites, setSites, tabs, setTabs, currentTab, setCurrentTab, 
  onAdd, onEdit, onDelete, onAddTab, onRenameTab, onDeleteTab 
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { 
      activationConstraint: { 
        distance: 5,
        delay: 150,
      } 
    })
  );

  const onDragTabEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = tabs.indexOf(active.id);
      const newIndex = tabs.indexOf(over.id);
      setTabs(arrayMove(tabs, oldIndex, newIndex));
    }
  };

  const onDragTileEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sites.findIndex(s => s.id === active.id);
      const newIndex = sites.findIndex(s => s.id === over.id);
      setSites(arrayMove(sites, oldIndex, newIndex));
    }
  };

  const filteredSites = sites.filter(s => s.cat === currentTab);

  return (
    <div className="tabs-container">
      <div className="tabs-sortable-container">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragTabEnd}>
          <SortableContext items={tabs} strategy={horizontalListSortingStrategy}>
            {tabs.map(tab => (
              <SortableTab 
                key={tab} 
                tab={tab} 
                isActive={currentTab === tab} 
                onClick={() => setCurrentTab(tab)} 
                onRename={onRenameTab} 
                onDelete={onDeleteTab} 
              />
            ))}
          </SortableContext>
        </DndContext>
        <button className="add-tab-btn" onClick={onAddTab} title="Добавить вкладку">+</button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragTileEnd}>
        <div className="visual-tiles-grid">
          <SortableContext items={filteredSites.map(s => s.id)} strategy={rectSortingStrategy}>
            {filteredSites.map(site => (
              <SortableTile 
                key={site.id} 
                site={site} 
                onEdit={onEdit} 
                onDelete={onDelete} 
              />
            ))}
          </SortableContext>
          
          <button className="add-visual-tile-btn" onClick={() => onAdd(currentTab)} title="Добавить плитку">
            <span>+</span>
          </button>
        </div>
      </DndContext>
    </div>
  );
}