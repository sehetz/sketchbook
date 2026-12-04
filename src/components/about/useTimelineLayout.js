// ============================================
// useTimelineLayout – all positions of the timeline in SVG units
// Components only draw what this returns; no geometry lives in them.
// ============================================
import { useMemo } from "react";
import { groupBy, measureTextWidth } from "./timelineUtils.js";

export const SVG_WIDTH = 1000;
export const BAR_GRADIENT_ID = "timeline-bar-gradient";
// Moves SVG text from its baseline to the visual center of a label pill
export const TEXT_BASELINE_NUDGE = 5;
// Extra room above/below the plot (team labels on top, stacked dots below)
const VIEWBOX_MARGIN_Y = 120;

// Positions every column, bar, dot and label.
// teams: rows from useTimelineData (a team may have several rows)
// projects: one entry per (project, team)
export function useTimelineLayout({ teams, projects, minYear, maxYear, style }) {
  return useMemo(() => {
    const { isMobile } = style;

    // ---- Vertical axis: one row per year, newest on top ----
    const yearToY = (year) =>
      style.paddingTop + style.headerOffset + (maxYear - year) * style.yearSpacing;
    const years = [];
    for (let year = maxYear; year >= minYear; year--) years.push({ year, y: yearToY(year) });

    const plotHeight = style.paddingTop + style.paddingBottom + style.headerOffset +
      (maxYear - minYear) * style.yearSpacing;
    const viewBox = `0 ${-style.paddingTop - VIEWBOX_MARGIN_Y} ${SVG_WIDTH} ${plotHeight + 2 * VIEWBOX_MARGIN_Y}`;

    // ---- Horizontal axis: one column per team ----
    const rowsByTeam = groupBy(teams, (t) => t.team);
    const projectsByTeam = groupBy(projects, (p) => p.team);
    // Mobile only shows teams that have projects
    const teamNames = [...rowsByTeam.keys()].filter(
      (name) => !isMobile || projectsByTeam.has(name)
    );

    const plotWidth = SVG_WIDTH - style.teamsEndXOffset - style.teamsStartX;
    const columnWidth = Math.max(style.teamsMinGap, (plotWidth || 1) / Math.max(1, teamNames.length));

    const columns = teamNames.map((name, index) => {
      const rows = rowsByTeam.get(name);
      const first = rows[0];
      const x = style.teamsStartX + index * columnWidth + columnWidth / 2;

      const bars = rows.map((row, i) => {
        const startY = yearToY(row.start);
        const endY = yearToY(row.end || maxYear);
        const width = row.designWork ? style.barWidthDesign : style.barWidthNondesign;
        return {
          key: `bar-${i}`,
          x: x - width / 2,
          y: Math.min(startY, endY) - style.barOvershoot,
          width,
          height: Math.abs(endY - startY) + style.barOvershoot * 2,
          radius: row.designWork ? style.barRadiusDesign : style.barRadiusNondesign,
        };
      });

      // Label + link circle above the first (newest) bar
      const labelY = bars[0].y - style.labelOffsetAboveBar;
      const label = { y: labelY, words: name.split(" "), roleWords: first.role ? first.role.split(" ") : [] };
      const circle = {
        y: labelY + style.circleOffset,
        r: first.designWork ? style.circleRadiusDesign : style.circleRadiusNondesign,
        href: first.link,
      };

      // Dots: same-year projects stack downwards. Listed in draw order –
      // oldest year first, and within a year the first project last (on top).
      const byYear = [...groupBy(projectsByTeam.get(name) || [], (p) => p.year)].sort(
        ([a], [b]) => a - b
      );
      const dots = byYear.flatMap(([year, inYear]) => {
        const stacked = inYear.map((project, stackIndex) => ({
          key: `${year}-${stackIndex}`,
          x,
          y: yearToY(year) + stackIndex * style.projectStackY,
          year,
          stackIndex,
          project,
        }));
        return [...stacked.slice(1), stacked[0]];
      });

      return { name, x, bars, label, circle, dots };
    });

    return { viewBox, years, columns, mobileLabels: isMobile ? placeMobileLabels(columns, style) : [] };
  }, [teams, projects, minYear, maxYear, style]);
}

// Mobile: every project gets an always-visible pill label. Labels have
// text-based widths, so sweep top-to-bottom and push any label that would
// come within `labelSafetyGap` of an already placed, horizontally
// overlapping label further down – labels only ever dodge vertically.
function placeMobileLabels(columns, style) {
  const font = `${style.projectLabelFontSize}px ${style.fontSans}`;
  const gap = style.labelSafetyGap;
  const minVerticalDistance = style.tooltipHeight + gap;

  const labels = columns
    .flatMap((column) =>
      [...column.dots]
        .sort((a, b) => a.year - b.year || a.stackIndex - b.stackIndex)
        .map((dot) => {
        const title = dot.project.title;
        // + small letter-spacing allowance per character
        const textWidth = measureTextWidth(title, font) + Math.max(0, title.length - 1) * 0.25;
        return {
          key: `${column.name}-${dot.key}`,
          x: dot.x,
          y: dot.y,
          width: textWidth + style.tooltipPadding * 2,
          project: dot.project,
        };
        })
    )
    .sort((a, b) => a.y - b.y);

  labels.forEach((label, i) => {
    for (const placed of labels.slice(0, i)) {
      const overlapsHorizontally = Math.abs(placed.x - label.x) < placed.width / 2 + label.width / 2 + gap;
      if (overlapsHorizontally && label.y - placed.y < minVerticalDistance) {
        label.y = placed.y + minVerticalDistance;
      }
    }
  });

  return labels;
}
