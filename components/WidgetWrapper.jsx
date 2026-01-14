import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export default function WidgetWrapper({ item, t, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 999 : 1,
  };

  const renderWidgetContent = () => {
    switch (item.type) {
      case 'widget-weather':
        return (
          <div className="widget-content weather-widget">
            <span className="temp">+22°C</span>
            <span className="city">{item.config?.city || 'Москва'}</span>
            <span className="icon">☀️</span>
          </div>
        );
      case 'widget-quote':
        return (
          <div className="widget-content quote-widget">
            <p>«Простота — залог надежности»</p>
          </div>
        );
      case 'widget-html':
        return <div dangerouslySetInnerHTML={{ __html: item.config?.html || '<em>HTML</em>' }} />;
      default:
        return <div>Unknown Widget</div>;
    }
  };

  return (
    <div ref={setNodeRef} style={style} className="card widget-card">
      <div className="card-header widget-header" {...attributes} {...listeners}>
        <span>{item.title}</span>
        <div className="widget-actions">
           <button className="del-btn" onClick={() => onDelete(item.id)}>×</button>
        </div>
      </div>
      {renderWidgetContent()}
    </div>
  );
}