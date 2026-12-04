// ============================================
// DataContext.jsx – Zentrale Datenverwaltung
// ============================================
// 
// Dieser Context lädt ALLE Daten einmal beim App-Start und
// stellt sie über useData() Hook allen Components zur Verfügung.
//
// VORTEILE:
// - Daten werden nur 1x geladen (nicht in jeder Component)
// - Zentrales Cache-Management
// - Einfacher zu warten & debuggen
// - Weniger Code-Duplikation
//
// VERWENDUNG IN COMPONENTS:
//   const { projects, teams, introTexts, isLoading } = useData();
// ============================================

import { createContext, useContext, useState, useEffect } from "react";
import { project_normalize } from "../utils/project.js";

// ============================================
// CONTEXT SETUP
// ============================================

const DataContext = createContext(null);

// Custom Hook für einfachen Zugriff in Components
// eslint-disable-next-line react-refresh/only-export-components -- Hook gehört zum Provider
export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData muss innerhalb von DataProvider verwendet werden");
  }
  return context;
}

// ============================================
// DATA PROVIDER COMPONENT
// ============================================

// Liest synchron aus sessionStorage (für lazy useState-Initialisierung)
function readCache(key) {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // sessionStorage nicht verfügbar oder ungültiges JSON → kein Cache
  }
  return null;
}

