import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Activity, Clock, MessageSquare, Trash2, ChevronLeft, ChevronRight, RefreshCw, ArrowLeft, LogOut, Terminal, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import AdminLogin from "./admin-login";

const STORAGE_KEY = "admin_token";

function getStoredToken() {
  return localStorage.getItem(STORAGE_KEY) ?? "";
}

function setStoredToken(token: string) {
  localStorage.setItem(STORAGE_KEY, token);
}

function clearStoredToken() {
  localStorage.removeItem(STORAGE_KEY);
}

interface AdminStats {
  totalAnalyses: number;
  todayAnalyses: number;
  thisWeekAnalyses: number;
  avgResponseLength: number;
  avgDurationMs: number;
}

interface AnalysisLog {
  id: number;
  question?: string | null;
  answer: string;
  responseLength: number;
  durationMs: number;
  createdAt: string;
}

interface AdminLogsResponse {
  logs: AnalysisLog[];
  total: number;
  page: number;
  totalPages: number;
}

interface DailyCount {
  date: string;
  count: number;
}

function StatCard({ label, value, sub, icon }: { label: string; value: string | number; sub?: string; icon: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-4 flex flex-col gap-2 font-mono"
      style={{ borderColor: "rgba(0,255,65,0.2)" }}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs text-primary/50 tracking-widest uppercase">{label}</span>
        <div className="text-primary/50">{icon}</div>
      </div>
      <div>
        <div className="text-2xl font-bold text-primary hacker-glow tracking-widest">{value}</div>
        {sub && <div className="text-xs text-primary/30 mt-0.5">{sub}</div>}
      </div>
    </motion.div>
  );
}

