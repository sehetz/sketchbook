// Mobile only: always-visible pill labels for all projects (positions from useTimelineLayout)
import { TEXT_BASELINE_NUDGE } from "./useTimelineLayout.js";

export default function MobileProjectLabels({ labels, style }) {
  return (
    <g className="project-labels-overlay">
      {labels.map((label) => (
        <a key={label.key} href={label.project.href} className="project-label">
          <rect
            className="project-tooltip-bg"
            x={label.x - label.width / 2}
            y={label.y - style.tooltipHeight / 2 - style.tooltipPaddingTop}
            width={label.width}
            height={style.tooltipHeight}
            fill={style.colorInteraction}
          />
          <text
            x={label.x}
            y={label.y + TEXT_BASELINE_NUDGE}
            fontSize={style.projectLabelFontSize}
            fontFamily={style.fontSans}
            textAnchor="middle"
            fill={style.colorFg}
            className="project-title"
          >
            {label.project.title}
          </text>
        </a>
      ))}
    </g>
  );
}
