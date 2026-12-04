// ============================================
// TimelineViz – teams as vertical bars over the years, projects as dots
// Data → useTimelineData, sizes/colors → useTimelineStyle (CSS variables),
// positions → useTimelineLayout. The components below only draw.
// ============================================
import { useState } from "react";
import { useTimelineData } from "./useTimelineData.js";
import { useTimelineStyle } from "./useTimelineStyle.js";
import { useTimelineLayout, SVG_WIDTH, BAR_GRADIENT_ID } from "./useTimelineLayout.js";
import TeamColumn from "./TeamColumn.jsx";
import MobileTeamHeader from "./MobileTeamHeader.jsx";
import MobileProjectLabels from "./MobileProjectLabels.jsx";
import "./TimelineViz.css";

// Year labels sit slightly above their grid line
const YEAR_LABEL_RAISE = 12;

export default function TimelineViz() {
  const { teams, projects, minYear, maxYear } = useTimelineData();
  const style = useTimelineStyle();
  const layout = useTimelineLayout({ teams, projects, minYear, maxYear, style });
  // { team, dot } of the hovered project dot – that team and dot are drawn last (on top)
  const [hovered, setHovered] = useState(null);

  if (teams.length === 0) return null;

  const columns = hovered
    ? [...layout.columns].sort((a, b) => (a.name === hovered.team) - (b.name === hovered.team))
    : layout.columns;

  return (
    <svg
      width="100%"
      height="100%"
      viewBox={layout.viewBox}
      style={{ maxWidth: "100%", height: "auto" }}
    >
      <defs>
        <linearGradient id={BAR_GRADIENT_ID} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={style.colorGradientStart} />
          <stop offset="100%" stopColor={style.colorGradientEnd} />
        </linearGradient>
      </defs>

      {/* Year grid lines */}
      {layout.years.map(({ year, y }) => (
        <line
          key={`grid-${year}`}
          className="timeline-grid-line"
          x1={0}
          y1={y}
          x2={SVG_WIDTH}
          y2={y}
          stroke={style.colorFg}
          strokeWidth={style.lineStrokeWidth}
          strokeDasharray={style.lineDashArray}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}

      {/* Mobile: team circles + names in a row above the timeline */}
      {style.isMobile && <MobileTeamHeader columns={layout.columns} style={style} />}

      {columns.map((column) => (
        <TeamColumn
          key={column.name}
          column={column}
          style={style}
          showLabel={!style.isMobile}
          hoveredDot={hovered?.team === column.name ? hovered.dot : null}
          onHoverDot={(dot) => setHovered(dot ? { team: column.name, dot } : null)}
        />
      ))}

      {/* Year labels */}
      {layout.years.map(({ year, y }) => (
        <text
          key={`year-${year}`}
          x={style.yearPaddingLeft}
          y={y - YEAR_LABEL_RAISE}
          fontSize={style.yearFontSize}
          fontFamily={style.fontSans}
          fontWeight="500"
          textAnchor="start"
          fill={style.colorFg}
          dominantBaseline="middle"
          style={{ pointerEvents: "none" }}
        >
          {year}
        </text>
      ))}

      {/* Mobile: always-visible project labels on top of everything */}
      {style.isMobile && <MobileProjectLabels labels={layout.mobileLabels} style={style} />}
    </svg>
  );
}