export default function Admin() {
  const [token, setToken] = useState<string>(() => getStoredToken());
  const [authed, setAuthed] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [logs, setLogs] = useState<AdminLogsResponse | null>(null);
  const [dailyCounts, setDailyCounts] = useState<DailyCount[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [expandedLog, setExpandedLog] = useState<number | null>(null);
  const [clearing, setClearing] = useState(false);

  const authHeaders = { Authorization: `Bearer ${token}` };

  const fetchAll = useCallback(async (p: number, tkn: string) => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${tkn}` };
      const [statsRes, logsRes, dailyRes] = await Promise.all([
        fetch("/api/admin/stats", { headers }).then(r => {
          if (r.status === 401) throw new Error("unauthorized");
          return r.json();
        }),
        fetch(`/api/admin/logs?page=${p}&limit=10`, { headers }).then(r => r.json()),
        fetch("/api/admin/daily-counts", { headers }).then(r => r.json()),
      ]);
      setStats(statsRes);
      setLogs(logsRes);
      setDailyCounts(dailyRes.days ?? []);
    } catch (e: any) {
      if (e?.message === "unauthorized") {
        clearStoredToken();
        setAuthed(false);
      }
      console.error("Failed to fetch admin data", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const stored = getStoredToken();
    if (!stored) return;
    fetch("/api/admin/stats", { headers: { Authorization: `Bearer ${stored}` } })
      .then(r => {
        if (r.ok) {
          setToken(stored);
          setAuthed(true);
          fetchAll(1, stored);
        } else {
          clearStoredToken();
        }
      })
      .catch(() => clearStoredToken());
  }, []);

  useEffect(() => {
    if (authed && token) fetchAll(page, token);
  }, [page, authed]);

  const handleLogin = (password: string) => {
    setStoredToken(password);
    setToken(password);
    setAuthed(true);
    fetchAll(1, password);
  };

  const handleLogout = () => {
    clearStoredToken();
    setToken("");
    setAuthed(false);
    setStats(null);
    setLogs(null);
  };

  if (!authed) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  const handleDelete = async (id: number) => {
    await fetch(`/api/admin/logs/${id}`, { method: "DELETE", headers: authHeaders });
    fetchAll(page, token);
  };

  const handleClearAll = async () => {
    if (!confirm("PURGE all analysis logs? This cannot be undone.")) return;
    setClearing(true);
    await fetch("/api/admin/logs/clear", { method: "DELETE", headers: authHeaders });
    setPage(1);
    await fetchAll(1, token);
    setClearing(false);
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleString();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-mono">
      {/* Grid bg */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: "repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(0,255,65,0.5) 40px, rgba(0,255,65,0.5) 41px), repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(0,255,65,0.5) 40px, rgba(0,255,65,0.5) 41px)"
        }}
      />

      {/* Header */}
      <header className="border-b border-primary/20 bg-black/90 backdrop-blur-xl sticky top-0 z-40"
        style={{ boxShadow: "0 1px 0 rgba(0,255,65,0.1)" }}>
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-primary border border-transparent hover:border-primary/30 font-mono text-xs">
                <ArrowLeft className="w-3.5 h-3.5" />
                [BACK]
              </Button>
            </Link>
            <span className="text-primary/20">|</span>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary hacker-glow" />
              <h1 className="font-bold text-sm text-primary hacker-glow tracking-widest">ADMIN::DASHBOARD</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => fetchAll(page, token)}
              className="gap-2 text-muted-foreground hover:text-primary border border-transparent hover:border-primary/30 font-mono text-xs">
              <RefreshCw className="w-3.5 h-3.5" />
              [SYNC]
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}
              className="gap-2 text-muted-foreground hover:text-destructive border border-transparent hover:border-destructive/30 font-mono text-xs">
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">[LOGOUT]</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 space-y-6 relative z-10">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Total Scans" value={loading ? "---" : (stats?.totalAnalyses ?? 0)} icon={<Activity className="w-4 h-4" />} />
          <StatCard label="Today" value={loading ? "---" : (stats?.todayAnalyses ?? 0)} sub="scans today" icon={<Terminal className="w-4 h-4" />} />
          <StatCard label="This Week" value={loading ? "---" : (stats?.thisWeekAnalyses ?? 0)} sub="last 7 days" icon={<MessageSquare className="w-4 h-4" />} />
          <StatCard
            label="Avg Latency"
            value={loading ? "---" : formatDuration(Math.round(stats?.avgDurationMs ?? 0))}
            sub={`avg ${Math.round(stats?.avgResponseLength ?? 0)} chars`}
            icon={<Clock className="w-4 h-4" />}
          />
        </div>

        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-5"
          style={{ borderColor: "rgba(0,255,65,0.2)" }}
        >
          <h2 className="text-xs font-mono text-primary/50 mb-5 uppercase tracking-widest">// scan_frequency — last 7 days</h2>
          {dailyCounts.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={dailyCounts} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,255,65,0.08)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "rgba(0,255,65,0.4)", fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "rgba(0,255,65,0.4)", fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: "#050505",
                    border: "1px solid rgba(0,255,65,0.3)",
                    borderRadius: "2px",
                    color: "#00ff41",
                    fontSize: 12,
                    fontFamily: "JetBrains Mono",
                    boxShadow: "0 0 10px rgba(0,255,65,0.1)"
                  }}
                  cursor={{ fill: "rgba(0,255,65,0.04)" }}
                />
                <Bar dataKey="count" name="Scans" radius={[0, 0, 0, 0]} fill="rgba(0,255,65,0.7)"
                  style={{ filter: "drop-shadow(0 0 4px rgba(0,255,65,0.5))" }} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-primary/20 text-sm">// no data</div>
          )}
        </motion.div>

        {/* Logs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-panel overflow-hidden"
          style={{ borderColor: "rgba(0,255,65,0.2)" }}
        >
          <div className="flex items-center justify-between px-5 py-3 border-b border-primary/10">
            <h2 className="text-xs font-mono text-primary/70 flex items-center gap-2 tracking-widest">
              <MessageSquare className="w-3.5 h-3.5 text-primary/50" />
              // ANALYSIS_LOGS
              {logs && <span className="text-primary/30 font-normal">({logs.total} records)</span>}
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearAll}
              disabled={clearing || !logs?.total}
              className="border-destructive/30 hover:bg-destructive/10 hover:text-destructive text-xs gap-1.5 font-mono"
            >
              <Trash2 className="w-3 h-3" />
              {clearing ? "PURGING..." : "[PURGE ALL]"}
            </Button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-primary/30 text-sm font-mono">
              <span className="blink">█</span> LOADING...
            </div>
          ) : !logs?.logs?.length ? (
            <div className="py-12 text-center text-primary/20 text-sm font-mono">
              // no records found
            </div>
          ) : (
            <div className="divide-y divide-primary/5">
              {logs.logs.map((log) => (
                <div key={log.id} className="px-5 py-3 hover:bg-primary/[0.03] transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                        <span className="text-xs text-primary/30 font-mono">{formatDate(log.createdAt)}</span>
                        <span className="text-xs px-1.5 py-0.5 border border-primary/20 text-primary/60 font-mono">{formatDuration(log.durationMs)}</span>
                        <span className="text-xs text-primary/20 font-mono">{log.responseLength} chars</span>
                      </div>
                      {log.question && (
                        <p className="text-xs font-mono text-primary/70 mb-1 truncate">
                          &gt; {log.question}
                        </p>
                      )}
                      <p
                        className={`text-xs text-primary/40 font-mono cursor-pointer border-l border-primary/10 pl-2 ${expandedLog === log.id ? "" : "line-clamp-2"}`}
                        onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                      >
                        {log.answer}
                      </p>
                      {log.answer.length > 120 && (
                        <button
                          className="text-xs text-primary/50 mt-1 hover:text-primary font-mono"
                          onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                        >
                          {expandedLog === log.id ? "[collapse]" : "[expand]"}
                        </button>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(log.id)}
                      className="shrink-0 text-primary/20 hover:text-destructive h-7 w-7 p-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {logs && logs.totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-primary/10">
              <span className="text-xs text-primary/30 font-mono">
                page {logs.page}/{logs.totalPages}
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                  className="h-7 w-7 p-0 border-primary/20 text-primary/50 hover:border-primary/50 hover:text-primary font-mono text-xs">
                  <ChevronLeft className="w-3.5 h-3.5" />
                </Button>
                <Button variant="outline" size="sm" disabled={page >= (logs?.totalPages ?? 1)} onClick={() => setPage(p => p + 1)}
                  className="h-7 w-7 p-0 border-primary/20 text-primary/50 hover:border-primary/50 hover:text-primary font-mono text-xs">
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
