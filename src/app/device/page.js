"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, Layers, RefreshCw } from "lucide-react";
import InstructionsPanel from "@/app/device/_components/InstructionsPanel";
import ConsoleOut from "@/app/device/_components/ConsoleOut";
import GatewayConfig from "@/app/device/_components/GatewayConfig";
import FleetAverages from "@/app/device/_components/FleetAverages";
import { useTheme } from "@/app/_components/ThemeContext";

export default function DeviceClientPage() {
  const { theme } = useTheme();
  const [adminId, setAdminId] = useState("ADM-8A9F");
  
  // Status & data states
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [thoughts, setThoughts] = useState([]);
  const [workflowMachines, setWorkflowMachines] = useState([]);
  const [loadingMachines, setLoadingMachines] = useState(true);
  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState(null);

  // Load active workspace & compute fleet averages
  const loadWorkspaceData = useCallback(() => {
    if (typeof window === "undefined") return;

    try {
      // 1. Discover all registered projects
      let currentProjects = [];
      const rawProjects = localStorage.getItem("workspace_projects");
      if (rawProjects) {
        try {
          currentProjects = JSON.parse(rawProjects);
          setProjects(currentProjects);
        } catch (e) { console.warn("Failed to parse projects:", e); }
      }

      // 2. Resolve active workspace ID
      let resolvedId = localStorage.getItem("activeProjectId");
      if (!resolvedId && currentProjects.length > 0) {
        resolvedId = currentProjects[0].id;
      }
      setActiveProjectId(resolvedId);

      // 3. Load thoughts for resolved workspace
      if (resolvedId) {
        try {
          const rawThoughts = localStorage.getItem(`workspace_thoughts_${resolvedId}`);
          if (rawThoughts) {
            setThoughts(JSON.parse(rawThoughts));
          }
        } catch (e) { console.warn("Failed to load thoughts:", e); }
      }

      // 4. Calculate fleet sensor averages from workspace dataset
      if (resolvedId) {
        const localDataRaw = localStorage.getItem(`workspace_data_${resolvedId}`);
        if (localDataRaw) {
          const parsed = JSON.parse(localDataRaw);
          if (parsed.machines && parsed.machines.length > 0) {
            const calculated = parsed.machines.map((m) => {
              const telemetryList = parsed.telemetry && parsed.telemetry[m.id] ? parsed.telemetry[m.id] : [];
              let totalTemp = 0, totalVib = 0, totalPres = 0, totalCur = 0;
              telemetryList.forEach((pt) => {
                totalTemp += Number(pt.temperature) || 0;
                totalVib += Number(pt.vibration) || 0;
                totalPres += Number(pt.pressure) || 0;
                totalCur += Number(pt.current) || 0;
              });
              const count = telemetryList.length || 1;
              return {
                id: m.id,
                name: m.name,
                status: m.status || "Operational",
                avg_temp: parseFloat((totalTemp / count).toFixed(2)),
                avg_vib: parseFloat((totalVib / count).toFixed(2)),
                avg_pres: parseFloat((totalPres / count).toFixed(2)),
                avg_cur: parseFloat((totalCur / count).toFixed(2))
              };
            });

            setWorkflowMachines(calculated);
            setLoadingMachines(false);
            return;
          }
        }
      }
    } catch (err) {
      console.warn("Error calculating fleet averages from local storage:", err);
    }

    // Fallback: Fetch from API if local workspace data not found
    const fetchApiAverages = async () => {
      try {
        const headers = {};
        const dbUrl = localStorage.getItem("local_database_url");
        const geminiKey = localStorage.getItem("local_gemini_api_key");
        if (dbUrl) headers["x-custom-db-url"] = dbUrl;
        if (geminiKey) headers["x-custom-gemini-key"] = geminiKey;

        const res = await fetch("/api/reports?action=averages", { headers });
        if (res.ok) {
          const data = await res.json();
          setWorkflowMachines(data.machines || []);
        }
      } catch (err) {
        console.error("Failed to fetch API fleet averages:", err);
      } finally {
        setLoadingMachines(false);
      }
    };

    fetchApiAverages();
  }, []);

  // Initial load + Real-time cross-tab and storage sync
  useEffect(() => {
    loadWorkspaceData();

    const handleStorageChange = (e) => {
      if (
        !e.key ||
        e.key.startsWith("workspace_data_") ||
        e.key.startsWith("workspace_thoughts_") ||
        e.key === "activeProjectId" ||
        e.key === "workspace_projects"
      ) {
        loadWorkspaceData();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [loadWorkspaceData]);

  // Handle switching workspace directly in device client
  const handleSwitchWorkspace = (newId) => {
    setActiveProjectId(newId);
    localStorage.setItem("activeProjectId", newId);
    loadWorkspaceData();
  };

  // Forced telemetry broadcast to admin
  const handleBroadcastFleet = async () => {
    if (workflowMachines.length === 0) {
      setErrorMsg("No machines in workflow fleet to broadcast.");
      return;
    }
    if (!adminId) {
      setErrorMsg("Admin Link ID is required for broadcasting.");
      return;
    }

    setErrorMsg("");
    setSuccessMsg("");
    setSubmitting(true);

    const getCustomHeaders = (extraHeaders = {}) => {
      const headers = { ...extraHeaders };
      if (typeof window !== "undefined") {
        const dbUrl = localStorage.getItem("local_database_url");
        const geminiKey = localStorage.getItem("local_gemini_api_key");
        if (dbUrl) headers["x-custom-db-url"] = dbUrl;
        if (geminiKey) headers["x-custom-gemini-key"] = geminiKey;
      }
      return headers;
    };
    
    let successCount = 0;
    for (const machine of workflowMachines) {
      try {
        const res = await fetch("/api/reports", {
          method: "POST",
          headers: getCustomHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({
            adminId,
            machineId: machine.id,
            status: machine.status,
            temperature: parseFloat(machine.avg_temp),
            vibration: parseFloat(machine.avg_vib),
            pressure: parseFloat(machine.avg_pres),
            current: parseFloat(machine.avg_cur),
            message: `Forced broadcast of historical average telemetry for ${machine.name} (${machine.id}).`
          })
        });

        if (res.ok) {
          successCount++;
        }
      } catch (err) {
        console.error("Network timeout broadcasting machine:", machine.id, err);
      }
    }
    
    // Append broadcast completion event to thoughts log stream
    const broadcastEvent = {
      id: Date.now() + Math.random(),
      agent: "IoT Broadcast",
      type: "planning",
      text: `Forced broadcast completed: Transmitted ${successCount}/${workflowMachines.length} machine sensor telemetry reports to Admin (${adminId}).`
    };

    setThoughts(prev => {
      const nextThoughts = [...prev, broadcastEvent];
      if (activeProjectId) {
        try {
          localStorage.setItem(`workspace_thoughts_${activeProjectId}`, JSON.stringify(nextThoughts));
        } catch (e) { console.warn("Failed to persist thoughts:", e); }
      }
      return nextThoughts;
    });

    setSuccessMsg(`Forced broadcast completed! ${successCount}/${workflowMachines.length} reports successfully transmitted to Admin.`);
    setSubmitting(false);
  };

  const activeProject = projects.find(p => p.id === activeProjectId) || null;

  return (
    <div className={`relative min-h-screen font-sans p-4 md:p-6 overflow-hidden transition-colors duration-300 flex flex-col ${
      theme === 'dark' ? 'bg-[#04060a] text-slate-300' : 'bg-[#f8fafc] text-slate-700'
    }`}>
      {/* Grid Pattern and Background Glow */}
      <div className={`absolute inset-0 bg-[linear-gradient(to_right,${theme === 'dark' ? '#090d16' : '#e2e8f0'}_1px,transparent_1px),linear-gradient(to_bottom,${theme === 'dark' ? '#090d16' : '#e2e8f0'}_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-35 pointer-events-none`}></div>
      <div className={`absolute top-[20%] right-[-10%] w-[50%] h-[50%] rounded-full ${theme === 'dark' ? 'bg-emerald-950/10' : 'bg-emerald-400/10'} blur-[100px] pointer-events-none`}></div>
      <div className={`absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full ${theme === 'dark' ? 'bg-blue-950/10' : 'bg-blue-400/10'} blur-[100px] pointer-events-none`}></div>

      {/* Top Bar with Back Navigation Button and Workspace Selector */}
      <div className="relative w-full max-w-[1920px] mx-auto z-20 mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link 
            href="/dashboard"
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-[11px] font-mono uppercase tracking-wider font-bold transition-all shadow-sm ${
              theme === 'dark' 
                ? 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-850 hover:text-white text-slate-300' 
                : 'bg-white border-slate-200 hover:bg-slate-50 hover:text-slate-900 text-slate-700'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Control Tower</span>
          </Link>

          {/* Active Workspace Selector */}
          {projects.length > 0 && (
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono transition-colors ${
              theme === 'dark' ? 'bg-[#080d16] border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-700 shadow-sm'
            }`}>
              <Layers className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold hidden sm:inline">Workspace:</span>
              <select
                value={activeProjectId || ""}
                onChange={(e) => handleSwitchWorkspace(e.target.value)}
                className={`bg-transparent text-xs font-bold font-mono outline-none cursor-pointer ${
                  theme === 'dark' ? 'text-white' : 'text-slate-900'
                }`}
              >
                {projects.map(proj => (
                  <option key={proj.id} value={proj.id} className={theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>
                    {proj.name} ({proj.id})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadWorkspaceData}
            title="Refresh fleet sensor averages"
            className={`p-2 rounded-xl border text-xs font-mono transition-all ${
              theme === 'dark' ? 'bg-[#080d16] border-slate-800 text-slate-400 hover:text-white' : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 shadow-sm'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[10px] font-mono font-semibold ${
            theme === 'dark' ? 'bg-[#080d16] border-slate-800 text-emerald-400' : 'bg-white border-slate-200 text-emerald-700 shadow-sm'
          }`}>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>GATEWAY NODE ONLINE</span>
          </div>
        </div>
      </div>

      <div className="relative w-full max-w-[1920px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 z-10 flex-1">
        
        {/* Left column (4 cols): Instructions and Live Console */}
        <div className="lg:col-span-4 xl:col-span-4 space-y-6 flex flex-col">
          <InstructionsPanel theme={theme} />
          <ConsoleOut thoughts={thoughts} theme={theme} />
        </div>

        {/* Right column (8 cols): Fleet Averages & Broadcasting */}
        <div className="lg:col-span-8 xl:col-span-8 space-y-6 flex flex-col">
          <GatewayConfig adminId={adminId} setAdminId={setAdminId} theme={theme} />
          
          <FleetAverages 
            workflowMachines={workflowMachines}
            loadingMachines={loadingMachines}
            submitting={submitting}
            errorMsg={errorMsg}
            successMsg={successMsg}
            handleBroadcastFleet={handleBroadcastFleet}
            theme={theme}
          />
        </div>

      </div>
    </div>
  );
}
