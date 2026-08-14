"use client";

import { useState, useRef, useEffect } from "react";
import { Cpu, Terminal } from "lucide-react";

export default function ConsoleOut({ thoughts = [], localLogs = [], theme = "dark" }) {
  const [activeTab, setActiveTab] = useState("orchestrator");
  const containerRef = useRef(null);

  // Auto scroll console terminal scroll container
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [thoughts, localLogs, activeTab]);

  return (
    <div className={`border rounded-2xl flex flex-col overflow-hidden relative font-mono transition-colors duration-300 min-h-[360px] max-h-[360px] ${
      theme === "dark"
        ? "bg-[#080a0f] border-[#182030] shadow-sm"
        : "bg-white border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
    }`}>
      {/* Console Header Tabs */}
      <div className={`border-b px-4 py-2.5 flex items-center justify-between text-[9px] ${
        theme === "dark" 
          ? "border-[#182030]/80 bg-[#0c0f17] text-slate-500" 
          : "border-slate-100 bg-slate-50 text-slate-600"
      }`}>
        <div className="flex items-center space-x-1.5">
          <span className="h-2 w-2 rounded-full bg-red-500/30"></span>
          <span className="h-2 w-2 rounded-full bg-yellow-500/30"></span>
          <span className="h-2 w-2 rounded-full bg-green-500/30"></span>
          <span className={`ml-2 font-bold uppercase tracking-widest text-[9px] ${
            theme === "dark" ? "text-slate-400" : "text-slate-700"
          }`}>
            IoT_CONSOLE_OUT
          </span>
        </div>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
      </div>

      {/* Tabs Selector */}
      <div className={`flex border-b text-[10px] font-bold uppercase tracking-wider ${
        theme === "dark"
          ? "border-[#182030]/50 bg-[#070a0e]"
          : "border-slate-100 bg-slate-50/50"
      }`}>
        <button
          onClick={() => setActiveTab("orchestrator")}
          className={`flex-1 py-2 text-center transition-all duration-300 border-b-2 cursor-pointer ${
            activeTab === "orchestrator"
              ? (theme === "dark" ? "border-cyan-500 text-cyan-400 bg-cyan-950/10" : "border-cyan-600 text-cyan-700 bg-cyan-50/60")
              : (theme === "dark" ? "border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-900/20" : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50")
          }`}
        >
          <span className="flex items-center justify-center gap-1.5">
            <Cpu className="w-3.5 h-3.5" />
            <span>Orchestrator Log ({thoughts.length})</span>
          </span>
        </button>
        <button
          onClick={() => setActiveTab("client")}
          className={`flex-1 py-2 text-center transition-all duration-300 border-b-2 cursor-pointer ${
            activeTab === "client"
              ? (theme === "dark" ? "border-emerald-500 text-emerald-400 bg-emerald-950/10" : "border-emerald-600 text-emerald-700 bg-emerald-50/60")
              : (theme === "dark" ? "border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-900/20" : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/50")
          }`}
        >
          <span className="flex items-center justify-center gap-1.5">
            <Terminal className="w-3.5 h-3.5" />
            <span>IoT Client Log ({localLogs.length})</span>
          </span>
        </button>
      </div>
      
      {/* Terminal Body */}
      <div 
        ref={containerRef} 
        className={`p-4 flex-1 overflow-y-auto font-mono text-[11px] space-y-3 scroll-smooth leading-relaxed ${
          theme === "dark" ? "bg-[#05070a]" : "bg-slate-50/30"
        }`}
      >
        {activeTab === "orchestrator" ? (
          thoughts.length === 0 ? (
            <div className={`text-center py-12 italic ${theme === "dark" ? "text-slate-600" : "text-slate-400"}`}>
              No orchestrator execution history. Run a simulation in dashboard.
            </div>
          ) : (
            thoughts.map((log) => {
              let tagColor = theme === "dark" 
                ? "text-slate-400 bg-slate-500/10 border-slate-500/20" 
                : "text-slate-650 bg-slate-100 border-slate-200";
                
              if (log.agent.includes("Anomaly")) {
                tagColor = theme === "dark" 
                  ? "text-amber-400 bg-amber-400/10 border-amber-400/20" 
                  : "text-amber-700 bg-amber-50 border-amber-200";
              } else if (log.agent.includes("Diagnostic")) {
                tagColor = theme === "dark" 
                  ? "text-blue-400 bg-blue-400/10 border-blue-400/20" 
                  : "text-blue-700 bg-blue-50 border-blue-200";
              } else if (log.agent.includes("Planning") || log.agent.includes("Tool")) {
                tagColor = theme === "dark" 
                  ? "text-emerald-400 bg-emerald-400/10 border-emerald-400/20" 
                  : "text-emerald-700 bg-emerald-50 border-emerald-200";
              } else if (log.agent.includes("Sourcing") || log.agent.includes("Graph")) {
                tagColor = theme === "dark" 
                  ? "text-orange-400 bg-orange-400/10 border-orange-400/20" 
                  : "text-orange-700 bg-orange-50 border-orange-200";
              } else if (log.agent.includes("Simulator")) {
                tagColor = theme === "dark" 
                  ? "text-red-400 bg-red-400/10 border-red-400/20" 
                  : "text-red-700 bg-red-50 border-red-200";
              }

              return (
                <div key={log.id} className={`border-l pl-3 py-0.5 rounded transition-colors duration-150 text-left ${
                  theme === "dark" 
                    ? "border-slate-800 hover:bg-slate-900/40" 
                    : "border-slate-200 hover:bg-slate-100/60"
                }`}>
                  <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold border ${tagColor} mr-2 uppercase tracking-wide`}>
                    {log.agent}
                  </span>
                  <span className={theme === "dark" ? "text-slate-350" : "text-slate-700"}>
                    {log.text}
                  </span>
                </div>
              );
            })
          )
        ) : (
          localLogs.length === 0 ? (
            <div className={`text-center py-12 italic ${theme === "dark" ? "text-slate-600" : "text-slate-400"}`}>
              No local client logs recorded.
            </div>
          ) : (
            [...localLogs].reverse().map((log) => {
              let tagColor = theme === "dark" 
                ? "text-slate-400 bg-slate-500/10 border-slate-500/20" 
                : "text-slate-650 bg-slate-100 border-slate-200";

              if (log.type === "warning") {
                tagColor = theme === "dark" 
                  ? "text-amber-400 bg-amber-400/10 border-amber-400/20" 
                  : "text-amber-700 bg-amber-50 border-amber-200";
              } else if (log.type === "planning") {
                tagColor = theme === "dark" 
                  ? "text-emerald-400 bg-emerald-400/10 border-emerald-400/20" 
                  : "text-emerald-700 bg-emerald-50 border-emerald-200";
              }
              
              return (
                <div key={log.id} className={`border-l pl-3 py-0.5 rounded transition-colors duration-150 text-left ${
                  theme === "dark" 
                    ? "border-slate-800 hover:bg-slate-900/40" 
                    : "border-slate-200 hover:bg-slate-100/60"
                }`}>
                  <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold border ${tagColor} mr-2 uppercase tracking-wide`}>
                    {log.agent}
                  </span>
                  <span className={theme === "dark" ? "text-slate-350" : "text-slate-700"}>
                    {log.text}
                  </span>
                </div>
              );
            })
          )
        )}
      </div>
    </div>
  );
}
