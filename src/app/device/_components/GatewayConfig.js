export default function GatewayConfig({ adminId, setAdminId, theme = "dark" }) {
  return (
    <div className={`border rounded-2xl p-5 md:p-6 transition-colors duration-300 ${
      theme === "dark"
        ? "bg-[#080d16]/90 border-slate-800 text-slate-300 shadow-sm"
        : "bg-white border-slate-200/80 text-slate-700 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
    }`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className={`text-sm font-bold uppercase tracking-wider font-mono ${
            theme === "dark" ? "text-white" : "text-slate-900"
          }`}>
            Gateway Configuration
          </h2>
          <p className={`text-[11px] mt-0.5 ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>
            Configure your local broadcasting node target admin link identifier.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className={`text-[10px] font-bold uppercase tracking-wider shrink-0 font-mono ${
            theme === "dark" ? "text-slate-400" : "text-slate-500"
          }`}>
            Admin Link ID:
          </label>
          <input
            type="text"
            required
            placeholder="e.g. ADM-8A9F"
            value={adminId}
            onChange={(e) => setAdminId(e.target.value)}
            className={`w-36 sm:w-44 border focus:border-emerald-500 rounded-xl py-2 px-3.5 text-xs outline-none font-mono font-bold transition-colors ${
              theme === "dark"
                ? "bg-[#04060a] border-slate-800 text-emerald-400 placeholder-slate-600"
                : "bg-slate-50 border-slate-200 text-emerald-700 placeholder-slate-400"
            }`}
          />
        </div>
      </div>
    </div>
  );
}
