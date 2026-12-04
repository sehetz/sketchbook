// src/pages/MissionIris.jsx
import Footer from "../components/layout/Footer/Footer";
import Header from "../components/layout/Header/Header";
import IrisDrawer from "../components/MissionIris/IrisDrawer";
import IrisPageViewer from "../components/MissionIris/IrisPageViewer";
import { useState, useEffect } from "react";
import { CHAPTERS, WORLD, CHARACTERS, iris_pages, iris_paragraphs } from "../content/mission-iris/iris.js";
import synopsisText from "../content/mission-iris/synopsis.md?raw";
import projectText from "../content/mission-iris/project.md?raw";

// Content lives in src/content/mission-iris/ – edit it there, not here
const PAGES = iris_pages(CHAPTERS);
const SYNOPSIS = synopsisText.trim();
const PROJECT_PARAGRAPHS = iris_paragraphs(projectText);

export default function MissionIris() {
  const [openDrawer, setOpenDrawer] = useState(null);
  const [readMode, setReadMode] = useState(false);

  // Apply dark mode for the entire Iris sub-site
  useEffect(() => {
    document.documentElement.classList.add("dark");
    return () => {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.remove("iris-read");
    };
  }, []);

  // Toggle reading mode
  useEffect(() => {
    if (readMode) {
      document.documentElement.classList.add("iris-read");
    } else {
      document.documentElement.classList.remove("iris-read");
    }
  }, [readMode]);

  const handleToggle = (key) => {
    setOpenDrawer((prev) => (prev === key ? null : key));
  };

  useEffect(() => {
    document.title = "Mission Iris — Sehetz";
  }, []);

  return (
    <>
      <Header
        showViewToggle={false}
        center={
          <button
            className="header__disco"
            onClick={() => setReadMode((v) => !v)}
            aria-pressed={readMode}
            aria-label={readMode ? "Switch to dark mode" : "Switch to read mode"}
            title={readMode ? "dark mode" : "read mode"}
          >
            <span style={readMode ? { filter: "grayscale(100%)" } : undefined}>🤫</span>
          </button>
        }
      />
      <main>
        {/* ── Section 1: Comic page feed ── */}
        <section className="iris-pages">
          <IrisPageViewer pages={PAGES} />
        </section>

        {/* ── Section 2: Lore drawers ── */}
        <section className="iris-lore">
          <IrisDrawer
            title="Synopsis"
            simple
            isOpen={openDrawer === "Synopsis"}
            onToggle={() => handleToggle("Synopsis")}
          >
            {SYNOPSIS}
          </IrisDrawer>

          <IrisDrawer
            title="World"
            noPadding
            isOpen={openDrawer === "World"}
            onToggle={() => handleToggle("World")}
            items={WORLD}
          />

          <IrisDrawer
            title="Characters"
            noPadding
            isOpen={openDrawer === "Characters"}
            onToggle={() => handleToggle("Characters")}
            items={CHARACTERS}
          />

          <IrisDrawer
            title="Project"
            simple
            isOpen={openDrawer === "Project"}
            onToggle={() => handleToggle("Project")}
          >
            {PROJECT_PARAGRAPHS.map((para, i) => (
              <p key={i} className="iris-project-paragraph">{para}</p>
            ))}
          </IrisDrawer>
        </section>
      </main>
      <Footer />
    </>
  );
}