export function DataProvider({ children }) {
  // ============================================
  // STATE – lazy init aus sessionStorage, damit der erste Render
  // bereits gecachte Daten hat und kein Blitzer entsteht
  // ============================================
  
  const [projects, setProjects] = useState(() => {
    const c = readCache("sehetz-projects-cache-v2");
    return Array.isArray(c) && c.length > 0 ? c : [];
  });
  const [teams, setTeams] = useState(() => {
    const c = readCache("sehetz-teams-cache-v1");
    return Array.isArray(c) && c.length > 0 ? c : [];
  });
  const [introTexts, setIntroTexts] = useState(() => {
    const c = readCache("sehetz-intro-cache-v1");
    return c && Object.keys(c).length > 0 ? c : {};
  });
  const [sehetz, setSehetz] = useState(() => {
    return readCache("sehetz-sehetz-cache-v1") || null;
  });
  const [sehetzWorkspace, setSehetzWorkspace] = useState(() => {
    return readCache("sehetz-workspace-cache-v1") || null;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error] = useState(null);

  // ============================================
  // ENVIRONMENT VARIABLES
  // ============================================
  
  const API_TOKEN = import.meta.env.VITE_API_TOKEN;
  const NOCO_BASE = import.meta.env.VITE_NOCO_BASE_URL || "http://localhost:8080";
  
  // Table IDs aus NocoDB
  const PROJECTS_TABLE_ID = "mieh9d1y7a7ls74";
  const TEAMS_TABLE_ID = "mpz7ywybfxm3isa";
  const INTRO_TABLE_ID = "m1usrhdmzjt7qo8";
  const SEHETZ_TABLE_ID = "m34cva2ry5iiyro";

  // Cache Keys für sessionStorage
  const CACHE_KEYS = {
    projects: "sehetz-projects-cache-v2",
    teams: "sehetz-teams-cache-v1",
    intro: "sehetz-intro-cache-v1",
    sehetz: "sehetz-sehetz-cache-v1",
    sehetzWorkspace: "sehetz-workspace-cache-v1",
  };

  // ============================================
  // HELPER: Load from sessionStorage
  // ============================================
  
  function loadFromCache(key) {
    return readCache(key);
  }

  // ============================================
  // HELPER: Save to sessionStorage
  // ============================================
  
  function saveToCache(key, data) {
    try {
      sessionStorage.setItem(key, JSON.stringify(data));
    } catch {
      // Silent error handling
    }
  }

  // ============================================
  // LOAD PROJECTS
  // ============================================
  
  async function loadProjects(isInitialLoad = false) {
    let localData = null;

    // 1) SOFORT lokale Daten laden (Cache oder static JSON)
    const cached = loadFromCache(CACHE_KEYS.projects);
    if (cached && Array.isArray(cached) && cached.length > 0) {
      localData = cached;
      setProjects(cached);
      if (isInitialLoad) setIsLoading(false); // Sofort anzeigen
    }

    // 2) Falls kein Cache: Static JSON laden (synchron für User)
    if (!localData) {
      try {
        const res = await fetch("/data/projects.json", { cache: "force-cache" });
        if (res.ok) {
          const json = await res.json();
          const normalized = (json.list || []).map((p) => project_normalize(p, NOCO_BASE));
          if (normalized.length > 0) {
            localData = normalized;
            setProjects(normalized);
            saveToCache(CACHE_KEYS.projects, normalized);
            if (isInitialLoad) setIsLoading(false); // Sofort anzeigen
          }
        }
      } catch {
        // Silent error handling
      }
    }

    // 3) Im Hintergrund: Live-Fetch von NocoDB (immer, auch Production)
    try {
      const include = "include=_nc_m2m_sehetz_skills,_nc_m2m_sehetz_gears,_nc_m2m_sehetz_teams&limit=200";
      const url = `${NOCO_BASE}/api/v2/tables/${PROJECTS_TABLE_ID}/records?${include}`;
      const res = await fetch(url, { 
        headers: { "xc-token": API_TOKEN },
        signal: AbortSignal.timeout(10000) // 10s timeout für langsame Render-Instanz
      });
      
      if (res.ok) {
        const json = await res.json();
        const normalized = (json.list || []).map((p) => project_normalize(p, NOCO_BASE));
        
        // Nur updaten wenn sich was geändert hat
        if (JSON.stringify(normalized) !== JSON.stringify(localData)) {
          setProjects(normalized);
          saveToCache(CACHE_KEYS.projects, normalized);
        }
      }
    } catch {
      // Timeout oder Fehler bei API -> kein Problem, lokale Daten sind ja da
    }
  }

  // ============================================
  // LOAD TEAMS
  // ============================================
  
  async function loadTeams() {
    let localData = null;

    // 1) SOFORT lokale Daten laden (Cache oder static JSON)
    const cached = loadFromCache(CACHE_KEYS.teams);
    if (cached && Array.isArray(cached) && cached.length > 0) {
      localData = cached;
      setTeams(cached);
    }

    // 2) Falls kein Cache: Static JSON laden
    if (!localData) {
      try {
        const res = await fetch("/data/teams.json", { cache: "force-cache" });
        if (res.ok) {
          const json = await res.json();
          const teamsList = json.list || [];
          if (teamsList.length > 0) {
            localData = teamsList;
            setTeams(teamsList);
            saveToCache(CACHE_KEYS.teams, teamsList);
          }
        }
      } catch {
        // Silent error handling
      }
    }

    // 3) Im Hintergrund: Live-Fetch von NocoDB
    try {
      const url = `${NOCO_BASE}/api/v2/tables/${TEAMS_TABLE_ID}/records`;
      const res = await fetch(url, { 
        headers: { "xc-token": API_TOKEN },
        signal: AbortSignal.timeout(10000)
      });
      
      if (res.ok) {
        const json = await res.json();
        const teamsList = json.list || [];
        
        if (JSON.stringify(teamsList) !== JSON.stringify(localData)) {
          setTeams(teamsList);
          saveToCache(CACHE_KEYS.teams, teamsList);
        }
      }
    } catch {
      // Silent error handling
    }
  }

  // ============================================
  // LOAD INTRO TEXTS
  // ============================================
  
  async function loadIntroTexts() {
    let localData = null;

    // 1) SOFORT Cache laden
    const cached = loadFromCache(CACHE_KEYS.intro);
    if (cached && Object.keys(cached).length > 0) {
      localData = cached;
      setIntroTexts(cached);
    }

    // 2) Falls kein Cache: Static JSON laden
    if (!localData) {
      try {
        const res = await fetch("/data/intro.json", { cache: "force-cache" });
        if (res.ok) {
          const json = await res.json();
          const rows = json.list || [];
          const textsMap = {};
          rows.forEach(row => {
            if (row.name && row.description) {
              textsMap[row.name.toLowerCase()] = row.description;
            }
          });
          if (Object.keys(textsMap).length > 0) {
            localData = textsMap;
            setIntroTexts(textsMap);
            saveToCache(CACHE_KEYS.intro, textsMap);
          }
        }
      } catch {
        // Silent error handling
      }
    }

    // 3) Im Hintergrund: Live-Fetch von NocoDB für Updates
    try {
      const url = `${NOCO_BASE}/api/v2/tables/${INTRO_TABLE_ID}/records`;
      const res = await fetch(url, { 
        headers: { "xc-token": API_TOKEN },
        signal: AbortSignal.timeout(10000)
      });
      
      if (res.ok) {
        const json = await res.json();
        const rows = json.list || [];
        
        // Konvertiere Array zu Object: { "skill": "text", "gear": "text", ... }
        const textsMap = {};
        rows.forEach(row => {
          if (row.name && row.description) {
            textsMap[row.name.toLowerCase()] = row.description;
          }
        });
        
        if (JSON.stringify(textsMap) !== JSON.stringify(localData)) {
          setIntroTexts(textsMap);
          saveToCache(CACHE_KEYS.intro, textsMap);
        }
      }
    } catch {
      // Silent error handling
    }
  }

  // ============================================
  // LOAD SEHETZ
  // ============================================

  async function loadSehetz() {
    let localData = null;
    let localWorkspaceData = null;

    const cached = loadFromCache(CACHE_KEYS.sehetz);
    if (cached) {
      localData = cached;
      setSehetz(cached);
    }
    const cachedWorkspace = loadFromCache(CACHE_KEYS.sehetzWorkspace);
    if (cachedWorkspace) {
      localWorkspaceData = cachedWorkspace;
      setSehetzWorkspace(cachedWorkspace);
    }

    if (!localData || !localWorkspaceData) {
      try {
        const res = await fetch("/data/sehetz.json", { cache: "force-cache" });
        if (res.ok) {
          const json = await res.json();
          const list = json.list || [];
          const record = list[0] || null;
          const workspaceRecord = list[1] || null;
          if (record) {
            localData = record;
            setSehetz(record);
            saveToCache(CACHE_KEYS.sehetz, record);
          }
          if (workspaceRecord) {
            localWorkspaceData = workspaceRecord;
            setSehetzWorkspace(workspaceRecord);
            saveToCache(CACHE_KEYS.sehetzWorkspace, workspaceRecord);
          }
        }
      } catch {
        // Silent error handling
      }
    }

    try {
      const url = `${NOCO_BASE}/api/v2/tables/${SEHETZ_TABLE_ID}/records?limit=2`;
      const res = await fetch(url, {
        headers: { "xc-token": API_TOKEN },
        signal: AbortSignal.timeout(10000)
      });
      if (res.ok) {
        const json = await res.json();
        const list = json.list || [];
        const record = list[0] || null;
        const workspaceRecord = list[1] || null;
        if (record && JSON.stringify(record) !== JSON.stringify(localData)) {
          setSehetz(record);
          saveToCache(CACHE_KEYS.sehetz, record);
        }
        if (workspaceRecord && JSON.stringify(workspaceRecord) !== JSON.stringify(localWorkspaceData)) {
          setSehetzWorkspace(workspaceRecord);
          saveToCache(CACHE_KEYS.sehetzWorkspace, workspaceRecord);
        }
      }
    } catch {
      // Silent error handling
    }
  }

  // ============================================
  // INITIAL DATA LOAD
  // ============================================
  
  useEffect(() => {
    async function loadAllData() {
      // Alle Daten parallel laden für maximale Performance
      // isInitialLoad=true sorgt dafür, dass lokale Daten sofort angezeigt werden
      await Promise.all([
        loadProjects(true),
        loadTeams(),
        loadIntroTexts(),
        loadSehetz(),
      ]);
      
      setIsLoading(false);
    }

    loadAllData();

    // Auto-Refresh alle 60 Sekunden (auch in Production für Live-Updates)
    const refreshInterval = setInterval(() => {
      loadProjects(false);
      loadTeams();
      loadIntroTexts();
      loadSehetz();
    }, 60000);
    
    return () => clearInterval(refreshInterval);
    // Nur einmal beim Mount laden; die load-Funktionen lesen nur Konstanten und Setter
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ============================================
  // CONTEXT VALUE
  // ============================================
  
  const value = {
    // Daten
    projects,
    teams,
    introTexts,
    sehetz,
    sehetzWorkspace,

    // Status
    isLoading,
    error,
    
    // Helper: Hole Intro-Text für bestimmten Filter
    getIntroText: (filter) => {
      const key = filter === "skills" ? "skill" 
                : filter === "gears" ? "gear" 
                : "team";
      return introTexts[key] || "Do you ever finish a sketchbook? This page is not about perfection, it's an continiously growing archive of my body of work.";
    },
    
    // Helper: Hole About-Seite Intro
    getAboutIntro: () => {
      return introTexts["about"] || "";
    },
  };

  // ============================================
  // RENDER
  // ============================================
  
  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}
