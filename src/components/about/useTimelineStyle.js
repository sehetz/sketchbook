// ============================================
// useTimelineStyle – reads the timeline's CSS variables
// Values come from TimelineViz.css (sizes, with mobile overrides) and
// tokens.css (colors, with dark-mode overrides). They are re-read whenever
// the breakpoint or the theme changes.
// ============================================
import { useEffect, useMemo, useState } from "react";
import { readCSSNumber, readCSSString } from "./timelineUtils.js";

// Keep in sync with the @media block in TimelineViz.css
export const MOBILE_QUERY = "(max-width: 768px)";

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

// true while <html> has the "dark" class (set by the theme script / disco button)
function useIsDarkTheme() {
  const root = document.documentElement;
  const [isDark, setIsDark] = useState(() => root.classList.contains("dark"));
  useEffect(() => {
    const update = () => setIsDark(root.classList.contains("dark"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [root]);
  return isDark;
}

export function useTimelineStyle() {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const isDark = useIsDarkTheme();

  const style = useMemo(() => {
    const n = readCSSNumber;
    return {
      isMobile,

      // Colors
      colorFg: readCSSString("--color-fg"),
      colorDot: readCSSString("--color-timeline-dot"),
      colorCircle: readCSSString("--color-timeline-circle"),
      colorInteraction: readCSSString("--color-interaction"),
      colorGradientStart: readCSSString("--color-timeline-gradient-start"),
      colorGradientEnd: readCSSString("--color-timeline-gradient-end"),
      fontSans: readCSSString("--font-sans"),

      // Grid lines
      lineStrokeWidth: n("--line-width"),
      lineDashArray: `${n("--line-dot-size")} ${n("--line-dot-gap")}`,

      // Canvas
      paddingTop: n("--timeline-padding-top"),
      paddingBottom: n("--timeline-padding-bottom"),
      headerOffset: n("--timeline-header-offset"),
      yearSpacing: n("--timeline-year-spacing"),
      yearFontSize: n("--timeline-year-font-size"),
      yearPaddingLeft: n("--timeline-year-padding-left"),

      // Team columns
      teamsStartX: n("--timeline-teams-start-x"),
      teamsEndXOffset: n("--timeline-teams-end-x-offset"),
      teamsMinGap: n("--timeline-teams-min-gap"),
      barWidthDesign: n("--timeline-bar-width-design"),
      barWidthNondesign: n("--timeline-bar-width-nondesign"),
      barRadiusDesign: n("--timeline-bar-radius-design"),
      barRadiusNondesign: n("--timeline-bar-radius-nondesign"),
      barOvershoot: n("--timeline-bar-overshoot"),
      circleRadiusDesign: n("--timeline-circle-radius-design"),
      circleRadiusNondesign: n("--timeline-circle-radius-nondesign"),
      circleOffset: n("--timeline-circle-offset"),

      // Team labels
      labelOffsetAboveBar: n("--timeline-label-offset-above-bar"),
      labelLineHeight: n("--timeline-label-line-height"),
      labelFontSize: n("--timeline-label-font-size"),
      labelFontWeight: readCSSString("--timeline-label-font-weight"),

      // Project dots & labels
      dotRadius: n("--timeline-dot-radius"),
      dotHitArea: n("--timeline-dot-hit-area"),
      projectStackY: n("--timeline-project-stack-y"),
      projectLabelFontSize: n("--timeline-project-label-font-size"),
      tooltipPadding: n("--timeline-tooltip-padding"),
      tooltipHeight: n("--timeline-tooltip-height"),
      tooltipPaddingTop: n("--timeline-tooltip-padding-top"),
      labelSafetyGap: n("--timeline-label-safety-gap"),
    };
    // isMobile/isDark aren't all read here, but the CSS values change with them,
    // so they must be re-read whenever either flips.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile, isDark]);

  return style;
}
