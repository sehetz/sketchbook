// Circle above a team column linking to the team's website (only if it has one)
export default function TeamCircleLink({ x, y, r, href, style }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      <circle cx={x} cy={y} r={r} fill={style.colorCircle} className="team-circle" />
    </a>
  );
}
