import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/* ─── Mock data sets ─────────────────────────────────────────────────────── */
const MONTHS  = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONTHS6 = ["Jul","Aug","Sep","Oct","Nov","Dec"];

const buildUserGrowth = (factor = 1) =>
  MONTHS.map((m, i) => ({
    month: m,
    total:  Math.round((120 + i * 12 + Math.random() * 8) * factor),
    active: Math.round((80  + i * 8  + Math.random() * 5) * factor),
  }));

const buildProjectStatus = (factor = 1) =>
  MONTHS6.map((m) => ({
    month:    m,
    Active:   Math.round((8  + Math.random() * 6) * factor),
    Inactive: Math.round((2  + Math.random() * 3) * factor),
    Pending:  Math.round((1  + Math.random() * 2) * factor),
  }));

const buildDsUsage = (factor = 1) => [
  { name: "Jira",         value: Math.round(28 * factor) },
  { name: "GitHub",       value: Math.round(24 * factor) },
  { name: "Slack",        value: Math.round(18 * factor) },
  { name: "Confluence",   value: Math.round(15 * factor) },
  { name: "Linear",       value: Math.round(12 * factor) },
  { name: "Notion",       value: Math.round(9  * factor) },
  { name: "Google Drive", value: Math.round(7  * factor) },
  { name: "Azure DevOps", value: Math.round(5  * factor) },
];

const buildActivity = (factor = 1) =>
  MONTHS.map((m) => ({
    month:  m,
    events: Math.round((80 + Math.random() * 120) * factor),
  }));

const PIE_DATA = [
  { name: "Admin",     value: 18, color: "#5B21B6" },
  { name: "Manager",   value: 32, color: "#8B5CF6" },
  { name: "Developer", value: 124, color: "#A78BFA" },
  { name: "Viewer",    value: 74, color: "#DDD6FE" },
];

const RECENT_USERS = [
  { name: "Alice Mercer",  role: "Admin",     status: "active",   joined: "2024-12-01" },
  { name: "Noah Williams", role: "Viewer",    status: "active",   joined: "2024-11-28" },
  { name: "Hiro Tanaka",   role: "Developer", status: "active",   joined: "2024-11-21" },
  { name: "Luca Bianchi",  role: "Developer", status: "inactive", joined: "2024-11-15" },
  { name: "Maya Patel",    role: "Manager",   status: "active",   joined: "2024-11-10" },
];

const TOP_PROJECTS = [
  { name: "Zenith",   ds: 4, members: 11, status: "active"   },
  { name: "Atlas",    ds: 3, members: 8,  status: "active"   },
  { name: "Lyra",     ds: 4, members: 7,  status: "active"   },
  { name: "Orion",    ds: 3, members: 6,  status: "active"   },
  { name: "Polaris",  ds: 2, members: 9,  status: "active"   },
];

/* ─── Date range options ─────────────────────────────────────────────────── */
const DATE_OPTIONS    = ["Last 7d", "Last 30d", "Last 90d", "Last 12m"];
const PROJECT_OPTIONS = ["All Projects", "Atlas", "Helios", "Nova", "Orion", "Vega"];

const factorMap = { "Last 7d": 0.2, "Last 30d": 0.5, "Last 90d": 0.8, "Last 12m": 1 };

/* ─── Chart config ───────────────────────────────────────────────────────── */
const TOOLTIP_STYLE = {
  contentStyle: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 12,
  },
  itemStyle: { color: "var(--text-primary)" },
};
const GRID_STYLE = { stroke: "rgba(139,92,246,0.08)", strokeDasharray: "3 3" };
const AXIS_TICK  = { fill: "var(--text-muted)", fontSize: 11, fontFamily: "'DM Sans', sans-serif" };

/* ─── Small helpers ──────────────────────────────────────────────────────── */
function getInitials(name) {
  const p = name.trim().split(" ");
  return p.length >= 2 ? (p[0][0] + p[p.length - 1][0]).toUpperCase() : p[0].slice(0, 2).toUpperCase();
}

