"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Terminal,
  Users,
  Zap,
  GitBranch,
  Play,
  ArrowRight,
  Menu,
  X,
  Bot,
  Layers,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Code2,
  FileCode2,
  FolderOpen,
  FileText,
  Package,
} from "lucide-react";
import { CogentMark } from "@/components/Logo/CogentLogo";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

/* ─── brand palette ─── */
const C = {
  bg:      "#f0ebe3",
  surface: "#ffffff",
  text:    "#0c0c0c",
  muted:   "#6b6b6b",
  border:  "rgba(0,0,0,0.10)",
  orange:  "#f26207",
  orangeL: "rgba(242,98,7,0.08)",
  orangeB: "rgba(242,98,7,0.18)",
};

const features = [
  {
    icon: Code2,
    label: "Monaco Editor",
    title: "VS Code — in your browser",
    desc: "The same editor engine that powers VS Code. Full syntax highlighting, IntelliSense, multi-cursor editing, and every keyboard shortcut you already know.",
  },
  {
    icon: Bot,
    label: "Smart Assistant",
    title: "A co-pilot that actually helps",
    desc: "Context-aware code generation, debugging, and refactoring — built directly into the editor. No tab switching, no copy-pasting.",
  },
  {
    icon: Terminal,
    label: "Built-in Terminal",
    title: "Run code instantly",
    desc: "Execute JavaScript and Python right in the browser. Zero setup. Results in milliseconds.",
  },
  {
    icon: Users,
    label: "Collaboration",
    title: "Code with your whole team",
    desc: "Real-time multiplayer editing. See every keystroke live, leave comments, and ship together — even across time zones.",
  },
  {
    icon: Layers,
    label: "Project Management",
    title: "Organised from day one",
    desc: "Files, tabs, projects, and autosave — all in one place. Your work is always there when you come back.",
  },
  {
    icon: Zap,
    label: "Zero Setup",
    title: "Open a tab. Start coding.",
    desc: "No installs. No config files. No environment headaches. Just sign up and build.",
  },
];

const steps = [
  { n: "01", title: "Create an account", body: "Sign up for free in under 30 seconds. No credit card, no strings attached." },
  { n: "02", title: "Open a project",    body: "Start from scratch or pick a template. Your workspace is ready immediately." },
  { n: "03", title: "Write and run",     body: "Edit in Monaco, run in the built-in terminal, get help from your assistant." },
];

const perks = [
  "No downloads or installs",
  "Works on any device",
  "Autosave — always",
  "Free to start",
  "Real-time collaboration",
  "Runs JavaScript & Python",
];

const codeLines = [
  { ln: 1,  tokens: [{ t: "async function", c: "#569cd6" }, { t: " fetchUser", c: "#dcdcaa" }, { t: "(", c: "#d4d4d4" }, { t: "id", c: "#9cdcfe" }, { t: ": ", c: "#d4d4d4" }, { t: "string", c: "#4ec9b0" }, { t: ") {", c: "#d4d4d4" }] },
  { ln: 2,  tokens: [{ t: "  const ", c: "#569cd6" }, { t: "res", c: "#9cdcfe" }, { t: " = ", c: "#d4d4d4" }, { t: "await ", c: "#c586c0" }, { t: "fetch", c: "#dcdcaa" }, { t: "(`/api/users/${", c: "#ce9178" }, { t: "id", c: "#9cdcfe" }, { t: "}`);", c: "#ce9178" }] },
  { ln: 3,  tokens: [] },
  { ln: 4,  tokens: [{ t: "  if ", c: "#c586c0" }, { t: "(!", c: "#d4d4d4" }, { t: "res", c: "#9cdcfe" }, { t: ".ok) ", c: "#d4d4d4" }, { t: "throw ", c: "#c586c0" }, { t: "new ", c: "#569cd6" }, { t: "Error", c: "#4ec9b0" }, { t: "('Not found');", c: "#ce9178" }] },
  { ln: 5,  tokens: [] },
  { ln: 6,  tokens: [{ t: "  return ", c: "#c586c0" }, { t: "res", c: "#9cdcfe" }, { t: ".", c: "#d4d4d4" }, { t: "json", c: "#dcdcaa" }, { t: "();", c: "#d4d4d4" }] },
  { ln: 7,  tokens: [{ t: "}", c: "#d4d4d4" }] },
  { ln: 8,  tokens: [] },
  { ln: 9,  tokens: [{ t: "// Cogent Assistant: add retry + error boundary?", c: "#608b4e" }] },
];

