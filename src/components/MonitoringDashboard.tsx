import React, { useState, useEffect } from "react";
import { SystemLog, MonitoringMetrics } from "../types";
import { Activity, Server, Cpu, Database, RefreshCw, Terminal, CheckCircle2, ShieldAlert } from "lucide-react";

interface MonitoringDashboardProps {
  token: string | null;
}

export default function MonitoringDashboard({ token }: MonitoringDashboardProps) {
  const [metrics, setMetrics] = useState<MonitoringMetrics | null>(null);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchStats = async () => {
    try {
      if (!token) return;
      const headers = { "Authorization": token, "Content-Type": "application/json" };
      
      // Fetch metrics
      const resMetrics = await fetch("/api/monitoring", { headers });
      if (resMetrics.ok) {
        const data = await resMetrics.json();
        setMetrics(data);
      }

      // Fetch logs
      const resLogs = await fetch("/api/logs", { headers });
      if (resLogs.ok) {
        const data = await resLogs.json();
        setLogs(data);
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchStats();
    }, 4000);

    return () => clearInterval(interval);
  }, [autoRefresh, token]);

  if (loading && !metrics) {
    return (
      <div className="flex justify-center items-center h-64">
        <RefreshCw className="animate-spin text-indigo-600 h-8 w-8" />
      </div>
    );
  }

  const cacheHitRatio = metrics 
    ? Math.round((metrics.redisCacheHits / (metrics.redisCacheHits + metrics.redisCacheMisses || 1)) * 100) 
    : 95;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-600" />
            Moniteur Système & Performance
          </h2>
          <p className="text-sm text-gray-500">Métrique d'infrastructure multi-tenant, logs de conteneur Cloud Run et mise en cache Redis.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              autoRefresh 
                ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                : "bg-gray-100 text-gray-600 border-gray-300"
            }`}
          >
            {autoRefresh ? "● Rafraîchissement Auto Actif" : "Rafraîchissement Manuel"}
          </button>
          <button
            onClick={fetchStats}
            className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition cursor-pointer"
            title="Actualiser les métriques"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Grid of Gauges */}
      {metrics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card CPU */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold uppercase text-gray-400 tracking-wider">Charge Processeur (CPU)</p>
                <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{metrics.cpuUsage}%</h3>
              </div>
              <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                <Cpu className="h-5 w-5" />
              </div>
            </div>
            {/* ProgressBar */}
            <div className="w-full bg-gray-100 rounded-full h-1.5 mt-4">
              <div 
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-1000" 
                style={{ width: `${metrics.cpuUsage}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-gray-400 mt-2 flex items-center gap-1">
              <Server className="h-3 w-3" />
              Conteneur Cloud Run de Production
            </p>
          </div>

          {/* Card Memory */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold uppercase text-gray-400 tracking-wider">Mémoire RAM Active</p>
                <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{metrics.memoryUsage} MB</h3>
              </div>
              <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                <Server className="h-5 w-5" />
              </div>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5 mt-4">
              <div 
                className="bg-blue-500 h-1.5 rounded-full transition-all duration-1000" 
                style={{ width: `${(metrics.memoryUsage / 512) * 100}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-gray-400 mt-2">Limite allouée : 512 MB</p>
          </div>

          {/* Card Latency */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold uppercase text-gray-400 tracking-wider">Temps de Réponse API</p>
                <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{metrics.latencyMs} ms</h3>
              </div>
              <div className="bg-emerald-50 p-2 rounded-lg text-emerald-600">
                <Database className="h-5 w-5" />
              </div>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5 mt-4">
              <div 
                className="bg-emerald-500 h-1.5 rounded-full transition-all duration-1000" 
                style={{ width: `${(metrics.latencyMs / 100) * 100}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-emerald-600 mt-2 flex items-center gap-1 font-semibold">
              <CheckCircle2 className="h-3 w-3" />
              Haute Disponibilité (SLA: 99.99%)
            </p>
          </div>

          {/* Card Cache Redis */}
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold uppercase text-gray-400 tracking-wider">Efficacité Cache (Redis)</p>
                <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{cacheHitRatio}%</h3>
              </div>
              <div className="bg-pink-50 p-2 rounded-lg text-pink-600">
                <Activity className="h-5 w-5" />
              </div>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5 mt-4">
              <div 
                className="bg-pink-500 h-1.5 rounded-full transition-all duration-1000" 
                style={{ width: `${cacheHitRatio}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-gray-400 mt-2">
              Hits: <span className="font-semibold text-slate-700">{metrics.redisCacheHits}</span> | Misses: {metrics.redisCacheMisses}
            </p>
          </div>
        </div>
      )}

      {/* Micro service Status & Fallback Policy */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-900 text-sm flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-amber-700 mt-0.5 shrink-0" />
        <div>
          <h4 className="font-bold">Algorithme de Tolérance aux Pannes & Redondance</h4>
          <p className="text-xs text-amber-800 mt-1">
            StrongGrade intègre un disjoncteur (Circuit Breaker) dynamique. En cas de latence excessive ou d'indisponibilité 
            de la base principale, le cache Redis assure l'accès en lecture seule aux bulletins d'élèves pour garantir 
            la continuité des services scolaires sans interruption.
          </p>
        </div>
      </div>

      {/* Terminal View */}
      <div className="bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 shadow-xl overflow-hidden font-mono text-xs">
        <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-slate-400" />
            <span className="text-slate-300 font-semibold text-xs uppercase tracking-wider">Terminal Logs & Audit</span>
          </div>
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 bg-rose-500 rounded-full"></div>
            <div className="w-2.5 h-2.5 bg-amber-400 rounded-full"></div>
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>
          </div>
        </div>
        <div className="p-4 space-y-2 max-h-[350px] overflow-y-auto font-mono scrollbar-thin scrollbar-thumb-slate-800">
          {logs.length === 0 ? (
            <p className="text-slate-500 italic text-center py-4">Aucun log récent pour le moment...</p>
          ) : (
            logs.map((log, index) => (
              <div key={index} className="flex flex-col sm:flex-row gap-2 border-b border-slate-900 pb-1.5 last:border-0 last:pb-0">
                <span className="text-slate-500 font-semibold shrink-0">
                  [{new Date(log.timestamp).toLocaleTimeString()}]
                </span>
                <span className={`uppercase font-bold shrink-0 text-[10px] px-1 py-0.2 rounded ${
                  log.level === "error" ? "bg-rose-950/80 text-rose-400 border border-rose-800" :
                  log.level === "warn" ? "bg-amber-950/80 text-amber-400 border border-amber-800" :
                  "bg-slate-800 text-slate-400"
                }`}>
                  {log.level}
                </span>
                <span className="text-indigo-400 font-medium shrink-0">
                  {log.service}
                </span>
                <span className="text-slate-300 break-all">
                  {log.message}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
