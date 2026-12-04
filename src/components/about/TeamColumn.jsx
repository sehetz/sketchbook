// ============================================
// TeamColumn – one team: bars, project dots and (desktop) label + link circle
// ============================================
import ProjectDot from "./ProjectDot.jsx";
import TeamCircleLink from "./TeamCircleLink.jsx";
import { BAR_GRADIENT_ID } from "./useTimelineLayout.js";

export default function TeamColumn({ column, style, showLabel, hoveredDot, onHoverDot }) {
  const { x, bars, dots, label, circle } = column;

  // Hovered dot last, so its tooltip is drawn above the neighbouring dots
  const orderedDots = hoveredDot
    ? [...dots].sort((a, b) => (a.key === hoveredDot) - (b.key === hoveredDot))
    : dots;

  return (
    <g className="team-group">
      {showLabel && <TeamCircleLink x={x} y={circle.y} r={circle.r} href={circle.href} style={style} />}

      {bars.map((bar) => (
        <rect
          key={bar.key}
          x={bar.x}
          y={bar.y}
          width={bar.width}
          height={bar.height}
          rx={bar.radius}
          fill={`url(#${BAR_GRADIENT_ID})`}
        />
      ))}

      {orderedDots.map((dot) => (
        <ProjectDot
          key={dot.key}
          dot={dot}
          style={style}
          onHover={(isHovered) => onHoverDot(isHovered ? dot.key : null)}
        />
      ))}

      {showLabel && (
        <text
          x={x}
          y={label.y}
          fontSize={style.labelFontSize}
          fontFamily={style.fontSans}
          fontWeight={style.labelFontWeight}
          textAnchor="middle"
          fill={style.colorFg}
          className="team-label"
          style={{ pointerEvents: "none" }}
        >
          {label.words.map((word, i) => (
            <tspan key={`name-${i}`} x={x} dy={i === 0 ? 0 : style.labelLineHeight}>
              {word}
            </tspan>
          ))}
          {label.roleWords.map((word, i) => (
            <tspan key={`role-${i}`} x={x} dy={style.labelLineHeight} fontSize={style.labelFontSize} fontWeight="400">
              {word}
            </tspan>
          ))}
        </text>
      )}
    </g>
  );
}