function SelectDropdown({ options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        className="btn-secondary"
        style={{ gap: 6 }}
        onClick={() => setOpen((v) => !v)}
      >
        {value}
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>
      {open && (
        <div className="filter-panel" style={{ right: 0, left: "auto" }}>
          {options.map((o) => (
            <div key={o} className={`filter-option${o === value ? " selected" : ""}`} onClick={() => { onChange(o); setOpen(false); }}>
              {o}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── KPI Card ───────────────────────────────────────────────────────────── */
function KpiCard({ icon, number, label, trend, trendUp = true, delay = 0 }) {
  return (
    <div className="card fade-up" style={{ animationDelay: `${delay}s` }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ width: 40, height: 40, borderRadius: "var(--radius-sm)", background: "rgba(139,92,246,0.12)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--violet-500)" }}>
          {icon}
        </div>
        <span style={{ fontSize: 12, color: trendUp ? "#059669" : "#dc2626", fontFamily: "'DM Sans',sans-serif", display: "flex", alignItems: "center", gap: 3 }}>
          {trendUp ? "↑" : "↓"} {trend}
        </span>
      </div>
      <p style={{ fontFamily: "'Syne',sans-serif", fontSize: 30, fontWeight: 700, color: "var(--violet-500)", lineHeight: 1 }}>{number}</p>
      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--text-muted)", marginTop: 6 }}>{label}</p>
    </div>
  );
}

/* ─── Custom Donut center label ──────────────────────────────────────────── */
function DonutLabel({ viewBox, total }) {
  const { cx, cy } = viewBox;
  return (
    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central">
      <tspan x={cx} dy="-8" fontSize="11" fill="var(--text-muted)" fontFamily="'DM Sans',sans-serif">Total</tspan>
      <tspan x={cx} dy="22" fontSize="22" fontWeight="700" fill="var(--violet-500)" fontFamily="'Syne',sans-serif">{total}</tspan>
    </text>
  );
}

/* ─── Main Page ─────────────────────────────────────────────────────────── */
export default function DashboardPage() {
  const [dateRange, setDateRange]   = useState("Last 12m");
  const [projectFilter, setProjectFilter] = useState("All Projects");

  const factor      = factorMap[dateRange] ?? 1;
  const userGrowth  = buildUserGrowth(factor);
  const projectStatus = buildProjectStatus(factor);
  const dsUsage     = buildDsUsage(factor);
  const activity    = buildActivity(factor);

  return (
    <div className="page-fade">
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24 }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Analytics overview across your workspace</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
          <SelectDropdown options={DATE_OPTIONS} value={dateRange} onChange={setDateRange} />
          <SelectDropdown options={PROJECT_OPTIONS} value={projectFilter} onChange={setProjectFilter} />
        </div>
      </div>

      {/* Row 1 — KPI cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 20 }}>
        <KpiCard
          delay={0.05}
          icon={<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="6.5" r="3.5" stroke="currentColor" strokeWidth="1.5"/><path d="M2 18c0-4.418 3.582-8 8-8s8 3.582 8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>}
          number="248"
          label="Total Users"
          trend="+12% from last month"
          trendUp
        />
        <KpiCard
          delay={0.10}
          icon={<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 6a2 2 0 012-2h4l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V6z" stroke="currentColor" strokeWidth="1.5"/></svg>}
          number="34"
          label="Active Projects"
          trend="+3 new this week"
          trendUp
        />
        <KpiCard
          delay={0.15}
          icon={<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5"/><path d="M10 6v4l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>}
          number="87"
          label="Datasource Connections"
          trend="+5 this month"
          trendUp
        />
        <KpiCard
          delay={0.20}
          icon={<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M2 14l5-5 4 4 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
          number="1,284"
          label="Monthly Events"
          trend="+8% from last month"
          trendUp
        />
      </div>

      {/* Row 2 — Area chart + Donut chart */}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16, marginBottom: 20 }}>
        {/* Area chart */}
        <div className="card fade-up" style={{ animationDelay: "0.1s" }}>
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>User Growth Over Time</h3>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>Total vs active users — last 12 months</p>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={userGrowth} margin={{ top: 5, right: 8, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#8B5CF6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gradActive" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#C4B5FD" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#C4B5FD" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid {...GRID_STYLE} />
              <XAxis dataKey="month" tick={AXIS_TICK} />
              <YAxis tick={AXIS_TICK} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12 }} />
              <Area type="monotone" dataKey="total"  name="Total Users"  stroke="#8B5CF6" fill="url(#gradTotal)"  strokeWidth={2} dot={false}/>
              <Area type="monotone" dataKey="active" name="Active Users" stroke="#C4B5FD" fill="url(#gradActive)" strokeWidth={2} dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Donut chart */}
        <div className="card fade-up" style={{ animationDelay: "0.15s" }}>
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>Users by Role</h3>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>Distribution across roles</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <ResponsiveContainer width="55%" height={220}>
              <PieChart>
                <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value" labelLine={false}>
                  {PIE_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  <DonutLabel total={248} />
                </Pie>
                <Tooltip {...TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
              {PIE_DATA.map((d) => (
                <div key={d.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: "50%", background: d.color, flexShrink: 0 }} />
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--text-primary)" }}>{d.name}</span>
                  </div>
                  <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3 — Bar + Horizontal bar + Line chart */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
        {/* Project status grouped bar */}
        <div className="card fade-up" style={{ animationDelay: "0.1s" }}>
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>Project Status</h3>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>Last 6 months</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={projectStatus} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} barSize={8} barGap={3}>
              <CartesianGrid {...GRID_STYLE} />
              <XAxis dataKey="month" tick={AXIS_TICK} />
              <YAxis tick={AXIS_TICK} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11 }} />
              <Bar dataKey="Active"   fill="#8B5CF6" radius={[2,2,0,0]} />
              <Bar dataKey="Inactive" fill="#C4B5FD" radius={[2,2,0,0]} />
              <Bar dataKey="Pending"  fill="#DDD6FE" radius={[2,2,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Datasource horizontal bar */}
        <div className="card fade-up" style={{ animationDelay: "0.15s" }}>
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>Datasource Usage</h3>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>Connections per source</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dsUsage} layout="vertical" margin={{ top: 0, right: 10, left: 20, bottom: 0 }} barSize={10}>
              <defs>
                <linearGradient id="gradBar" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%"   stopColor="#5B21B6"/>
                  <stop offset="100%" stopColor="#A78BFA"/>
                </linearGradient>
              </defs>
              <CartesianGrid {...GRID_STYLE} horizontal={false} />
              <XAxis type="number" tick={AXIS_TICK} />
              <YAxis type="category" dataKey="name" tick={{ ...AXIS_TICK, fontSize: 10 }} width={80} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Bar dataKey="value" name="Connections" fill="url(#gradBar)" radius={[0,2,2,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Activity line chart */}
        <div className="card fade-up" style={{ animationDelay: "0.20s" }}>
          <div style={{ marginBottom: 16 }}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>Monthly Activity</h3>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--text-muted)", marginTop: 4 }}>Events per month</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={activity} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid {...GRID_STYLE} />
              <XAxis dataKey="month" tick={AXIS_TICK} />
              <YAxis tick={AXIS_TICK} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Line type="monotone" dataKey="events" name="Events" stroke="#8B5CF6" strokeWidth={2.5} dot={{ r: 3, fill: "#8B5CF6", strokeWidth: 0 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 4 — Summary tables */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Recently added users */}
        <div className="card fade-up" style={{ animationDelay: "0.1s", padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "18px 20px 14px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>Recently Added Users</h3>
            <Link to="/users" style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--violet-500)", textDecoration: "none" }}>View all →</Link>
          </div>
          <table className="data-table" style={{ fontSize: 13 }}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {RECENT_USERS.map((u) => (
                <tr key={u.name}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div className="avatar" style={{ width: 28, height: 28, fontSize: 10 }}>{getInitials(u.name)}</div>
                      <span style={{ fontWeight: 500, fontFamily: "'DM Sans',sans-serif", fontSize: 13 }}>{u.name}</span>
                    </div>
                  </td>
                  <td><span className="badge-role" style={{ fontSize: 11 }}>{u.role}</span></td>
                  <td><span className={`badge badge-${u.status}`} style={{ fontSize: 11 }}>{u.status}</span></td>
                  <td style={{ color: "var(--text-muted)", fontSize: 12 }}>{u.joined}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Active projects */}
        <div className="card fade-up" style={{ animationDelay: "0.15s", padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "18px 20px 14px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontFamily: "'Syne',sans-serif", fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>Active Projects</h3>
            <Link to="/projects" style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--violet-500)", textDecoration: "none" }}>View all →</Link>
          </div>
          <table className="data-table" style={{ fontSize: 13 }}>
            <thead>
              <tr>
                <th>Project</th>
                <th>Datasources</th>
                <th>Members</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {TOP_PROJECTS.map((p) => (
                <tr key={p.name}>
                  <td style={{ fontWeight: 600, fontFamily: "'Syne',sans-serif", fontSize: 13 }}>{p.name}</td>
                  <td style={{ color: "var(--text-primary)", fontFamily: "'DM Sans',sans-serif" }}>{p.ds}</td>
                  <td style={{ color: "var(--text-primary)", fontFamily: "'DM Sans',sans-serif" }}>{p.members}</td>
                  <td><span className={`badge badge-${p.status}`} style={{ fontSize: 11 }}>{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
