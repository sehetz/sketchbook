// ============================================
// ProjectDot – a project as a dot; on desktop it morphs into its title on hover
// A real <a href>, so it is keyboard-accessible and crawlable.
// ============================================
import { measureTextWidth } from "./timelineUtils.js";
import { TEXT_BASELINE_NUDGE } from "./useTimelineLayout.js";

export default function ProjectDot({ dot, style, onHover }) {
  const { x, y, project } = dot;

  return (
    <a
      href={project.href}
      className="project-dot-group"
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
    >
      <circle cx={x} cy={y} r={style.dotHitArea} className="project-dot-hit" />
      <circle cx={x} cy={y} r={style.dotRadius} fill={style.colorDot} className="project-dot" />
      {!style.isMobile && <DotTooltip x={x} y={y} title={project.title} style={style} />}
    </a>
  );
}

function DotTooltip({ x, y, title, style }) {
  const font = `${style.projectLabelFontSize}px ${style.fontSans}`;
  const width = measureTextWidth(title, font) + style.tooltipPadding;
  return (
    <>
      <rect
        className="project-tooltip-bg"
        x={x - width / 2}
        y={y - style.tooltipHeight / 2 - style.tooltipPaddingTop}
        width={width}
        height={style.tooltipHeight}
        fill={style.colorInteraction}
      />
      <text
        x={x}
        y={y - style.tooltipPaddingTop + TEXT_BASELINE_NUDGE}
        fontSize={style.projectLabelFontSize}
        fontFamily={style.fontSans}
        textAnchor="middle"
        fill={style.colorFg}
        className="project-title"
      >
        {title}
      </text>
    </>
  );
}
