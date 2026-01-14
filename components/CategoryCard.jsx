import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export default function CategoryCard({ cat, toggleOpen, updateColor, onAdd, onEdit, onDelete, onRenameCat, onDeleteCat }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: cat.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 999 : 'auto', // ТЕПЕРЬ В КАВЫЧКАХ - ОШИБКА ИСПРАВЛЕНА
  };

  const stopDrag = (e, action) => {
    e.stopPropagation();
    action();
  };

  return (
    <div ref={setNodeRef} style={style} className="card">
      {/* Теперь заголовок — это зона захвата для перетаскивания */}
      <div 
        className="card-header" 
        style={{ borderBottom: `4px solid ${cat.color}`, cursor: 'grab' }}
        {...attributes} 
        {...listeners}
      >
        <div 
          className="card-header-title"
          onClick={(e) => stopDrag(e, () => toggleOpen(cat.id))}
        >
          <span>{cat.emoji || '📁'}</span>
          <span style={{flex: 1, paddingLeft: '8px'}}>{cat.title}</span>
          <span style={{fontSize: '10px'}}>{cat.isOpen ? '▲' : '▼'}</span>
        </div>

        <div className="card-header-actions">
          {/* Кнопки теперь работают корректно и не мешают перетаскиванию */}
          <button onClick={(e) => stopDrag(e, () => onRenameCat(cat.id, cat.title, cat.emoji))} title="Настроить">✏️</button>
          {!cat.isProject && (
            <button onClick={(e) => stopDrag(e, () => onDeleteCat(cat.id))} title="Удалить">🗑️</button>
          )}
          <input 
            type="color" 
            value={cat.color} 
            onClick={(e) => e.stopPropagation()} 
            onChange={e => updateColor(cat.id, e.target.value)} 
          />
        </div>
      </div>

      {cat.isOpen && (
        <div className="links-list">
          {cat.links.map((link, idx) => (
            <div key={idx} className="link-wrapper">
              <img src={`https://www.google.com/s2/favicons?domain=${link.url}`} alt="" className="favicon" />
              <div className="link-info">
                <a href={link.url} target="_blank" rel="noreferrer" className="link-item">{link.name}</a>
                {cat.isProject && link.adminUrl && (
                  <a href={link.adminUrl} target="_blank" rel="noreferrer" className="admin-link" title="Админка"> [A]</a>
                )}
              </div>
              <div className="link-actions">
                <button onClick={() => onEdit(cat.id, idx)}>✏️</button>
                <button onClick={() => onDelete(cat.id, idx)}>×</button>
              </div>
            </div>
          ))}
          <button className="add-link-btn" onClick={() => onAdd(cat.id)}>+ Добавить ссылку</button>
        </div>
      )}
    </div>
  );
}