import { Cpu, Send } from "lucide-react";

export default function FleetAverages({
  workflowMachines,
  loadingMachines,
  submitting,
  errorMsg,
  successMsg,
  handleBroadcastFleet,
  theme = "dark"
}) {
  return (
    <div className={`border rounded-2xl p-6 md:p-8 space-y-6 transition-colors duration-300 ${
      theme === "dark"
        ? "bg-[#080d16]/90 border-slate-800 text-slate-300 shadow-sm"
        : "bg-white border-slate-200/80 text-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
    }`}>
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b ${
        theme === "dark" ? "border-slate-800" : "border-slate-100"
      }`}>
        <div>
          <h2 className={`text-base font-bold font-now flex items-center gap-2 ${
            theme === "dark" ? "text-white" : "text-slate-900"
          }`}>
            <Cpu className="w-5 h-5 text-emerald-500" />
            <span>Workflow Fleet & Averages</span>
          </h2>
          <p className={`text-[11px] mt-1 ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>
            Average sensor values since the beginning of the workflow until page loaded.
          </p>
        </div>
        
        <button
          type="button"
          disabled={submitting || loadingMachines || workflowMachines.length === 0}
          onClick={handleBroadcastFleet}
          className="py-2.5 px-5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold rounded-xl text-xs transition-all duration-200 shadow-sm border border-emerald-500/20 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 font-mono cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send</span>
        </button>
      </div>

      {errorMsg && (
        <div className={`p-4 rounded-xl border text-xs ${
          theme === "dark" ? "bg-red-950/40 border-red-800/50 text-red-200" : "bg-red-50 border-red-200 text-red-700"
        }`}>
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className={`p-4 rounded-xl border text-xs ${
          theme === "dark" ? "bg-emerald-950/30 border-emerald-900 text-emerald-200" : "bg-emerald-50 border-emerald-200 text-emerald-700"
        }`}>
          {successMsg}
        </div>
      )}

      {loadingMachines ? (
        <div className="py-12 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin"></div>
          <p className="text-xs text-slate-500 font-mono">Calculating historical fleet averages...</p>
        </div>
      ) : workflowMachines.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-500">
          No registered machines found in the current workflow.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className={`border-b font-mono uppercase tracking-wider text-[10px] ${
                theme === "dark" ? "border-slate-800/60 text-slate-400" : "border-slate-200 text-slate-500"
              }`}>
                <th className="py-3 px-2">Machine ID</th>
                <th className="py-3 px-2">Machine Name</th>
                <th className="py-3 px-2">Health State</th>
                <th className="py-3 px-2 text-right">Avg Temp</th>
                <th className="py-3 px-2 text-right">Avg Vib</th>
                <th className="py-3 px-2 text-right">Avg Pres</th>
                <th className="py-3 px-2 text-right">Avg Cur</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${theme === "dark" ? "divide-slate-800/40" : "divide-slate-100"}`}>
              {workflowMachines.map((machine) => {
                const statusColor = 
                  machine.status === "Operational" 
                    ? (theme === "dark" ? "text-emerald-400 bg-emerald-950/20 border-emerald-500/20" : "text-emerald-700 bg-emerald-50 border-emerald-200")
                    : machine.status === "Degraded" 
                    ? (theme === "dark" ? "text-amber-400 bg-amber-950/20 border-amber-500/20" : "text-amber-700 bg-amber-50 border-amber-200")
                    : (theme === "dark" ? "text-red-400 bg-red-950/20 border-red-500/20" : "text-red-700 bg-red-50 border-red-200");

                return (
                  <tr key={machine.id} className={`transition-colors ${
                    theme === "dark" ? "hover:bg-slate-900/20" : "hover:bg-slate-50"
                  }`}>
                    <td className={`py-3.5 px-2 font-mono font-bold ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      {machine.id}
                    </td>
                    <td className={`py-3.5 px-2 font-medium ${theme === "dark" ? "text-slate-300" : "text-slate-700"}`}>
                      {machine.name}
                    </td>
                    <td className="py-3.5 px-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold border ${statusColor}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        {machine.status}
                      </span>
                    </td>
                    <td className={`py-3.5 px-2 text-right font-mono ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      {machine.avg_temp}°C
                    </td>
                    <td className={`py-3.5 px-2 text-right font-mono ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      {machine.avg_vib} mm/s
                    </td>
                    <td className={`py-3.5 px-2 text-right font-mono ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      {machine.avg_pres} Bar
                    </td>
                    <td className={`py-3.5 px-2 text-right font-mono ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                      {machine.avg_cur} A
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