const sidebarFiles = [
  { name: "src",          icon: FolderOpen,  depth: 0, active: false, isFolder: true },
  { name: "user.ts",      icon: FileCode2,   depth: 1, active: true,  isFolder: false },
  { name: "api.ts",       icon: FileCode2,   depth: 1, active: false, isFolder: false },
  { name: "utils.ts",     icon: FileCode2,   depth: 1, active: false, isFolder: false },
  { name: "README.md",    icon: FileText,    depth: 0, active: false, isFolder: false },
  { name: "package.json", icon: Package,     depth: 0, active: false, isFolder: false },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div style={{ background: C.bg, color: C.text, minHeight: "100vh", fontFamily: "var(--font-inter), system-ui, sans-serif" }}>

      {/* ════════════════════ NAVBAR ════════════════════ */}
      <header style={{
        position: "sticky", top: 0, zIndex: 50,
        background: "rgba(240,235,227,0.80)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: `1px solid ${C.border}`,
      }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>

          <Link href="/" style={{ display:"flex", alignItems:"center", gap:10, textDecoration:"none", color:C.text }}>
            <CogentMark size={32} />
            <span style={{ fontWeight:700, fontSize:16, letterSpacing:"-0.03em" }}>Cogent</span>
          </Link>

          <nav style={{ display:"flex", gap:32, alignItems:"center" }} className="hidden-mobile">
            <a href="#features"     className="nav-link">Features</a>
            <a href="#how-it-works" className="nav-link">How it works</a>
            <a href="#pricing"      className="nav-link">Pricing</a>
            <a
              href="#"
              style={{
                display: "flex", alignItems: "center", gap: 6,
                background: "rgba(242,98,7,0.10)",
                border: "1px solid rgba(242,98,7,0.30)",
                borderRadius: 20,
                padding: "5px 12px 5px 8px",
                fontSize: 13, fontWeight: 600,
                color: C.orange,
                textDecoration: "none",
                transition: "background .15s, border-color .15s",
                whiteSpace: "nowrap",
              }}
              onMouseOver={e => {
                e.currentTarget.style.background = "rgba(242,98,7,0.16)";
                e.currentTarget.style.borderColor = "rgba(242,98,7,0.50)";
              }}
              onMouseOut={e => {
                e.currentTarget.style.background = "rgba(242,98,7,0.10)";
                e.currentTarget.style.borderColor = "rgba(242,98,7,0.30)";
              }}
            >
              <span style={{
                width: 18, height: 18, borderRadius: "50%",
                background: C.orange,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                <Bot size={11} color="#fff" />
              </span>
              Agent 1
            </a>
          </nav>

          <div style={{ display:"flex", gap:10, alignItems:"center" }} className="hidden-mobile">
            <Link href="/login"
              style={{ fontSize:14, fontWeight:500, color:C.muted, padding:"8px 16px", textDecoration:"none", transition:"color .15s" }}
              onMouseOver={e => (e.currentTarget.style.color = C.text)}
              onMouseOut={e  => (e.currentTarget.style.color = C.muted)}
            >
              Log in
            </Link>
            <Link href="/register" className="hero-btn-primary" style={{ fontSize:13, padding:"9px 20px" }}>
              Create account
            </Link>
          </div>

          <div style={{ display:"flex", alignItems:"center", gap:10 }} className="show-mobile">
            <a
              href="#"
              style={{
                display: "flex", alignItems: "center", gap: 6,
                background: "rgba(242,98,7,0.10)",
                border: "1px solid rgba(242,98,7,0.30)",
                borderRadius: 20,
                padding: "5px 12px 5px 8px",
                fontSize: 13, fontWeight: 600,
                color: C.orange,
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              <span style={{
                width: 18, height: 18, borderRadius: "50%",
                background: C.orange,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                <Bot size={11} color="#fff" />
              </span>
              Agent 1
            </a>
            <button
              onClick={() => setMenuOpen(v => !v)}
              style={{ background:"none", border:"none", cursor:"pointer", padding:6, color:C.text }}
            >
              {menuOpen ? <X size={22}/> : <Menu size={22}/>}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div style={{ padding:"16px 24px 20px", borderTop:`1px solid ${C.border}`, background:"rgba(240,235,227,0.95)", backdropFilter:"blur(20px)" }}>
            <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
              {[["#features","Features"],["#how-it-works","How it works"],["#pricing","Pricing"]].map(([h,l]) => (
                <a key={h} href={h} className="nav-link" onClick={() => setMenuOpen(false)}
                   style={{ padding:"10px 4px", borderBottom:`1px solid ${C.border}` }}>
                  {l}
                </a>
              ))}
              <div style={{ display:"flex", flexDirection:"column", gap:8, marginTop:16 }}>
                <Link href="/login"  className="hero-btn-secondary" style={{ padding:"11px 0", width:"100%", textDecoration:"none" }}>Log in</Link>
                <Link href="/register" className="hero-btn-primary" style={{ padding:"12px 0", width:"100%", fontSize:15, textDecoration:"none" }}>
                  Create free account
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ════════════════════ HERO ════════════════════ */}
      <section style={{ maxWidth:1200, margin:"0 auto", padding:"88px 24px 48px", textAlign:"center" }}>

        {/* Headline */}
        <h1
          className="animate-fade-up"
          style={{
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "clamp(3rem, 8vw, 6.5rem)",
            fontWeight: 400,
            lineHeight: 1.03,
            letterSpacing: "-0.02em",
            color: C.text,
            marginBottom: 24,
            maxWidth: 900,
            marginLeft: "auto",
            marginRight: "auto",
          }}
        >
          Where great code{" "}
          <em style={{ color: C.orange, fontStyle:"italic" }}>begins.</em>
        </h1>

        {/* Subtext */}
        <p
          className="animate-fade-up delay-100"
          style={{ fontSize:"clamp(1rem, 2.5vw, 1.18rem)", color:C.muted, maxWidth:500, margin:"0 auto 44px", lineHeight:1.65 }}
        >
          A professional IDE that lives in your browser — built for developers who want to spend less time configuring and more time building.
        </p>

        {/* CTAs */}
        <div className="animate-fade-up delay-200" style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap", marginBottom:72 }}>
          <Link href="/register" className="hero-btn-primary" style={{ fontSize:15, padding:"13px 30px", textDecoration:"none" }}>
            Start building free <ArrowRight size={15} />
          </Link>
          <Link href="/login" className="hero-btn-secondary" style={{ fontSize:15, padding:"13px 30px", textDecoration:"none" }}>
            Sign in
          </Link>
        </div>

        {/* ── High-quality editor card ── */}
        <div className="animate-scale-in delay-300 animate-float" style={{ maxWidth:920, margin:"0 auto", position:"relative" }}>
          {/* Glow */}
          <div style={{
            position:"absolute", inset:0,
            background:"radial-gradient(ellipse 65% 28% at 50% 115%, rgba(242,98,7,0.20) 0%, transparent 70%)",
            filter:"blur(32px)", transform:"translateY(24px)", zIndex:0,
          }} />

          {/* shadcn Card wrapper */}
          <Card className="editor-card" style={{
            position:"relative", zIndex:1,
            background:"#0d0d0d",
            border:"1px solid rgba(255,255,255,0.09)",
            borderRadius:14,
            overflow:"hidden",
            boxShadow:"0 2px 4px rgba(0,0,0,0.4), 0 20px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.07)",
            padding:0,
          }}>
            <CardHeader style={{ padding:0 }}>
              {/* Title bar */}
              <div style={{
                display:"flex", alignItems:"center", gap:12,
                padding:"11px 16px",
                background:"rgba(255,255,255,0.025)",
                borderBottom:"1px solid rgba(255,255,255,0.07)",
              }}>
                {/* Traffic lights */}
                <div style={{ display:"flex", gap:6, flexShrink:0 }}>
                  <div style={{ width:12, height:12, borderRadius:"50%", background:"#ff5f57", boxShadow:"0 0 0 0.5px rgba(0,0,0,0.3)" }}/>
                  <div style={{ width:12, height:12, borderRadius:"50%", background:"#febc2e", boxShadow:"0 0 0 0.5px rgba(0,0,0,0.3)" }}/>
                  <div style={{ width:12, height:12, borderRadius:"50%", background:"#28c840", boxShadow:"0 0 0 0.5px rgba(0,0,0,0.3)" }}/>
                </div>

                {/* Tabs */}
                <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <div style={{ display:"flex", borderRadius:7, overflow:"hidden", border:"1px solid rgba(255,255,255,0.08)", background:"rgba(255,255,255,0.03)" }}>
                    {[
                      { name:"user.ts",   active:true },
                      { name:"api.ts",    active:false },
                      { name:"README.md", active:false },
                    ].map((tab, i, arr) => (
                      <div key={tab.name} style={{
                        fontSize:11.5, padding:"5px 16px",
                        background: tab.active ? "rgba(242,98,7,0.16)" : "transparent",
                        color: tab.active ? "#f97316" : "rgba(255,255,255,0.3)",
                        borderRight: i < arr.length - 1 ? "1px solid rgba(255,255,255,0.07)" : "none",
                        fontFamily:"var(--font-mono), monospace",
                        whiteSpace:"nowrap",
                        cursor:"pointer",
                        transition:"background .15s",
                        fontWeight: tab.active ? 600 : 400,
                      }}>
                        {tab.name}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Run button */}
                <div style={{
                  display:"flex", alignItems:"center", gap:6,
                  background:"rgba(242,98,7,0.14)",
                  border:"1px solid rgba(242,98,7,0.28)",
                  borderRadius:7,
                  padding:"5px 12px",
                  cursor:"pointer",
                  flexShrink:0,
                  transition:"background .15s",
                }}>
                  <Play size={10} color="#f97316" fill="#f97316"/>
                  <span style={{ fontSize:11.5, color:"#f97316", fontWeight:600, fontFamily:"var(--font-mono), monospace" }}>Run</span>
                </div>
              </div>
            </CardHeader>

            <CardContent style={{ padding:0 }}>
              {/* Body */}
              <div style={{ display:"flex", minHeight:290 }}>

                {/* Sidebar */}
                <div className="sidebar-hide" style={{
                  width:168,
                  background:"rgba(255,255,255,0.018)",
                  borderRight:"1px solid rgba(255,255,255,0.06)",
                  padding:"14px 0",
                  flexShrink:0,
                }}>
                  <p style={{
                    fontSize:10, color:"rgba(255,255,255,0.2)",
                    textTransform:"uppercase", letterSpacing:"0.1em",
                    padding:"0 14px", marginBottom:10, fontWeight:600,
                  }}>Explorer</p>
                  {sidebarFiles.map((f) => {
                    const Icon = f.icon;
                    return (
                      <div key={f.name} style={{
                        display:"flex", alignItems:"center", gap:7,
                        padding:`5px ${12 + f.depth * 14}px`,
                        background: f.active ? "rgba(242,98,7,0.11)" : "transparent",
                        color: f.active ? "#f97316" : f.isFolder ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.28)",
                        fontSize:12, cursor:"pointer",
                        borderLeft: f.active ? "2px solid #f97316" : "2px solid transparent",
                        transition:"all .15s",
                      }}>
                        <Icon size={13} strokeWidth={f.isFolder ? 2 : 1.5} />
                        <span style={{ fontFamily:"var(--font-mono), monospace", fontWeight: f.active ? 500 : 400 }}>{f.name}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Code area */}
                <div style={{
                  flex:1, padding:"18px 0 18px 0",
                  textAlign:"left", overflowX:"auto",
                  background:"transparent",
                }}>
                  <table style={{
                    borderCollapse:"collapse",
                    fontFamily:"var(--font-mono), 'JetBrains Mono', monospace",
                    fontSize:12.5, lineHeight:1.85,
                    width:"100%",
                    tableLayout:"fixed",
                  }}>
                    <tbody>
                      {codeLines.map(row => (
                        <tr key={row.ln} style={{ transition:"background .1s" }}>
                          <td style={{
                            width:42, paddingRight:20, paddingLeft:14,
                            color:"rgba(255,255,255,0.18)",
                            userSelect:"none", textAlign:"right",
                            fontSize:11, verticalAlign:"top", paddingTop:1,
                            fontFamily:"var(--font-mono), monospace",
                            flexShrink:0,
                          }}>
                            {row.ln}
                          </td>
                          <td style={{ paddingRight:20 }}>
                            {row.tokens.map((tok, i) => (
                              <span key={i} style={{ color: tok.c }}>{tok.t}</span>
                            ))}
                            {row.tokens.length === 0 && <span>&nbsp;</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* AI assistant panel */}
                <div className="ai-panel-hide" style={{
                  width:196,
                  borderLeft:"1px solid rgba(255,255,255,0.06)",
                  background:"rgba(255,255,255,0.015)",
                  padding:"14px 12px",
                  flexShrink:0,
                  display:"flex", flexDirection:"column", gap:10,
                }}>
                  <p style={{
                    fontSize:10, color:"rgba(255,255,255,0.2)",
                    textTransform:"uppercase", letterSpacing:"0.1em",
                    fontWeight:600, marginBottom:2,
                  }}>
                    Assistant
                  </p>

                  {/* Suggestion bubble */}
                  <div style={{
                    background:"rgba(242,98,7,0.08)",
                    border:"1px solid rgba(242,98,7,0.20)",
                    borderRadius:9,
                    padding:"11px 12px",
                  }}>
                    <p style={{ fontSize:10.5, color:"#f97316", fontWeight:700, marginBottom:5, display:"flex", alignItems:"center", gap:5 }}>
                      <span>✦</span> Suggestion
                    </p>
                    <p style={{ fontSize:11, color:"rgba(255,255,255,0.45)", lineHeight:1.65 }}>
                      Add retry logic with exponential backoff for failed requests.
                    </p>
                  </div>

                  {/* Hint */}
                  <div style={{
                    background:"rgba(255,255,255,0.03)",
                    border:"1px solid rgba(255,255,255,0.07)",
                    borderRadius:9,
                    padding:"11px 12px",
                  }}>
                    <p style={{ fontSize:11, color:"rgba(255,255,255,0.28)", lineHeight:1.65 }}>
                      Press <span style={{ fontFamily:"var(--font-mono)", color:"rgba(255,255,255,0.4)", background:"rgba(255,255,255,0.06)", borderRadius:4, padding:"1px 5px", fontSize:10 }}>⌘K</span> to ask anything.
                    </p>
                  </div>
                </div>
              </div>

              {/* Terminal strip */}
              <div style={{
                padding:"10px 20px",
                borderTop:"1px solid rgba(255,255,255,0.06)",
                background:"rgba(0,0,0,0.35)",
                fontFamily:"var(--font-mono), monospace",
                fontSize:12,
                color:"#22c55e",
                textAlign:"left",
                display:"flex", alignItems:"center", gap:12,
              }}>
                <span style={{ color:"rgba(255,255,255,0.2)", userSelect:"none" }}>›</span>
                <span>{"{ id: 'u_01', name: 'Alex', role: 'admin' }"}</span>
                <span style={{ color:"rgba(255,255,255,0.2)", marginLeft:"auto", fontSize:11 }}>42ms</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* ════════════════════ LOGO TICKER ════════════════════ */}
      <section style={{ padding:"48px 0", borderTop:`1px solid ${C.border}`, borderBottom:`1px solid ${C.border}`, overflow:"hidden", marginTop:16 }}>
        <p style={{ textAlign:"center", fontSize:12, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", color:C.muted, marginBottom:28 }}>
          Loved by developers building with
        </p>
        <div style={{ display:"flex", overflow:"hidden" }}>
          <div className="animate-ticker" style={{ display:"flex", gap:64, whiteSpace:"nowrap", alignItems:"center" }}>
            {["React", "Next.js", "TypeScript", "Node.js", "Python", "PostgreSQL", "Tailwind", "Docker", "GraphQL", "Prisma",
              "React", "Next.js", "TypeScript", "Node.js", "Python", "PostgreSQL", "Tailwind", "Docker", "GraphQL", "Prisma"].map((t, i) => (
              <span key={i} style={{ fontSize:15, fontWeight:700, color:"rgba(0,0,0,0.18)", letterSpacing:"-0.01em", userSelect:"none" }}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════ FEATURES ════════════════════ */}
      <section id="features" style={{ maxWidth:1200, margin:"0 auto", padding:"100px 24px" }}>
        <div style={{ textAlign:"center", marginBottom:64 }}>
          <div className="section-chip" style={{ margin:"0 auto 20px" }}>Platform</div>
          <h2 style={{
            fontFamily:"var(--font-serif), Georgia, serif",
            fontSize:"clamp(2rem, 5vw, 3.5rem)",
            fontWeight:400, lineHeight:1.1, letterSpacing:"-0.02em",
            marginBottom:16,
          }}>
            Everything in one{" "}
            <em style={{ color:C.orange, fontStyle:"italic" }}>place</em>
          </h2>
          <p style={{ color:C.muted, maxWidth:480, margin:"0 auto", fontSize:16, lineHeight:1.6 }}>
            A complete professional environment — editor, terminal, assistant, and collaboration — without switching tools.
          </p>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(300px, 1fr))", gap:20 }}>
          {features.map((f) => (
            <div key={f.title} className="glass-card feature-card" style={{ borderRadius:16, padding:"28px 28px 26px" }}>
              <div style={{
                width:42, height:42, borderRadius:10,
                background: C.orangeL, border:`1px solid ${C.orangeB}`,
                display:"flex", alignItems:"center", justifyContent:"center",
                marginBottom:18,
              }}>
                <f.icon size={19} color={C.orange} strokeWidth={2} />
              </div>
              <div style={{ fontSize:11, fontWeight:700, letterSpacing:"0.06em", textTransform:"uppercase", color:C.orange, marginBottom:8 }}>{f.label}</div>
              <h3 style={{ fontSize:17, fontWeight:650, letterSpacing:"-0.01em", marginBottom:10, lineHeight:1.3 }}>{f.title}</h3>
              <p style={{ fontSize:14, color:C.muted, lineHeight:1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════ FULL-WIDTH SHOWCASE ════════════════════ */}
      <section style={{ background:"rgba(0,0,0,0.03)", borderTop:`1px solid ${C.border}`, borderBottom:`1px solid ${C.border}`, padding:"100px 24px" }}>
        <div style={{ maxWidth:1100, margin:"0 auto", display:"grid", gridTemplateColumns:"1fr 1fr", gap:64, alignItems:"center" }} className="stack-mobile">
          <div>
            <div className="section-chip" style={{ marginBottom:20 }}>
              <Bot size={11}/> Smart assistant
            </div>
            <h2 style={{
              fontFamily:"var(--font-serif), Georgia, serif",
              fontSize:"clamp(2rem, 4vw, 3rem)",
              fontWeight:400, lineHeight:1.1, letterSpacing:"-0.02em",
              marginBottom:20,
            }}>
              An assistant that<br/><em style={{ color:C.orange }}>understands your code</em>
            </h2>
            <p style={{ color:C.muted, fontSize:16, lineHeight:1.7, marginBottom:28 }}>
              Not just autocomplete — a full coding partner. Ask it to generate functions, explain errors, refactor messy code, or write tests. It knows your project context.
            </p>
            <ul style={{ listStyle:"none", padding:0, margin:0, display:"flex", flexDirection:"column", gap:12 }}>
              {["Generate code from a description", "Debug errors with one click", "Refactor and optimise automatically", "Explain any code snippet"].map(item => (
                <li key={item} style={{ display:"flex", alignItems:"center", gap:10, fontSize:14, color:C.text }}>
                  <CheckCircle2 size={15} color={C.orange} strokeWidth={2.5} />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card" style={{ borderRadius:20, overflow:"hidden", border:`1px solid ${C.border}` }}>
            <div style={{ padding:"14px 18px", borderBottom:`1px solid ${C.border}`, display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:28, height:28, borderRadius:8, background:C.orange, display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Bot size={13} color="#fff"/>
              </div>
              <div>
                <p style={{ fontSize:13, fontWeight:600, margin:0 }}>Code Assistant</p>
                <p style={{ fontSize:11, color:"#22c55e", margin:0 }}>● Online</p>
              </div>
            </div>
            <div style={{ padding:"18px", display:"flex", flexDirection:"column", gap:12 }}>
              {[
                { from:"user", msg:"Why is my fetchUser function returning undefined?" },
                { from:"ai",   msg:"The issue is that you're awaiting the fetch but not awaiting .json(). Add await before res.json() on line 6 and it'll resolve correctly." },
                { from:"user", msg:"Can you also add error handling?" },
                { from:"ai",   msg:"Sure — I've wrapped the body in a try/catch and thrown a typed error when the response isn't ok. See updated code →" },
              ].map((m, i) => (
                <div key={i} style={{ display:"flex", justifyContent: m.from==="user" ? "flex-end" : "flex-start" }}>
                  <div style={{
                    maxWidth:"82%", padding:"10px 14px", borderRadius: m.from==="user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                    background: m.from==="user" ? C.orange : "rgba(0,0,0,0.05)",
                    color: m.from==="user" ? "#fff" : C.text,
                    fontSize:13, lineHeight:1.55,
                  }}>
                    {m.msg}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding:"12px 16px", borderTop:`1px solid ${C.border}`, display:"flex", gap:10, alignItems:"center" }}>
              <div style={{ flex:1, padding:"9px 14px", borderRadius:10, background:"rgba(0,0,0,0.04)", border:`1px solid ${C.border}`, fontSize:13, color:C.muted }}>
                Ask anything…
              </div>
              <div style={{ width:34, height:34, borderRadius:10, background:C.orange, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <ArrowRight size={14} color="#fff"/>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════ HOW IT WORKS ════════════════════ */}
      <section id="how-it-works" style={{ maxWidth:1100, margin:"0 auto", padding:"100px 24px" }}>
        <div style={{ textAlign:"center", marginBottom:72 }}>
          <div className="section-chip" style={{ margin:"0 auto 20px" }}>Get started</div>
          <h2 style={{
            fontFamily:"var(--font-serif), Georgia, serif",
            fontSize:"clamp(2rem, 5vw, 3.5rem)",
            fontWeight:400, lineHeight:1.1, letterSpacing:"-0.02em",
          }}>
            Up and running in{" "}
            <em style={{ color:C.orange }}>30 seconds</em>
          </h2>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(260px, 1fr))", gap:32, position:"relative" }}>
          {steps.map((s, i) => (
            <div key={s.n} style={{ display:"flex", flexDirection:"column", gap:20 }}>
              <div style={{ display:"flex", alignItems:"center", gap:16 }}>
                <div className="step-num">{s.n}</div>
                {i < steps.length - 1 && (
                  <div style={{ flex:1, height:1, background:`linear-gradient(90deg, ${C.orangeB}, transparent)` }} className="step-line-hide"/>
                )}
              </div>
              <div className="glass-card" style={{ borderRadius:14, padding:"24px" }}>
                <h3 style={{ fontSize:18, fontWeight:650, letterSpacing:"-0.01em", marginBottom:10 }}>{s.title}</h3>
                <p style={{ fontSize:14, color:C.muted, lineHeight:1.65 }}>{s.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════ PERKS STRIP ════════════════════ */}
      <section style={{ background:"rgba(0,0,0,0.03)", borderTop:`1px solid ${C.border}`, borderBottom:`1px solid ${C.border}`, padding:"40px 24px" }}>
        <div style={{ maxWidth:900, margin:"0 auto", display:"flex", flexWrap:"wrap", justifyContent:"center", gap:"16px 32px" }}>
          {perks.map(p => (
            <span key={p} style={{ display:"flex", alignItems:"center", gap:8, fontSize:14, color:C.text, fontWeight:500 }}>
              <CheckCircle2 size={14} color={C.orange} strokeWidth={2.5} />
              {p}
            </span>
          ))}
        </div>
      </section>

      {/* ════════════════════ CTA ════════════════════ */}
      <section id="pricing" style={{ maxWidth:1100, margin:"0 auto", padding:"100px 24px" }}>
        <div
          className="glass-card"
          style={{
            borderRadius:24,
            padding:"72px 48px",
            textAlign:"center",
            background:"linear-gradient(135deg, rgba(242,98,7,0.07) 0%, rgba(255,255,255,0.6) 60%, rgba(242,98,7,0.04) 100%)",
            position:"relative",
            overflow:"hidden",
          }}
        >
          <div style={{ position:"absolute", top:-60, right:-60, width:200, height:200, borderRadius:"50%", background:"rgba(242,98,7,0.08)", filter:"blur(40px)", pointerEvents:"none" }}/>
          <div style={{ position:"absolute", bottom:-60, left:-60,  width:200, height:200, borderRadius:"50%", background:"rgba(242,98,7,0.06)", filter:"blur(40px)", pointerEvents:"none" }}/>

          <h2 style={{
            fontFamily:"var(--font-serif), Georgia, serif",
            fontSize:"clamp(2.2rem, 5vw, 4rem)",
            fontWeight:400, lineHeight:1.1, letterSpacing:"-0.02em",
            marginBottom:16,
          }}>
            Ready to build something{" "}
            <em style={{ color:C.orange }}>great?</em>
          </h2>
          <p style={{ color:C.muted, fontSize:16, maxWidth:440, margin:"0 auto 40px", lineHeight:1.65 }}>
            Sign up for free. No credit card, no setup, no limits on what you can build.
          </p>
          <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
            <Link href="/register" className="hero-btn-primary" style={{ fontSize:16, padding:"15px 38px", textDecoration:"none" }}>
              Create free account <ArrowRight size={16}/>
            </Link>
            <Link href="/login" className="hero-btn-secondary" style={{ fontSize:15, padding:"14px 30px", textDecoration:"none" }}>
              Sign in <ChevronRight size={14}/>
            </Link>
          </div>
        </div>
      </section>

      {/* ════════════════════ FOOTER ════════════════════ */}
      <footer style={{ borderTop:`1px solid ${C.border}`, padding:"40px 24px" }}>
        <div style={{ maxWidth:1200, margin:"0 auto", display:"flex", flexWrap:"wrap", alignItems:"center", justifyContent:"space-between", gap:20 }}>
          <Link href="/" style={{ display:"flex", alignItems:"center", gap:10, textDecoration:"none", color:C.text }}>
            <CogentMark size={28} />
            <span style={{ fontWeight:700, fontSize:15 }}>Cogent</span>
          </Link>

          <div style={{ display:"flex", gap:28, flexWrap:"wrap" }}>
            {[["#features","Features"],["#how-it-works","How it works"],["#pricing","Pricing"],["/login","Log in"],["/register","Sign up"]].map(([h,l]) => (
              <a key={h} href={h} className="nav-link" style={{ fontSize:13 }}>{l}</a>
            ))}
          </div>

          <p style={{ fontSize:13, color:"rgba(0,0,0,0.3)", margin:0 }}>
            © {new Date().getFullYear()} Cogent
          </p>
        </div>
      </footer>

      <style>{`
        /* ── Hero buttons ── */
        .hero-btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: #f26207;
          color: #fff;
          border: none;
          border-radius: 10px;
          font-weight: 600;
          letter-spacing: -0.01em;
          cursor: pointer;
          transition: background 0.18s, transform 0.14s, box-shadow 0.18s;
          box-shadow: 0 1px 2px rgba(242,98,7,0.18), 0 4px 16px rgba(242,98,7,0.28), inset 0 1px 0 rgba(255,255,255,0.14);
        }
        .hero-btn-primary:hover {
          background: #d95400;
          transform: translateY(-1px);
          box-shadow: 0 2px 4px rgba(242,98,7,0.22), 0 8px 28px rgba(242,98,7,0.38), inset 0 1px 0 rgba(255,255,255,0.12);
        }
        .hero-btn-primary:active { transform: translateY(0); }

        .hero-btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: rgba(255,255,255,0.72);
          color: #1a1a1a;
          border: 1px solid rgba(0,0,0,0.14);
          border-radius: 10px;
          font-weight: 500;
          letter-spacing: -0.01em;
          cursor: pointer;
          transition: background 0.18s, border-color 0.18s, transform 0.14s, box-shadow 0.18s;
          box-shadow: 0 1px 2px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.9);
          backdrop-filter: blur(8px);
        }
        .hero-btn-secondary:hover {
          background: rgba(255,255,255,0.92);
          border-color: rgba(0,0,0,0.22);
          transform: translateY(-1px);
          box-shadow: 0 1px 3px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.07), inset 0 1px 0 white;
        }
        .hero-btn-secondary:active { transform: translateY(0); }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .hidden-mobile { display: none !important; }
          .show-mobile   { display: flex !important; }
          .stack-mobile  { grid-template-columns: 1fr !important; }
          .sidebar-hide  { display: none !important; }
          .ai-panel-hide { display: none !important; }
          .step-line-hide { display: none !important; }
        }
        @media (min-width: 769px) {
          .show-mobile { display: none !important; }
        }
      `}</style>
    </div>
  );
}
