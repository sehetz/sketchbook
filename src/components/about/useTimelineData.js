// ============================================
// useTimelineData – teams (bars) and projects (dots) from NocoDB data
// ============================================
import { useMemo } from "react";
import { useData } from "../../contexts/DataContext.jsx";
import { text_labelToSlug } from "../../utils/routing.js";
import { parseYear } from "./timelineUtils.js";

// Ongoing teams first, then by end year (newest first), then by start year
function compareTeams(a, b) {
  if (a.end === null && b.end === null) return a.start - b.start;
  if (a.end === null) return -1;
  if (b.end === null) return 1;
  if (a.end !== b.end) return b.end - a.end;
  return a.start - b.start;
}

export function useTimelineData() {
  const { teams: rawTeams, projects: rawProjects } = useData();
  const maxYear = new Date().getFullYear();

  // One entry per team row – a team can have several rows (several bars)
  const teams = useMemo(
    () =>
      (rawTeams || [])
        .map((row) => ({
          team: row.Team || "Unknown",
          start: parseYear(row["start-date"]),
          end: parseYear(row["end-date"]),
          designWork: row["design-work"] === 1 || row["design-work"] === true,
          link: row.link || null,
          role: row.role || null,
        }))
        .filter((t) => Number.isInteger(t.start))
        .sort(compareTeams),
    [rawTeams]
  );

  // One entry per (project, team) – a project with two teams appears twice
  const projects = useMemo(() => {
    const list = [];
    for (const proj of rawProjects || []) {
      if (!proj.is_online) continue;
      const year = parseYear(proj.Datum);
      if (!year) continue;

      const skillName = proj._nc_m2m_sehetz_skills?.[0]?.skill?.Skill;
      const skillSlug = skillName ? text_labelToSlug(skillName) : "all";
      const title = proj.Title || "Untitled";

      for (const rel of proj._nc_m2m_sehetz_teams || []) {
        if (!rel.team) continue;
        list.push({
          team: rel.team.Team,
          year,
          title,
          href: `/skills/${skillSlug}/${text_labelToSlug(title)}`,
        });
      }
    }
    return list;
  }, [rawProjects]);

  const minYear = teams.length ? Math.min(...teams.map((t) => t.start)) : maxYear;

  return { teams, projects, minYear, maxYear };
}
