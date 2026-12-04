// Mobile only: team circles + names in a fixed row above the timeline
import TeamCircleLink from "./TeamCircleLink.jsx";

// Row position above the first year, in SVG units
const HEADER_Y = -32;
const HEADER_LABEL_OFFSET = 32;

export default function MobileTeamHeader({ columns, style }) {
  return (
    <g className="team-header-mobile">
      {columns.map(({ name, x, circle }) => (
        <g key={name}>
          <TeamCircleLink x={x} y={HEADER_Y} r={circle.r} href={circle.href} style={style} />
          <text
            x={x}
            y={HEADER_Y - circle.r + HEADER_LABEL_OFFSET}
            fontSize={style.yearFontSize}
            fontFamily={style.fontSans}
            fontWeight={style.labelFontWeight}
            textAnchor="middle"
            fill={style.colorFg}
            className="team-label"
            style={{ pointerEvents: "none" }}
          >
            {name}
          </text>
        </g>
      ))}
    </g>
  );
}
