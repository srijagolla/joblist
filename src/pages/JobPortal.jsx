import { useState, useEffect, createContext, useContext } from "react";

// ─── Auth Context ────────────────────────────────────────────────────────────
const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

// ─── Mock Data ───────────────────────────────────────────────────────────────
const USERS_KEY = "jp_users";
const JOBS_KEY = "jp_jobs";
const APPS_KEY = "jp_applications";

const seedData = () => {
  if (!localStorage.getItem(USERS_KEY)) {
    localStorage.setItem(USERS_KEY, JSON.stringify([
      { id: 1, name: "Admin User", email: "admin@jobportal.com", password: "admin123", role: "ADMIN", phone: "9999999999" },
      { id: 2, name: "Ravi Kumar", email: "ravi@recruiter.com", password: "pass123", role: "RECRUITER", phone: "9876543210" },
      { id: 3, name: "Priya Sharma", email: "priya@seeker.com", password: "pass123", role: "JOB_SEEKER", phone: "9123456789" },
    ]));
  }
  if (!localStorage.getItem(JOBS_KEY)) {
    localStorage.setItem(JOBS_KEY, JSON.stringify([
      { id: 1, title: "Senior React Developer", company: "TechCorp India", location: "Hyderabad", type: "Remote", experience: "3-5 years", skills: ["React", "TypeScript", "Node.js"], salary: "₹18-25 LPA", description: "We are looking for a passionate Senior React Developer to join our growing team. You'll work on cutting-edge web applications and mentor junior developers.", posted: "2026-05-20", recruiterId: 2, active: true },
      { id: 2, title: "Java Spring Boot Engineer", company: "Infosys", location: "Pune", type: "On-site", experience: "2-4 years", skills: ["Spring Boot", "Java", "PostgreSQL"], salary: "₹12-18 LPA", description: "Join Infosys to build robust microservices using Spring Boot. Work with world-class clients and contribute to enterprise-grade solutions.", posted: "2026-05-18", recruiterId: 2, active: true },
      { id: 3, title: "Cloud DevOps Engineer", company: "Wipro", location: "Bengaluru", type: "Hybrid", experience: "1-3 years", skills: ["AWS", "Docker", "Kubernetes"], salary: "₹10-16 LPA", description: "We're hiring a DevOps engineer with strong AWS fundamentals. You'll automate infrastructure and deploy scalable cloud solutions.", posted: "2026-05-15", recruiterId: 2, active: true },
      { id: 4, title: "Full Stack Developer – Fresher", company: "StartupNest", location: "Chennai", type: "Remote", experience: "0-1 years", skills: ["React", "Node.js", "MongoDB"], salary: "₹4-7 LPA", description: "Great opportunity for freshers! Work directly with founders, build products from scratch, and grow fast in our dynamic startup environment.", posted: "2026-05-22", recruiterId: 2, active: true },
      { id: 5, title: "Data Engineer", company: "Mu Sigma", location: "Hyderabad", type: "On-site", experience: "2-5 years", skills: ["Python", "Spark", "SQL"], salary: "₹14-20 LPA", description: "Build and maintain scalable data pipelines. Work closely with data scientists to productionize ML models and drive analytics.", posted: "2026-05-19", recruiterId: 2, active: true },
      { id: 6, title: "Android Developer", company: "Flipkart", location: "Bengaluru", type: "On-site", experience: "1-3 years", skills: ["Kotlin", "Android", "Jetpack Compose"], salary: "₹12-18 LPA", description: "Build world-class Android experiences for millions of users. Work on performance optimization and cutting-edge UI for Flipkart's shopping app.", posted: "2026-05-17", recruiterId: 2, active: true },
    ]));
  }
  if (!localStorage.getItem(APPS_KEY)) {
    localStorage.setItem(APPS_KEY, JSON.stringify([
      { id: 1, jobId: 1, userId: 3, status: "Shortlisted", appliedDate: "2026-05-21", coverLetter: "I am very interested in this role.", resumeName: "Priya_Resume.pdf" },
      { id: 2, jobId: 3, userId: 3, status: "Applied", appliedDate: "2026-05-23", coverLetter: "My DevOps experience matches perfectly.", resumeName: "Priya_Resume.pdf" },
    ]));
  }
};

const getUsers = () => JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
const getJobs = () => JSON.parse(localStorage.getItem(JOBS_KEY) || "[]");
const getApps = () => JSON.parse(localStorage.getItem(APPS_KEY) || "[]");
const saveJobs = (j) => localStorage.setItem(JOBS_KEY, JSON.stringify(j));
const saveApps = (a) => localStorage.setItem(APPS_KEY, JSON.stringify(a));
const saveUsers = (u) => localStorage.setItem(USERS_KEY, JSON.stringify(u));

// ─── Status Badge ─────────────────────────────────────────────────────────────
const statusColors = {
  Applied: { bg: "#dbeafe", color: "#1e40af" },
  Shortlisted: { bg: "#d1fae5", color: "#065f46" },
  Rejected: { bg: "#fee2e2", color: "#991b1b" },
  Selected: { bg: "#fef9c3", color: "#854d0e" },
};

