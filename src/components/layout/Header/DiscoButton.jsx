// ============================================
// DiscoButton.jsx – Default center action of the Header
// Owns the rave/strudel state so pages with a custom
// center (e.g. Mission Iris) don't run the audio hook.
// ============================================
import { useStrudel } from "../../../utils/ui.jsx";
import DiscoBall3D from "./DiscoBall3D.jsx";

export default function DiscoButton() {
  const [rave, toggleRave] = useStrudel();

  return (
    <button
      className="header__disco"
      onClick={toggleRave}
      aria-pressed={rave}
      aria-label={rave ? "Stop disco" : "Start disco"}
      title={rave ? "Stop disco (esc)" : "Start disco"}
    >
      <DiscoBall3D isRave={rave} />
    </button>
  );
}
