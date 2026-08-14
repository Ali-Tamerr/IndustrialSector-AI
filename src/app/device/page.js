"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import InstructionsPanel from "@/app/device/_components/InstructionsPanel";
import ConsoleOut from "@/app/device/_components/ConsoleOut";
import GatewayConfig from "@/app/device/_components/GatewayConfig";
import FleetAverages from "@/app/device/_components/FleetAverages";
import { useTheme } from "@/app/_components/ThemeContext";

export default function DeviceClientPage() {
  const { theme } = useTheme();
  const [adminId, setAdminId] = useState("ADM-8A9F");
  
  // Status states
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [thoughts, setThoughts] = useState([]);
  const [localLogs, setLocalLogs] = useState([]);
  const [workflowMachines, setWorkflowMachines] = useState([]);
  const [loadingMachines, setLoadingMachines] = useState(true);

  const addLog = (text) => {
    setLocalLogs(prev => [{ id: Date.now() + Math.random(), agent: "IoT Client", type: text.startsWith("ERROR") ? "warning" : text.startsWith("SUCCESS") ? "planning" : "info", text }, ...prev].slice(0, 12));
  };

  // Load thoughts from localStorage (persisted by dashboard/root portal) + subscribe for live sync
  useEffect(() => {
    const activeId = localStorage.getItem("activeProjectId");

    // Load persisted agent thoughts
    if (activeId) {
      try {
        const raw = localStorage.getItem(`workspace_thoughts_${activeId}`);
        if (raw) {
          setThoughts(JSON.parse(raw));
        }
      } catch (e) { console.warn("Failed to load thoughts:", e); }
    }

    // Cross-tab live sync: when dashboard writes new thoughts, update here instantly
    const handleStorage = (e) => {
      if (e.key && e.key.startsWith("workspace_thoughts_") && e.newValue) {
        try {
          setThoughts(JSON.parse(e.newValue));
        } catch (err) { /* ignore parse errors */ }
      }
    };
    window.addEventListener("storage", handleStorage);

    setLocalLogs([
      { id: 1, agent: "IoT Client", type: "info", text: "IoT telemetry client initialized." },
      { id: 2, agent: "IoT Client", type: "info", text: "Ready to transmit to local gateway." }
    ]);

    // Fetch machines with their historical averages
    const fetchAverages = async () => {
      try {
        if (typeof window !== "undefined") {
          if (activeId) {
            const localDataRaw = localStorage.getItem(`workspace_data_${activeId}`);
            if (localDataRaw) {
              const parsed = JSON.parse(localDataRaw);
              if (parsed.machines && parsed.machines.length > 0) {
                const calculated = parsed.machines.map((m) => {
                  const telemetryList = parsed.telemetry && parsed.telemetry[m.id] ? parsed.telemetry[m.id] : [];
                  let totalTemp = 0, totalVib = 0, totalPres = 0, totalCur = 0;
                  telemetryList.forEach((pt) => {
                    totalTemp += pt.temperature || 0;
                    totalVib += pt.vibration || 0;
                    totalPres += pt.pressure || 0;
                    totalCur += pt.current || 0;
                  });
                  const count = telemetryList.length || 1;
                  return {
                    id: m.id,
                    name: m.name,
                    status: m.status,
                    avg_temp: parseFloat((totalTemp / count).toFixed(2)),
                    avg_vib: parseFloat((totalVib / count).toFixed(2)),
                    avg_pres: parseFloat((totalPres / count).toFixed(2)),
                    avg_cur: parseFloat((totalCur / count).toFixed(2))
                  };
                });
                setWorkflowMachines(calculated);
                addLog(`SUCCESS: Loaded ${calculated.length} machines with averages from local storage.`);
                setLoadingMachines(false);
                return;
              }
            }
          }
        }
      } catch (localErr) {
        console.warn("Failed to load averages from local storage, falling back to API:", localErr);
      }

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

      try {
        const res = await fetch("/api/reports?action=averages", {
          headers: getCustomHeaders()
        });
        if (res.ok) {
          const data = await res.json();
          setWorkflowMachines(data.machines || []);
          addLog("SUCCESS: Loaded fleet averages from Control Tower API.");
        } else {
          addLog("ERROR: Failed to fetch active fleet averages.");
        }
      } catch (err) {
        addLog("ERROR: Connection to averages API failed.");
      } finally {
        setLoadingMachines(false);
      }
    };
    
    fetchAverages();

    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const handleBroadcastFleet = async () => {
    if (workflowMachines.length === 0) {
      addLog("ERROR: No machines in workflow to broadcast.");
      return;
    }
    if (!adminId) {
      addLog("ERROR: Admin Link ID is required for broadcasting.");
      return;
    }
    setSubmitting(true);
    addLog(`BROADCAST: Starting forced transmission for ${workflowMachines.length} machines...`);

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
      addLog(`Broadcasting average telemetry for ${machine.id}...`);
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

        const data = await res.json();
        if (res.ok) {
          successCount++;
          addLog(`SUCCESS: ${machine.id} averages received. (ID: ${data.reportId})`);
        } else {
          addLog(`ERROR: ${machine.id} rejected. Reason: ${data.error}`);
        }
      } catch (err) {
        addLog(`ERROR: Network timeout for ${machine.id}.`);
      }
    }
    
    addLog(`BROADCAST COMPLETE: Transmitted ${successCount}/${workflowMachines.length} reports successfully.`);
    setSuccessMsg(`Forced broadcast completed! ${successCount}/${workflowMachines.length} reports sent.`);
    setSubmitting(false);
  };

  return (
    <div className={`relative min-h-screen font-sans p-4 md:p-6 overflow-hidden transition-colors duration-300 flex flex-col ${
      theme === 'dark' ? 'bg-[#04060a] text-slate-300' : 'bg-[#f8fafc] text-slate-700'
    }`}>
      {/* Grid Pattern and Background Glow */}
      <div className={`absolute inset-0 bg-[linear-gradient(to_right,${theme === 'dark' ? '#090d16' : '#e2e8f0'}_1px,transparent_1px),linear-gradient(to_bottom,${theme === 'dark' ? '#090d16' : '#e2e8f0'}_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-35 pointer-events-none`}></div>
      <div className={`absolute top-[20%] right-[-10%] w-[50%] h-[50%] rounded-full ${theme === 'dark' ? 'bg-emerald-950/10' : 'bg-emerald-400/10'} blur-[100px] pointer-events-none`}></div>
      <div className={`absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full ${theme === 'dark' ? 'bg-blue-950/10' : 'bg-blue-400/10'} blur-[100px] pointer-events-none`}></div>

      {/* Top Bar with Back Navigation Button */}
      <div className="relative w-full max-w-[1920px] mx-auto z-20 mb-5 flex items-center justify-between gap-4">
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
        <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[10px] font-mono font-semibold ${
          theme === 'dark' ? 'bg-[#080d16] border-slate-800 text-emerald-400' : 'bg-white border-slate-200 text-emerald-700'
        }`}>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>GATEWAY NODE ONLINE</span>
        </div>
      </div>

      <div className="relative w-full max-w-[1920px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 z-10 flex-1">
        
        {/* Left column (4 cols): Instructions and Live Console */}
        <div className="lg:col-span-4 xl:col-span-4 space-y-6 flex flex-col">
          <InstructionsPanel theme={theme} />
          <ConsoleOut thoughts={thoughts} localLogs={localLogs} theme={theme} />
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
