"use client";

import { useRef, useEffect } from "react";
import { Cpu } from "lucide-react";

export default function ConsoleOut({ thoughts = [], theme = "dark" }) {
  const containerRef = useRef(null);

  // Auto scroll console terminal scroll container
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [thoughts]);

  return (
    <div className={`border rounded-2xl flex flex-col overflow-hidden relative font-mono transition-colors duration-300 min-h-[380px] max-h-[380px] ${
      theme === "dark"
        ? "bg-[#080a0f] border-[#182030] shadow-sm"
        : "bg-white border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
    }`}>
      {/* Console Header */}
      <div className={`border-b px-4 py-3 flex items-center justify-between text-[9px] ${
        theme === "dark" 
          ? "border-[#182030]/80 bg-[#0c0f17] text-slate-500" 
          : "border-slate-100 bg-slate-50 text-slate-600"
      }`}>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1.5">
            <span className="h-2 w-2 rounded-full bg-red-500/40"></span>
            <span className="h-2 w-2 rounded-full bg-yellow-500/40"></span>
            <span className="h-2 w-2 rounded-full bg-green-500/40"></span>
          </div>
          <span className={`ml-2 font-bold uppercase tracking-widest text-[9px] flex items-center gap-1.5 ${
            theme === "dark" ? "text-slate-300" : "text-slate-700"
          }`}>
            <Cpu className="w-3.5 h-3.5 text-cyan-500" />
            <span>ORCHESTRATOR_EXEC_LOG</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
            theme === "dark"
              ? "bg-cyan-950/30 border-cyan-500/30 text-cyan-400"
              : "bg-cyan-50 border-cyan-200 text-cyan-700"
          }`}>
            {thoughts.length} {thoughts.length === 1 ? "Event" : "Events"}
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        </div>
      </div>
      
      {/* Terminal Body */}
      <div 
        ref={containerRef} 
        className={`p-4 flex-1 overflow-y-auto font-mono text-[11px] space-y-2.5 scroll-smooth leading-relaxed ${
          theme === "dark" ? "bg-[#05070a]" : "bg-slate-50/30"
        }`}
      >
        {thoughts.length === 0 ? (
          <div className={`text-center py-16 italic ${theme === "dark" ? "text-slate-600" : "text-slate-400"}`}>
            No orchestrator execution history recorded yet. Run a simulation from the dashboard.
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
            } else if (log.agent.includes("IoT") || log.agent.includes("Broadcast")) {
              tagColor = theme === "dark"
                ? "text-teal-400 bg-teal-400/10 border-teal-400/20"
                : "text-teal-700 bg-teal-50 border-teal-200";
            }

            return (
              <div key={log.id} className={`border-l pl-3 py-1 rounded transition-colors duration-150 text-left ${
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
        )}
      </div>
    </div>
  );
}
