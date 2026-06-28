"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Code2, Plus, Trash2, Clock, FileCode, LogOut, User,
  Loader2, X, Globe, Lock,
} from "lucide-react";
import { CogentMark } from "@/components/Logo/CogentLogo";

interface Project {
  _id: string;
  name: string;
  description?: string | null;
  language: string;
  isPublic: boolean;
  updatedAt: number;
  files: { id: string }[];
}

interface DashboardClientProps {
  initialProjects: Project[];
  user: { name?: string | null; email?: string | null; image?: string | null };
}

const LANGUAGES = ["javascript", "typescript", "python", "html"];
const LANG_ICONS: Record<string, string> = {
  javascript: "🟨",
  typescript: "🔷",
  python: "🐍",
  html: "🌐",
};

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function DashboardClient({ initialProjects, user }: DashboardClientProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newLang, setNewLang] = useState("javascript");
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);

    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName.trim(), description: newDesc, language: newLang }),
    });

    if (res.ok) {
      const project = await res.json();
      router.push(`/editor/${project._id}`);
    }
    setCreating(false);
  };

  const deleteProject = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Delete this project? This cannot be undone.")) return;
    setDeletingId(id);

    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProjects((p) => p.filter((proj) => proj._id !== id));
    }
    setDeletingId(null);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0d0d0d", color: "#fff", fontFamily: "var(--font-inter), system-ui, sans-serif" }}>

      {/* Nav */}
      <nav style={{ borderBottom: "1px solid #1e1e1e", padding: "0 24px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "#fff" }}>
          <CogentMark size={26} />
          <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.02em" }}>Cogent</span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#666" }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#f26207", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600, color: "#fff", flexShrink: 0 }}>
              {user.name?.[0]?.toUpperCase() ?? <User size={12} />}
            </div>
            <span style={{ display: "none" }} className="sm-show">{user.name ?? user.email}</span>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#444", padding: 6, display: "flex", alignItems: "center", borderRadius: 6, transition: "color .15s" }}
            title="Sign out"
            onMouseOver={e => (e.currentTarget.style.color = "#fff")}
            onMouseOut={e => (e.currentTarget.style.color = "#444")}
          >
            <LogOut size={15} />
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>My Projects</h1>
            <p style={{ fontSize: 13, color: "#555", marginTop: 4 }}>
              {projects.length} project{projects.length !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            style={{ display: "flex", alignItems: "center", gap: 6, background: "#f26207", color: "#fff", border: "none", borderRadius: 9, padding: "9px 18px", fontWeight: 600, fontSize: 13, cursor: "pointer", transition: "background .15s", boxShadow: "0 2px 12px rgba(242,98,7,0.3)" }}
            onMouseOver={e => (e.currentTarget.style.background = "#d95400")}
            onMouseOut={e => (e.currentTarget.style.background = "#f26207")}
          >
            <Plus size={14} /> New project
          </button>
        </div>

        {/* Empty state */}
        {projects.length === 0 ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 0", textAlign: "center" }}>
            <FileCode size={52} color="#2a2a2a" style={{ marginBottom: 16 }} />
            <h2 style={{ fontSize: 18, fontWeight: 600, color: "#444", marginBottom: 8 }}>No projects yet</h2>
            <p style={{ fontSize: 13, color: "#333", marginBottom: 24 }}>Create your first project to start coding</p>
            <button
              onClick={() => setShowModal(true)}
              style={{ display: "flex", alignItems: "center", gap: 6, background: "#f26207", color: "#fff", border: "none", borderRadius: 9, padding: "10px 22px", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
            >
              <Plus size={14} /> Create project
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
            {projects.map((p) => (
              <Link
                key={p._id}
                href={`/editor/${p._id}`}
                style={{ display: "flex", flexDirection: "column", gap: 12, background: "#111", border: "1px solid #1e1e1e", borderRadius: 12, padding: "18px 20px", textDecoration: "none", color: "inherit", transition: "border-color .15s", position: "relative" }}
                onMouseOver={e => (e.currentTarget.style.borderColor = "#2e2e2e")}
                onMouseOut={e => (e.currentTarget.style.borderColor = "#1e1e1e")}
              >
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 22 }}>{LANG_ICONS[p.language] ?? "📁"}</span>
                    <div>
                      <h3 style={{ fontSize: 14, fontWeight: 600, color: "#e8e8e8", margin: 0, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {p.name}
                      </h3>
                      <span style={{ fontSize: 11, color: "#444", textTransform: "capitalize" }}>{p.language}</span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => deleteProject(p._id, e)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#333", padding: 4, borderRadius: 5, display: "flex", alignItems: "center", transition: "color .15s", opacity: 0 }}
                    className="delete-btn"
                    onMouseOver={e => (e.currentTarget.style.color = "#ef4444")}
                    onMouseOut={e => (e.currentTarget.style.color = "#333")}
                  >
                    {deletingId === p._id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                  </button>
                </div>

                {p.description && (
                  <p style={{ fontSize: 12, color: "#444", lineHeight: 1.5, margin: 0, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {p.description}
                  </p>
                )}

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11, color: "#333", marginTop: "auto" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <FileCode size={11} />
                    {p.files.length} file{p.files.length !== 1 ? "s" : ""}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <Clock size={11} />
                    {timeAgo(p.updatedAt)}
                  </div>
                  {p.isPublic ? <Globe size={11} color="#22c55e" /> : <Lock size={11} color="#333" />}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Create modal */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16 }}>
          <div style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: 14, width: "100%", maxWidth: 420, padding: 24, boxShadow: "0 24px 80px rgba(0,0,0,0.7)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.01em", margin: 0 }}>New Project</h2>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#555", display: "flex", alignItems: "center" }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={createProject} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, color: "#666", marginBottom: 6, fontWeight: 500 }}>Project name *</label>
                <input
                  autoFocus
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                  placeholder="my-awesome-project"
                  style={{ width: "100%", background: "#1a1a1a", border: "1px solid #2a2a2a", color: "#fff", padding: "10px 12px", borderRadius: 8, fontSize: 13, outline: "none", boxSizing: "border-box" }}
                  onFocus={e => (e.currentTarget.style.borderColor = "#f26207")}
                  onBlur={e => (e.currentTarget.style.borderColor = "#2a2a2a")}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, color: "#666", marginBottom: 6, fontWeight: 500 }}>Description</label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Optional description"
                  style={{ width: "100%", background: "#1a1a1a", border: "1px solid #2a2a2a", color: "#fff", padding: "10px 12px", borderRadius: 8, fontSize: 13, outline: "none", boxSizing: "border-box" }}
                  onFocus={e => (e.currentTarget.style.borderColor = "#f26207")}
                  onBlur={e => (e.currentTarget.style.borderColor = "#2a2a2a")}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, color: "#666", marginBottom: 8, fontWeight: 500 }}>Language</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setNewLang(lang)}
                      style={{
                        display: "flex", alignItems: "center", gap: 8,
                        padding: "10px 12px", borderRadius: 8, fontSize: 13, fontWeight: 500,
                        cursor: "pointer", transition: "all .15s",
                        background: newLang === lang ? "rgba(242,98,7,0.12)" : "#1a1a1a",
                        border: newLang === lang ? "1px solid rgba(242,98,7,0.4)" : "1px solid #2a2a2a",
                        color: newLang === lang ? "#f97316" : "#666",
                      }}
                    >
                      <span>{LANG_ICONS[lang]}</span>
                      <span style={{ textTransform: "capitalize" }}>{lang}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, paddingTop: 4 }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{ flex: 1, padding: "10px", border: "1px solid #2a2a2a", color: "#666", background: "none", borderRadius: 8, fontSize: 13, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !newName.trim()}
                  style={{ flex: 1, background: creating || !newName.trim() ? "rgba(242,98,7,0.4)" : "#f26207", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: creating || !newName.trim() ? "not-allowed" : "pointer", padding: "10px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                >
                  {creating && <Loader2 size={13} className="animate-spin" />}
                  {creating ? "Creating..." : "Create & open"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        a:hover .delete-btn { opacity: 1 !important; }
        .delete-btn:hover { opacity: 1 !important; }
      `}</style>
    </div>
  );
}
