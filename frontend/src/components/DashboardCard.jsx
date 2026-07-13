import "./DashboardCard.css";

const DashboardCard = ({
  label,
  value,
  icon,
  color = "purple",
  subtitle,
  trend,
}) => {
  const colorMap = {
    purple: { bar: "linear-gradient(90deg,#7c6ff7,#c084fc)", icon: "rgba(124,111,247,0.15)", text: "#c084fc" },
    cyan:   { bar: "linear-gradient(90deg,#06b6d4,#3b82f6)", icon: "rgba(6,182,212,0.15)",  text: "#06b6d4" },
    green:  { bar: "linear-gradient(90deg,#10b981,#34d399)", icon: "rgba(16,185,129,0.15)",  text: "#10b981" },
    orange: { bar: "linear-gradient(90deg,#f59e0b,#fbbf24)", icon: "rgba(245,158,11,0.15)",  text: "#f59e0b" },
    red:    { bar: "linear-gradient(90deg,#ef4444,#f87171)", icon: "rgba(239,68,68,0.15)",   text: "#ef4444" },
    blue:   { bar: "linear-gradient(90deg,#3b82f6,#60a5fa)", icon: "rgba(59,130,246,0.15)",  text: "#3b82f6" },
    pink:   { bar: "linear-gradient(90deg,#ec4899,#f472b6)", icon: "rgba(236,72,153,0.15)",  text: "#ec4899" },
    teal:   { bar: "linear-gradient(90deg,#14b8a6,#2dd4bf)", icon: "rgba(20,184,166,0.15)",  text: "#14b8a6" },
  };

  const c = colorMap[color] || colorMap.purple;

  return (
    <div className="dash-card">
      <div className="dash-card-bar" style={{ background: c.bar }} />
      <div className="dash-card-icon" style={{ background: c.icon }}>
        <span style={{ fontSize: 22 }}>{icon}</span>
      </div>
      <div className="dash-card-value">{value ?? 0}</div>
      <div className="dash-card-label">{label}</div>
      {subtitle && <div className="dash-card-sub">{subtitle}</div>}
      {trend !== undefined && (
        <div className={`dash-card-trend ${trend >= 0 ? "up" : "down"}`}>
          {trend >= 0 ? "▲" : "▼"} {Math.abs(trend)}%
        </div>
      )}
    </div>
  );
};

export default DashboardCard;