function Badge({ status }) {
  const s = statusColors[status] || { bg: "#f3f4f6", color: "#374151" };
  return (
    <span style={{ background: s.bg, color: s.color, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
      {status}
    </span>
  );
}

function RoleBadge({ role }) {
  const map = { ADMIN: ["#fef3c7", "#92400e"], RECRUITER: ["#ede9fe", "#5b21b6"], JOB_SEEKER: ["#dcfce7", "#166534"] };
  const [bg, color] = map[role] || ["#f3f4f6", "#374151"];
  return <span style={{ background: bg, color, padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{role}</span>;
}

// ─── Toast ───────────────────────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  const bg = type === "success" ? "#166534" : type === "error" ? "#991b1b" : "#1e40af";
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, background: bg, color: "#fff", padding: "12px 20px", borderRadius: 10, zIndex: 9999, fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}>
      {type === "success" ? "✓" : type === "error" ? "✗" : "ℹ"} {message}
    </div>
  );
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
function Sidebar({ page, setPage }) {
  const { user, logout } = useAuth();

  const navItems = {
    ADMIN: [
      { id: "dashboard", icon: "⊞", label: "Dashboard" },
      { id: "jobs", icon: "💼", label: "Job Listings" },
      { id: "users", icon: "👥", label: "User Manager" },
      { id: "applications", icon: "📋", label: "All Applications" },
      { id: "search", icon: "🔍", label: "AI Search" },
    ],
    RECRUITER: [
      { id: "dashboard", icon: "⊞", label: "Dashboard" },
      { id: "myjobs", icon: "💼", label: "My Jobs" },
      { id: "postjob", icon: "➕", label: "Post a Job" },
      { id: "applications", icon: "📋", label: "Applications" },
      { id: "search", icon: "🔍", label: "AI Search" },
    ],
    JOB_SEEKER: [
      { id: "dashboard", icon: "⊞", label: "Dashboard" },
      { id: "jobs", icon: "💼", label: "Browse Jobs" },
      { id: "myapps", icon: "📋", label: "My Applications" },
      { id: "search", icon: "🔍", label: "AI Search" },
      { id: "profile", icon: "👤", label: "My Profile" },
    ],
  };

  const items = navItems[user?.role] || [];

  return (
    <div style={{ width: 220, background: "linear-gradient(160deg,#1e3a5f 0%,#0f2540 100%)", color: "#fff", display: "flex", flexDirection: "column", minHeight: "100vh", flexShrink: 0 }}>
      <div style={{ padding: "20px 16px 12px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#3b82f6,#06b6d4)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🏢</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: 0.3 }}>JobPortal</div>
            <div style={{ fontSize: 10, opacity: 0.6 }}>Career Platform</div>
          </div>
        </div>
      </div>

      <div style={{ padding: "12px 10px", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 8, padding: "10px 12px" }}>
          <div style={{ fontWeight: 600, fontSize: 13 }}>{user?.name}</div>
          <div style={{ opacity: 0.5, fontSize: 11, marginTop: 2 }}>{user?.email}</div>
          <div style={{ marginTop: 5 }}><RoleBadge role={user?.role} /></div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: "12px 8px" }}>
        {items.map(item => (
          <button key={item.id} onClick={() => setPage(item.id)}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, border: "none", background: page === item.id ? "rgba(59,130,246,0.3)" : "transparent", color: page === item.id ? "#93c5fd" : "rgba(255,255,255,0.75)", cursor: "pointer", fontSize: 13, fontWeight: page === item.id ? 600 : 400, marginBottom: 2, textAlign: "left", transition: "all 0.15s" }}>
            <span style={{ fontSize: 16 }}>{item.icon}</span> {item.label}
          </button>
        ))}
      </nav>

      <div style={{ padding: "12px 8px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
        <button onClick={logout}
          style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "rgba(255,255,255,0.7)", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
          🚪 Logout
        </button>
      </div>
    </div>
  );
}

// ─── Header ───────────────────────────────────────────────────────────────────
function Header({ title }) {
  const { user } = useAuth();
  return (
    <div style={{ background: "#fff", borderBottom: "1px solid #e5e7eb", padding: "14px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#111827" }}>{title}</h2>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14 }}>
          {user?.name?.[0]}
        </div>
        <span style={{ fontSize: 14, fontWeight: 600, color: "#374151" }}>{user?.name}</span>
      </div>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, color }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "20px 22px", display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{icon}</div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 700, color: "#111827" }}>{value}</div>
        <div style={{ fontSize: 13, color: "#6b7280", marginTop: 2 }}>{label}</div>
      </div>
    </div>
  );
}

