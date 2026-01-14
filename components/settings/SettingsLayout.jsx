import { useState } from "react";
import SettingsMenu from "./SettingsMenu";
import GeneralSettings from "./sections/GeneralSettings";
import SearchSettings from "./sections/SearchSettings";

export default function SettingsLayout({ t, onClose }) {
  const [section, setSection] = useState("general");

  return (
    <div className="settings-overlay">
      <div className="settings-modal">
        <SettingsMenu current={section} onSelect={setSection} />

        <div className="settings-content">
          {section === "general" && <GeneralSettings t={t} />}
          {section === "search" && <SearchSettings t={t} />}
        </div>

        <div className="settings-footer">
          <button onClick={onClose}>Закрыть</button>
        </div>
      </div>
    </div>
  );
}
