// src/components/settings/SettingsMenu.jsx

export default function SettingsMenu({ current, onSelect }) {
  const items = [
    { id: "general", label: "Основные" },
    { id: "design", label: "Дизайн" },
    { id: "search", label: "Поиск" },
    { id: "visual-links", label: "Визуальные ссылки" },
    { id: "text-links", label: "Текстовые блоки" },
    { id: "widgets", label: "Виджеты" },
    { id: "data", label: "Экспорт / импорт" },
    { id: "pro", label: "Pro-версия" }
  ];

  return (
    <div style={menu}>
      {items.map(item => (
        <div
          key={item.id}
          onClick={() => onSelect(item.id)}
          style={{
            ...menuItem,
            ...(current === item.id ? activeItem : {})
          }}
        >
          {item.label}
        </div>
      ))}
    </div>
  );
}

const menu = {
  width: 220,
  borderRight: "1px solid #ddd",
  paddingRight: 8
};

const menuItem = {
  padding: "10px 12px",
  cursor: "pointer",
  borderRadius: 6,
  marginBottom: 4
};

const activeItem = {
  background: "#f0f0f0",
  fontWeight: "bold"
};