// ─── Job Card ─────────────────────────────────────────────────────────────────
function JobCard({ job, onView, onApply, applied, role }) {
  const typeColor = { Remote: "#d1fae5", "On-site": "#dbeafe", Hybrid: "#fef3c7" };
  return (
    <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20, transition: "box-shadow 0.2s", cursor: "pointer" }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.08)"}
      onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 16, color: "#111827", marginBottom: 3 }}>{job.title}</div>
          <div style={{ color: "#3b82f6", fontWeight: 600, fontSize: 13 }}>{job.company}</div>
        </div>
        <span style={{ background: typeColor[job.type] || "#f3f4f6", color: "#374151", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600 }}>{job.type}</span>
      </div>
      <div style={{ display: "flex", gap: 16, fontSize: 12, color: "#6b7280", marginBottom: 12 }}>
        <span>📍 {job.location}</span>
        <span>⏱ {job.experience}</span>
        <span>💰 {job.salary}</span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {job.skills.map(s => (
          <span key={s} style={{ background: "#eff6ff", color: "#1d4ed8", padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 500 }}>{s}</span>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => onView(job)} style={{ flex: 1, padding: "8px 0", border: "1px solid #e5e7eb", borderRadius: 8, background: "#fff", color: "#374151", cursor: "pointer", fontSize: 13, fontWeight: 500 }}>View Details</button>
        {role === "JOB_SEEKER" && (
          <button onClick={() => !applied && onApply(job)}
            style={{ flex: 1, padding: "8px 0", border: "none", borderRadius: 8, background: applied ? "#d1fae5" : "linear-gradient(90deg,#3b82f6,#06b6d4)", color: applied ? "#065f46" : "#fff", cursor: applied ? "default" : "pointer", fontSize: 13, fontWeight: 600 }}>
            {applied ? "✓ Applied" : "Apply Now"}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children, width = 500 }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: "#fff", borderRadius: 14, width: "100%", maxWidth: width, maxHeight: "90vh", overflow: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 24px", borderBottom: "1px solid #e5e7eb" }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#111827" }}>{title}</h3>
          <button onClick={onClose} style={{ border: "none", background: "#f3f4f6", width: 30, height: 30, borderRadius: "50%", cursor: "pointer", fontSize: 16 }}>✕</button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  );
}

function FormField({ label, type = "text", value, onChange, placeholder, options, required }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>{label}{required && <span style={{ color: "#ef4444" }}>*</span>}</label>
      {type === "select" ? (
        <select value={value} onChange={e => onChange(e.target.value)}
          style={{ width: "100%", padding: "9px 12px", border: "1px solid #d1d5db", borderRadius: 8, fontSize: 14, background: "#fff", color: "#111827" }}>
          <option value="">Select...</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : type === "textarea" ? (
        <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={4}
          style={{ width: "100%", padding: "9px 12px", border: "1px solid #d1d5db", borderRadius: 8, fontSize: 14, resize: "vertical", boxSizing: "border-box", color: "#111827" }} />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          style={{ width: "100%", padding: "9px 12px", border: "1px solid #d1d5db", borderRadius: 8, fontSize: 14, boxSizing: "border-box", color: "#111827" }} />
      )}
    </div>
  );
}

// ─── Dashboard Pages ───────────────────────────────────────────────────────────
function DashboardAdmin({ setPage }) {
  const jobs = getJobs(), users = getUsers(), apps = getApps();
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Jobs" value={jobs.length} icon="💼" color="#3b82f6" />
        <StatCard label="Total Users" value={users.length} icon="👥" color="#8b5cf6" />
        <StatCard label="Applications" value={apps.length} icon="📋" color="#06b6d4" />
        <StatCard label="Active Jobs" value={jobs.filter(j => j.active).length} icon="✅" color="#10b981" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20 }}>
          <h4 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 700, color: "#111827" }}>Recent Jobs</h4>
          {jobs.slice(0, 4).map(j => (
            <div key={j.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f3f4f6", fontSize: 13 }}>
              <span style={{ fontWeight: 500, color: "#111827" }}>{j.title}</span>
              <span style={{ color: "#6b7280" }}>{j.company}</span>
            </div>
          ))}
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20 }}>
          <h4 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 700, color: "#111827" }}>Application Status</h4>
          {["Applied", "Shortlisted", "Selected", "Rejected"].map(s => (
            <div key={s} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f3f4f6", fontSize: 13 }}>
              <Badge status={s} />
              <span style={{ fontWeight: 600, color: "#111827" }}>{apps.filter(a => a.status === s).length}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DashboardRecruiter({ setPage }) {
  const { user } = useAuth();
  const jobs = getJobs().filter(j => j.recruiterId === user.id);
  const apps = getApps().filter(a => jobs.some(j => j.id === a.jobId));
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="My Jobs Posted" value={jobs.length} icon="💼" color="#3b82f6" />
        <StatCard label="Total Applications" value={apps.length} icon="📋" color="#8b5cf6" />
        <StatCard label="Shortlisted" value={apps.filter(a => a.status === "Shortlisted").length} icon="⭐" color="#10b981" />
      </div>
      <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20 }}>
        <h4 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 700 }}>Recent Applications</h4>
        {apps.length === 0 ? <p style={{ color: "#9ca3af", fontSize: 13 }}>No applications yet.</p> :
          apps.slice(0, 5).map(a => {
            const job = jobs.find(j => j.id === a.jobId);
            const allUsers = getUsers();
            const applicant = allUsers.find(u => u.id === a.userId);
            return (
              <div key={a.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f3f4f6", fontSize: 13 }}>
                <div><span style={{ fontWeight: 600, color: "#111827" }}>{applicant?.name}</span><span style={{ color: "#6b7280" }}> → {job?.title}</span></div>
                <Badge status={a.status} />
              </div>
            );
          })}
      </div>
    </div>
  );
}

function DashboardSeeker({ setPage }) {
  const { user } = useAuth();
  const apps = getApps().filter(a => a.userId === user.id);
  const jobs = getJobs();
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Applied" value={apps.length} icon="📤" color="#3b82f6" />
        <StatCard label="Shortlisted" value={apps.filter(a => a.status === "Shortlisted").length} icon="⭐" color="#10b981" />
        <StatCard label="Selected" value={apps.filter(a => a.status === "Selected").length} icon="🎉" color="#f59e0b" />
        <StatCard label="Available Jobs" value={jobs.length} icon="💼" color="#8b5cf6" />
      </div>
      <div style={{ background: "linear-gradient(120deg,#1e40af,#0891b2)", borderRadius: 14, padding: 24, color: "#fff", marginBottom: 16 }}>
        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Welcome back, {user.name}! 👋</div>
        <div style={{ opacity: 0.85, fontSize: 14 }}>You have {apps.filter(a => a.status === "Shortlisted").length} shortlisted applications. Keep going!</div>
      </div>
      <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20 }}>
        <h4 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 700 }}>My Applications</h4>
        {apps.length === 0 ? <p style={{ color: "#9ca3af", fontSize: 13 }}>No applications yet. Browse jobs to get started!</p> :
          apps.map(a => {
            const job = jobs.find(j => j.id === a.jobId);
            return (
              <div key={a.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f3f4f6", fontSize: 13 }}>
                <div>
                  <div style={{ fontWeight: 600, color: "#111827" }}>{job?.title}</div>
                  <div style={{ color: "#6b7280", fontSize: 12 }}>{job?.company} · Applied {a.appliedDate}</div>
                </div>
                <Badge status={a.status} />
              </div>
            );
          })}
      </div>
    </div>
  );
}

