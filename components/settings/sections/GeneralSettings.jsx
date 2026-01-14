import { useApp } from "../../../app/AppProvider";

export default function GeneralSettings({ t }) {
  const { state, dispatch } = useApp();
  const s = state.settings;

  function toggle(key) {
    dispatch({
      type: "UPDATE_SETTINGS",
      payload: { ...s, [key]: !s[key] }
    });
  }

  function setLang(lang) {
    dispatch({
      type: "UPDATE_SETTINGS",
      payload: { ...s, language: lang }
    });
  }

  return (
    <div>
      <h2>{t("settings.title")}</h2>

      <div style={row}>
        <label>{t("settings.language")}</label>
        <select value={s.language} onChange={e => setLang(e.target.value)}>
          <option value="ru">Русский</option>
          <option value="en">English</option>
        </select>
      </div>

      <Toggle label="Показать поиск" value={s.showSearch} onClick={() => toggle("showSearch")} />
      <Toggle label="Показать плагины" value={s.showPlugins} onClick={() => toggle("showPlugins")} />
      <Toggle label="Показать визуальные плитки" value={s.showVisualLinks} onClick={() => toggle("showVisualLinks")} />
      <Toggle label="Показать блоки ссылок и виджеты" value={s.showTextLinks} onClick={() => toggle("showTextLinks")} />
    </div>
  );
}

function Toggle({ label, value, onClick }) {
  return (
    <div style={row}>
      <span>{label}</span>
      <button onClick={onClick}>{value ? "Да" : "Нет"}</button>
    </div>
  );
}

const row = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginTop: 12
};
