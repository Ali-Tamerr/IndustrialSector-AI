import { Terminal, HelpCircle } from "lucide-react";

export default function InstructionsPanel({ theme = "dark" }) {
  return (
    <div className={`border rounded-2xl p-6 transition-colors duration-300 ${
      theme === "dark" 
        ? "bg-[#080d16]/90 border-slate-800 text-slate-300 shadow-sm" 
        : "bg-white border-slate-200/80 text-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
    }`}>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center border border-emerald-500/20 shadow-sm">
          <Terminal className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className={`text-base font-bold font-now ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
            IoT Device Client
          </h1>
          <p className={`text-[10px] font-mono tracking-wider font-bold ${theme === "dark" ? "text-emerald-400" : "text-emerald-600"}`}>
            Local Reporting Node
          </p>
        </div>
      </div>
      
      <p className={`text-xs leading-relaxed mb-4 ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>
        Simulates hardware monitoring devices in the workflow. It computes the average sensor values of the machines from the beginning of the workflow, then broadcasts them directly to the admin account.
      </p>

      <div className={`p-3 rounded-xl border text-xs space-y-2 ${
        theme === "dark" 
          ? "bg-slate-900/60 border-slate-800/80 text-slate-300" 
          : "bg-slate-50 border-slate-200 text-slate-700"
      }`}>
        <h2 className={`font-semibold flex items-center gap-1.5 ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
          <HelpCircle className="w-3.5 h-3.5 text-blue-500" />
          <span>How to use:</span>
        </h2>
        <ol className={`list-decimal pl-4 space-y-1 ${theme === "dark" ? "text-slate-400" : "text-slate-600"}`}>
          <li>Input the target Admin Link ID (Default: <code className={`px-1 rounded font-mono ${theme === "dark" ? "text-emerald-300 bg-emerald-950/40" : "text-emerald-700 bg-emerald-100/60"}`}>ADM-8A9F</code>).</li>
          <li>Wait for the fleet's historical sensor averages to calculate.</li>
          <li>Trigger the Forced Broadcast to send all machine telemetry to the admin.</li>
        </ol>
      </div>
    </div>
  );
}