// ─── Pages ─────────────────────────────────────────────────────────────────────
function JobsPage({ setPage, toastMsg }) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState(getJobs());
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterLoc, setFilterLoc] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyJob, setApplyJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const apps = getApps();

  const locations = [...new Set(jobs.map(j => j.location))];
  const filtered = jobs.filter(j =>
    (j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase()) || j.skills.some(s => s.toLowerCase().includes(search.toLowerCase()))) &&
    (!filterType || j.type === filterType) &&
    (!filterLoc || j.location === filterLoc)
  );

  const handleApply = () => {
    if (!coverLetter.trim()) { toastMsg("Please write a cover letter", "error"); return; }
    const existing = apps.find(a => a.jobId === applyJob.id && a.userId === user.id);
    if (existing) { toastMsg("Already applied!", "error"); return; }
    const newApp = { id: Date.now(), jobId: applyJob.id, userId: user.id, status: "Applied", appliedDate: new Date().toISOString().split("T")[0], coverLetter, resumeName: "Resume.pdf" };
    saveApps([...apps, newApp]);
    setApplyJob(null); setCoverLetter("");
    toastMsg("Application submitted successfully! ✓", "success");
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search by title, company, skill..."
          style={{ flex: 2, minWidth: 200, padding: "10px 14px", border: "1px solid #d1d5db", borderRadius: 9, fontSize: 14 }} />
        <select value={filterType} onChange={e => setFilterType(e.target.value)}
          style={{ padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 9, fontSize: 14, background: "#fff" }}>
          <option value="">All Types</option>
          {["Remote", "On-site", "Hybrid"].map(t => <option key={t}>{t}</option>)}
        </select>
        <select value={filterLoc} onChange={e => setFilterLoc(e.target.value)}
          style={{ padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 9, fontSize: 14, background: "#fff" }}>
          <option value="">All Locations</option>
          {locations.map(l => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 14 }}>{filtered.length} jobs found</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 16 }}>
        {filtered.map(job => (
          <JobCard key={job.id} job={job}
            onView={setSelectedJob}
            onApply={setApplyJob}
            applied={apps.some(a => a.jobId === job.id && a.userId === user?.id)}
            role={user?.role}
          />
        ))}
      </div>

      {selectedJob && (
        <Modal title={selectedJob.title} onClose={() => setSelectedJob(null)} width={600}>
          <div style={{ marginBottom: 16 }}>
            <div style={{ color: "#3b82f6", fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{selectedJob.company}</div>
            <div style={{ display: "flex", gap: 16, fontSize: 13, color: "#6b7280", marginBottom: 12 }}>
              <span>📍 {selectedJob.location}</span>
              <span>⏱ {selectedJob.experience}</span>
              <span>💰 {selectedJob.salary}</span>
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              {selectedJob.skills.map(s => <span key={s} style={{ background: "#eff6ff", color: "#1d4ed8", padding: "3px 10px", borderRadius: 6, fontSize: 12, fontWeight: 500 }}>{s}</span>)}
            </div>
            <p style={{ color: "#374151", lineHeight: 1.7, fontSize: 14 }}>{selectedJob.description}</p>
            <div style={{ fontSize: 12, color: "#9ca3af" }}>Posted: {selectedJob.posted}</div>
          </div>
          {user?.role === "JOB_SEEKER" && (
            <button onClick={() => { setSelectedJob(null); setApplyJob(selectedJob); }}
              style={{ width: "100%", padding: "12px", border: "none", borderRadius: 9, background: "linear-gradient(90deg,#3b82f6,#06b6d4)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 15 }}>
              Apply Now →
            </button>
          )}
        </Modal>
      )}

      {applyJob && (
        <Modal title={`Apply: ${applyJob.title}`} onClose={() => setApplyJob(null)}>
          <div style={{ marginBottom: 14, padding: 12, background: "#f0f9ff", borderRadius: 8, fontSize: 13 }}>
            <div style={{ fontWeight: 600 }}>{applyJob.company}</div>
            <div style={{ color: "#6b7280" }}>{applyJob.location} · {applyJob.type}</div>
          </div>
          <FormField label="Cover Letter" type="textarea" value={coverLetter} onChange={setCoverLetter} placeholder="Why are you a good fit for this role?" required />
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 5 }}>Resume</label>
            <div style={{ border: "2px dashed #d1d5db", borderRadius: 8, padding: 20, textAlign: "center", color: "#9ca3af", fontSize: 13 }}>📎 Resume.pdf (default)</div>
          </div>
          <button onClick={handleApply}
            style={{ width: "100%", padding: 12, border: "none", borderRadius: 9, background: "linear-gradient(90deg,#3b82f6,#06b6d4)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 15 }}>
            Submit Application
          </button>
        </Modal>
      )}
    </div>
  );
}

function MyApplicationsPage() {
  const { user } = useAuth();
  const [apps, setApps] = useState(getApps().filter(a => a.userId === user.id));
  const jobs = getJobs();

  return (
    <div>
      {apps.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#9ca3af" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
          <div style={{ fontSize: 16, fontWeight: 600 }}>No applications yet</div>
          <div style={{ fontSize: 13 }}>Browse jobs and start applying!</div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {apps.map(a => {
            const job = jobs.find(j => j.id === a.jobId);
            return (
              <div key={a.id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: "#111827", marginBottom: 3 }}>{job?.title}</div>
                  <div style={{ color: "#3b82f6", fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{job?.company}</div>
                  <div style={{ fontSize: 12, color: "#9ca3af" }}>📍 {job?.location} · Applied on {a.appliedDate}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <Badge status={a.status} />
                  <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 6 }}>📎 {a.resumeName}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AllApplicationsPage({ toastMsg }) {
  const { user } = useAuth();
  const [apps, setApps] = useState(getApps());
  const jobs = getJobs();
  const users = getUsers();

  const updateStatus = (id, status) => {
    const updated = apps.map(a => a.id === id ? { ...a, status } : a);
    saveApps(updated);
    setApps(updated);
    toastMsg("Status updated!", "success");
  };

  const filteredApps = user.role === "RECRUITER"
    ? apps.filter(a => jobs.filter(j => j.recruiterId === user.id).some(j => j.id === a.jobId))
    : apps;

  return (
    <div>
      <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f9fafb" }}>
              {["#", "Applicant", "Job", "Company", "Applied", "Status", "Action"].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600, color: "#374151", borderBottom: "1px solid #e5e7eb" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredApps.map((a, i) => {
              const job = jobs.find(j => j.id === a.jobId);
              const applicant = users.find(u => u.id === a.userId);
              return (
                <tr key={a.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                  <td style={{ padding: "12px 16px", color: "#9ca3af" }}>{i + 1}</td>
                  <td style={{ padding: "12px 16px", fontWeight: 600, color: "#111827" }}>{applicant?.name}</td>
                  <td style={{ padding: "12px 16px", color: "#374151" }}>{job?.title}</td>
                  <td style={{ padding: "12px 16px", color: "#6b7280" }}>{job?.company}</td>
                  <td style={{ padding: "12px 16px", color: "#9ca3af" }}>{a.appliedDate}</td>
                  <td style={{ padding: "12px 16px" }}><Badge status={a.status} /></td>
                  <td style={{ padding: "12px 16px" }}>
                    <select value={a.status} onChange={e => updateStatus(a.id, e.target.value)}
                      style={{ padding: "5px 8px", border: "1px solid #d1d5db", borderRadius: 6, fontSize: 12, background: "#fff" }}>
                      {["Applied", "Shortlisted", "Rejected", "Selected"].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PostJobPage({ toastMsg, setPage }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ title: "", company: "", location: "", type: "", experience: "", salary: "", skills: "", description: "" });
  const f = (k) => (v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = () => {
    if (!form.title || !form.company || !form.location || !form.type || !form.description) {
      toastMsg("Please fill all required fields", "error"); return;
    }
    const jobs = getJobs();
    const newJob = {
      id: Date.now(), ...form,
      skills: form.skills.split(",").map(s => s.trim()).filter(Boolean),
      posted: new Date().toISOString().split("T")[0],
      recruiterId: user.id, active: true
    };
    saveJobs([...jobs, newJob]);
    toastMsg("Job posted successfully!", "success");
    setPage("myjobs");
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto" }}>
      <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 28 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <FormField label="Job Title" value={form.title} onChange={f("title")} placeholder="e.g. Senior React Developer" required />
          <FormField label="Company" value={form.company} onChange={f("company")} placeholder="e.g. TechCorp" required />
          <FormField label="Location" value={form.location} onChange={f("location")} placeholder="e.g. Hyderabad" required />
          <FormField label="Job Type" type="select" value={form.type} onChange={f("type")} options={["Remote", "On-site", "Hybrid"]} required />
          <FormField label="Experience Required" value={form.experience} onChange={f("experience")} placeholder="e.g. 2-4 years" />
          <FormField label="Salary" value={form.salary} onChange={f("salary")} placeholder="e.g. ₹12-18 LPA" />
        </div>
        <FormField label="Skills (comma-separated)" value={form.skills} onChange={f("skills")} placeholder="React, Node.js, TypeScript" />
        <FormField label="Job Description" type="textarea" value={form.description} onChange={f("description")} placeholder="Describe the role, responsibilities..." required />
        <button onClick={handleSubmit}
          style={{ width: "100%", padding: "13px", border: "none", borderRadius: 10, background: "linear-gradient(90deg,#3b82f6,#06b6d4)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 15 }}>
          Post Job →
        </button>
      </div>
    </div>
  );
}

function MyJobsPage({ toastMsg }) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState(getJobs().filter(j => j.recruiterId === user.id));
  const apps = getApps();

  const deleteJob = (id) => {
    const updated = getJobs().filter(j => j.id !== id);
    saveJobs(updated);
    setJobs(updated.filter(j => j.recruiterId === user.id));
    toastMsg("Job deleted", "success");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {jobs.length === 0 ? (
        <div style={{ textAlign: "center", padding: 60, color: "#9ca3af" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>💼</div>
          <div style={{ fontSize: 16, fontWeight: 600 }}>No jobs posted yet</div>
        </div>
      ) : jobs.map(j => (
        <div key={j.id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: "#111827", marginBottom: 4 }}>{j.title}</div>
            <div style={{ color: "#3b82f6", fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{j.company}</div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>📍 {j.location} · {j.type} · Posted {j.posted}</div>
            <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>
              📋 {apps.filter(a => a.jobId === j.id).length} applications
            </div>
          </div>
          <button onClick={() => deleteJob(j.id)}
            style={{ padding: "7px 14px", border: "1px solid #fecaca", borderRadius: 8, background: "#fff", color: "#dc2626", cursor: "pointer", fontSize: 13 }}>
            🗑 Delete
          </button>
        </div>
      ))}
    </div>
  );
}

function UsersPage({ toastMsg }) {
  const [users, setUsers] = useState(getUsers());
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "", role: "" });
  const f = k => v => setForm(p => ({ ...p, [k]: v }));

  const openAdd = () => { setForm({ name: "", phone: "", email: "", password: "", role: "" }); setEditUser(null); setShowModal(true); };
  const openEdit = (u) => { setForm({ name: u.name, phone: u.phone, email: u.email, password: u.password, role: u.role }); setEditUser(u); setShowModal(true); };

  const save = () => {
    if (!form.name || !form.email || !form.role) { toastMsg("Fill all required fields", "error"); return; }
    let updated;
    if (editUser) {
      updated = users.map(u => u.id === editUser.id ? { ...u, ...form } : u);
    } else {
      const newUser = { id: Date.now(), ...form };
      updated = [...users, newUser];
    }
    saveUsers(updated);
    setUsers(updated);
    setShowModal(false);
    toastMsg(editUser ? "User updated!" : "User added!", "success");
  };

  const deleteUser = (id) => {
    const updated = users.filter(u => u.id !== id);
    saveUsers(updated);
    setUsers(updated);
    toastMsg("User deleted", "success");
  };

  return (
    <div>
      <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f9fafb" }}>
              {["#", "Full Name", "Phone", "Email", "Role", "Actions"].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600, color: "#374151", borderBottom: "1px solid #e5e7eb" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={u.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                <td style={{ padding: "12px 16px", color: "#9ca3af" }}>{i + 1}</td>
                <td style={{ padding: "12px 16px", fontWeight: 600, color: "#111827" }}>{u.name}</td>
                <td style={{ padding: "12px 16px", color: "#374151" }}>{u.phone}</td>
                <td style={{ padding: "12px 16px", color: "#6b7280" }}>{u.email}</td>
                <td style={{ padding: "12px 16px" }}><RoleBadge role={u.role} /></td>
                <td style={{ padding: "12px 16px", display: "flex", gap: 8 }}>
                  <button onClick={() => openEdit(u)} style={{ padding: "5px 10px", border: "1px solid #fef3c7", borderRadius: 6, background: "#fffbeb", color: "#92400e", cursor: "pointer", fontSize: 12 }}>✏️ Edit</button>
                  <button onClick={() => deleteUser(u.id)} style={{ padding: "5px 10px", border: "1px solid #fecaca", borderRadius: 6, background: "#fff5f5", color: "#dc2626", cursor: "pointer", fontSize: 12 }}>🗑 Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 16 }}>
        <button onClick={openAdd}
          style={{ padding: "10px 20px", border: "none", borderRadius: 9, background: "#16a34a", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 14 }}>
          + Add New User
        </button>
      </div>

      {showModal && (
        <Modal title={editUser ? "Edit User" : "New User"} onClose={() => setShowModal(false)}>
          <FormField label="Full Name" value={form.name} onChange={f("name")} placeholder="John Doe" required />
          <FormField label="Phone Number" value={form.phone} onChange={f("phone")} placeholder="9999999999" />
          <FormField label="Role" type="select" value={form.role} onChange={f("role")} options={["ADMIN", "RECRUITER", "JOB_SEEKER"]} required />
          <FormField label="Email" type="email" value={form.email} onChange={f("email")} placeholder="user@example.com" required />
          <FormField label="Password" type="password" value={form.password} onChange={f("password")} placeholder="••••••••" />
          <button onClick={save}
            style={{ width: "100%", padding: 12, border: "none", borderRadius: 9, background: "#16a34a", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 15 }}>
            Save
          </button>
        </Modal>
      )}
    </div>
  );
}

function ProfilePage({ toastMsg }) {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || "", email: user.email });
  const f = k => v => setForm(p => ({ ...p, [k]: v }));

  const save = () => {
    const users = getUsers();
    const updated = users.map(u => u.id === user.id ? { ...u, ...form } : u);
    saveUsers(updated);
    setUser({ ...user, ...form });
    toastMsg("Profile updated!", "success");
  };

  return (
    <div style={{ maxWidth: 500, margin: "0 auto" }}>
      <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 28 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 28, margin: "0 auto 12px" }}>
            {user.name[0]}
          </div>
          <div style={{ fontWeight: 700, fontSize: 18 }}>{user.name}</div>
          <RoleBadge role={user.role} />
        </div>
        <FormField label="Full Name" value={form.name} onChange={f("name")} required />
        <FormField label="Phone" value={form.phone} onChange={f("phone")} />
        <FormField label="Email" type="email" value={form.email} onChange={f("email")} required />
        <button onClick={save}
          style={{ width: "100%", padding: 12, border: "none", borderRadius: 9, background: "linear-gradient(90deg,#3b82f6,#06b6d4)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 15 }}>
          Save Changes
        </button>
      </div>
    </div>
  );
}

function SearchPage({ toastMsg }) {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [applyJob, setApplyJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");

  const semanticSearch = async () => {
    if (!query.trim()) return;
    setLoading(true); setSearched(false);
    try {
      const jobs = getJobs();
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are a job search assistant. Given a user's search query and a list of jobs, return the IDs of the most relevant jobs (maximum 5) as a JSON array.\n\nUser query: "${query}"\n\nJobs:\n${JSON.stringify(jobs.map(j => ({ id: j.id, title: j.title, skills: j.skills, type: j.type, experience: j.experience, company: j.company, description: j.description.substring(0, 100) })))}\n\nReturn ONLY a JSON array of job IDs, most relevant first. Example: [3,1,5]`
          }]
        })
      });
      const data = await response.json();
      const text = data.content?.[0]?.text || "[]";
      const ids = JSON.parse(text.replace(/```json?|```/g, "").trim());
      setResults(jobs.filter(j => ids.includes(j.id)).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)));
    } catch {
      const q = query.toLowerCase();
      const jobs = getJobs();
      setResults(jobs.filter(j =>
        j.title.toLowerCase().includes(q) || j.skills.some(s => s.toLowerCase().includes(q)) ||
        j.description.toLowerCase().includes(q) || j.type.toLowerCase().includes(q)
      ));
    }
    setLoading(false); setSearched(true);
  };

  const apps = getApps();

  const handleApply = () => {
    if (!coverLetter.trim()) { toastMsg("Please write a cover letter", "error"); return; }
    const newApp = { id: Date.now(), jobId: applyJob.id, userId: user.id, status: "Applied", appliedDate: new Date().toISOString().split("T")[0], coverLetter, resumeName: "Resume.pdf" };
    saveApps([...apps, newApp]);
    setApplyJob(null); setCoverLetter("");
    toastMsg("Application submitted! ✓", "success");
  };

  const suggestions = ["Software developer jobs for freshers", "Remote cloud engineering roles", "React developer Hyderabad", "Data engineering jobs", "Android developer Bengaluru"];

  return (
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <div style={{ background: "linear-gradient(120deg,#1e40af,#0891b2)", borderRadius: 16, padding: "28px 32px", marginBottom: 24, color: "#fff" }}>
        <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.8, marginBottom: 6 }}>🤖 AI-Powered Semantic Search</div>
        <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 16 }}>Find your perfect job with natural language</div>
        <div style={{ display: "flex", gap: 10 }}>
          <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && semanticSearch()}
            placeholder="e.g. Remote Python jobs for freshers..."
            style={{ flex: 1, padding: "12px 16px", borderRadius: 10, border: "none", fontSize: 15, color: "#111" }} />
          <button onClick={semanticSearch} disabled={loading}
            style={{ padding: "12px 24px", border: "none", borderRadius: 10, background: "#fff", color: "#1e40af", fontWeight: 700, cursor: "pointer", fontSize: 15 }}>
            {loading ? "..." : "Search →"}
          </button>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          {suggestions.map(s => (
            <button key={s} onClick={() => { setQuery(s); }}
              style={{ padding: "4px 12px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.1)", color: "#fff", cursor: "pointer", fontSize: 12 }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading && <div style={{ textAlign: "center", padding: 40, color: "#6b7280" }}>🤖 AI is finding the best matches...</div>}

      {searched && !loading && (
        <div>
          <div style={{ fontSize: 13, color: "#6b7280", marginBottom: 14 }}>Found {results.length} matching jobs for "{query}"</div>
          {results.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: "#9ca3af" }}>No matching jobs found. Try a different query.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {results.map((job, i) => (
                <div key={job.id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{ background: "#dbeafe", color: "#1e40af", padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>#{i + 1} match</span>
                      <span style={{ fontWeight: 700, fontSize: 15, color: "#111827" }}>{job.title}</span>
                    </div>
                    <div style={{ color: "#3b82f6", fontWeight: 600, fontSize: 13, marginBottom: 6 }}>{job.company} · {job.location}</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {job.skills.map(s => <span key={s} style={{ background: "#eff6ff", color: "#1d4ed8", padding: "2px 8px", borderRadius: 6, fontSize: 11 }}>{s}</span>)}
                    </div>
                  </div>
                  {user?.role === "JOB_SEEKER" && (
                    <button onClick={() => setApplyJob(job)} disabled={apps.some(a => a.jobId === job.id && a.userId === user.id)}
                      style={{ marginLeft: 16, padding: "8px 18px", border: "none", borderRadius: 8, background: apps.some(a => a.jobId === job.id && a.userId === user.id) ? "#d1fae5" : "linear-gradient(90deg,#3b82f6,#06b6d4)", color: apps.some(a => a.jobId === job.id && a.userId === user.id) ? "#065f46" : "#fff", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
                      {apps.some(a => a.jobId === job.id && a.userId === user.id) ? "✓ Applied" : "Apply"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {applyJob && (
        <Modal title={`Apply: ${applyJob.title}`} onClose={() => setApplyJob(null)}>
          <FormField label="Cover Letter" type="textarea" value={coverLetter} onChange={setCoverLetter} placeholder="Why are you a good fit?" required />
          <button onClick={handleApply}
            style={{ width: "100%", padding: 12, border: "none", borderRadius: 9, background: "linear-gradient(90deg,#3b82f6,#06b6d4)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 15 }}>
            Submit Application
          </button>
        </Modal>
      )}
    </div>
  );
}

// ─── App Shell ─────────────────────────────────────────────────────────────────
function AppShell() {
  const { user } = useAuth();
  const [page, setPage] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const toastMsg = (msg, type = "success") => setToast({ msg, type });

  const defaultPages = { ADMIN: "dashboard", RECRUITER: "dashboard", JOB_SEEKER: "dashboard" };

  const pageMap = {
    ADMIN: { dashboard: ["Admin Dashboard", <DashboardAdmin setPage={setPage} />], jobs: ["Job Listings", <JobsPage setPage={setPage} toastMsg={toastMsg} />], users: ["User Manager", <UsersPage toastMsg={toastMsg} />], applications: ["All Applications", <AllApplicationsPage toastMsg={toastMsg} />], search: ["AI Semantic Search", <SearchPage toastMsg={toastMsg} />] },
    RECRUITER: { dashboard: ["Dashboard", <DashboardRecruiter setPage={setPage} />], myjobs: ["My Jobs", <MyJobsPage toastMsg={toastMsg} />], postjob: ["Post a Job", <PostJobPage toastMsg={toastMsg} setPage={setPage} />], applications: ["Applications", <AllApplicationsPage toastMsg={toastMsg} />], search: ["AI Semantic Search", <SearchPage toastMsg={toastMsg} />] },
    JOB_SEEKER: { dashboard: ["Dashboard", <DashboardSeeker setPage={setPage} />], jobs: ["Browse Jobs", <JobsPage setPage={setPage} toastMsg={toastMsg} />], myapps: ["My Applications", <MyApplicationsPage />], search: ["AI Semantic Search", <SearchPage toastMsg={toastMsg} />], profile: ["My Profile", <ProfilePage toastMsg={toastMsg} />] },
  };

  const [title, content] = pageMap[user.role]?.[page] || ["Dashboard", null];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f3f4f6", fontFamily: "'Segoe UI', sans-serif" }}>
      <Sidebar page={page} setPage={setPage} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh", overflow: "auto" }}>
        <Header title={title} />
        <div style={{ flex: 1, padding: "24px 28px" }}>{content}</div>
        <div style={{ textAlign: "center", padding: "14px", fontSize: 12, color: "#9ca3af", borderTop: "1px solid #e5e7eb", background: "#fff" }}>
          Copyright © 2026. JobPortal — All rights reserved.
        </div>
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

// ─── Auth Pages ────────────────────────────────────────────────────────────────
function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "JOB_SEEKER", phone: "" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const f = k => v => setForm(p => ({ ...p, [k]: v }));

  const handleLogin = () => {
    setError("");
    const users = getUsers();
    const user = users.find(u => u.email === form.email && u.password === form.password);
    if (!user) { setError("Invalid email or password"); return; }
    login(user);
  };

  const handleRegister = () => {
    setError("");
    if (!form.name || !form.email || !form.password) { setError("Fill all required fields"); return; }
    const users = getUsers();
    if (users.some(u => u.email === form.email)) { setError("Email already registered"); return; }
    const newUser = { id: Date.now(), name: form.name, email: form.email, password: form.password, role: form.role, phone: form.phone };
    saveUsers([...users, newUser]);
    login(newUser);
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#0f172a 0%,#1e3a5f 50%,#0891b2 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', sans-serif", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 440 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ width: 60, height: 60, background: "linear-gradient(135deg,#3b82f6,#06b6d4)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 12px" }}>🏢</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#fff", letterSpacing: -0.5 }}>JobPortal</div>
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>Your Career, Your Future</div>
        </div>

        <div style={{ background: "#fff", borderRadius: 18, padding: 32, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
          <div style={{ display: "flex", background: "#f3f4f6", borderRadius: 10, padding: 4, marginBottom: 24 }}>
            {["login", "register"].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }}
                style={{ flex: 1, padding: "8px", border: "none", borderRadius: 8, background: mode === m ? "#fff" : "transparent", color: mode === m ? "#111827" : "#6b7280", fontWeight: mode === m ? 700 : 400, cursor: "pointer", fontSize: 14, boxShadow: mode === m ? "0 1px 4px rgba(0,0,0,0.1)" : "none" }}>
                {m === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          {error && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "10px 14px", color: "#dc2626", fontSize: 13, marginBottom: 16 }}>⚠ {error}</div>}

          {mode === "login" ? (
            <>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>Email</label>
                <input type="email" value={form.email} onChange={e => f("email")(e.target.value)} placeholder="you@example.com"
                  style={{ width: "100%", padding: "11px 14px", border: "1px solid #d1d5db", borderRadius: 9, fontSize: 14, boxSizing: "border-box", color: "#111827" }} />
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>Password</label>
                <input type="password" value={form.password} onChange={e => f("password")(e.target.value)} placeholder="••••••••"
                  style={{ width: "100%", padding: "11px 14px", border: "1px solid #d1d5db", borderRadius: 9, fontSize: 14, boxSizing: "border-box" }} />
              </div>
              <button onClick={handleLogin}
                style={{ width: "100%", padding: 13, border: "none", borderRadius: 10, background: "linear-gradient(90deg,#3b82f6,#06b6d4)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 15 }}>
                Sign In →
              </button>
              <div style={{ marginTop: 16, padding: 12, background: "#f0f9ff", borderRadius: 8, fontSize: 12, color: "#0369a1" }}>
                <strong>Demo:</strong> admin@jobportal.com / admin123 · ravi@recruiter.com / pass123 · priya@seeker.com / pass123
              </div>
            </>
          ) : (
            <>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>Full Name<span style={{ color: "#ef4444" }}>*</span></label>
                <input value={form.name} onChange={e => f("name")(e.target.value)} placeholder="John Doe"
                  style={{ width: "100%", padding: "11px 14px", border: "1px solid #d1d5db", borderRadius: 9, fontSize: 14, boxSizing: "border-box", color: "#111827" }} />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>Phone</label>
                <input value={form.phone} onChange={e => f("phone")(e.target.value)} placeholder="9999999999"
                  style={{ width: "100%", padding: "11px 14px", border: "1px solid #d1d5db", borderRadius: 9, fontSize: 14, boxSizing: "border-box", color: "#111827" }} />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>Role<span style={{ color: "#ef4444" }}>*</span></label>
                <select value={form.role} onChange={e => f("role")(e.target.value)}
                  style={{ width: "100%", padding: "11px 14px", border: "1px solid #d1d5db", borderRadius: 9, fontSize: 14, background: "#fff", color: "#111827" }}>
                  <option value="JOB_SEEKER">Job Seeker</option>
                  <option value="RECRUITER">Recruiter</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>Email<span style={{ color: "#ef4444" }}>*</span></label>
                <input type="email" value={form.email} onChange={e => f("email")(e.target.value)} placeholder="you@example.com"
                  style={{ width: "100%", padding: "11px 14px", border: "1px solid #d1d5db", borderRadius: 9, fontSize: 14, boxSizing: "border-box", color: "#111827" }} />
              </div>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>Password<span style={{ color: "#ef4444" }}>*</span></label>
                <input type="password" value={form.password} onChange={e => f("password")(e.target.value)} placeholder="••••••••"
                  style={{ width: "100%", padding: "11px 14px", border: "1px solid #d1d5db", borderRadius: 9, fontSize: 14, boxSizing: "border-box" }} />
              </div>
              <button onClick={handleRegister}
                style={{ width: "100%", padding: 13, border: "none", borderRadius: 10, background: "linear-gradient(90deg,#3b82f6,#06b6d4)", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: 15 }}>
                Create Account →
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => { seedData(); }, []);

  const login = (u) => setUser(u);
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout, setUser }}>
      {user ? <AppShell /> : <AuthPage />}
    </AuthContext.Provider>
  );
}