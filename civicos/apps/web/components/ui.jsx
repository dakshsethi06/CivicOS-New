import "./ui.css";
export function Card({ className = "", ...props }) {
    return <div className={`rounded-2xl border border-white/15 bg-white/[0.05] backdrop-blur-xl shadow-xl transition-all ${className}`} {...props}/>;
}
export function Field({ label, hint, ...props }) {
    return (<label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#8BA3C5]">{label}</span>
      <input className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-[#F0ECDD] placeholder:text-white/30 backdrop-blur-md transition-all focus:border-[#8BA3C5] focus:bg-white/[0.1] focus:outline-none focus:ring-2 focus:ring-[#8BA3C5]/30" {...props}/>
      {hint ? <span className="mt-1 block text-xs text-[#8BA3C5]/70">{hint}</span> : null}
    </label>);
}
export function Button({ className = "", ...props }) {
    return (<button className={`inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink shadow-lg shadow-accent/20 hover:brightness-110 hover:shadow-xl hover:scale-[1.01] transition-all disabled:opacity-50 cursor-pointer ${className}`} {...props}/>);
}
export function Badge({ children, tone = "neutral" }) {
    const tones = {
        neutral: "border-white/15 bg-white/[0.06] text-[#8BA3C5] backdrop-blur-md",
        accent: "border-accent/40 bg-accent-soft text-accent backdrop-blur-md",
        warn: "border-warn/30 bg-warn/15 text-warn backdrop-blur-md",
    };
    return (<span className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${tones[tone]}`}>
      {children}
    </span>);
}
export function ErrorNote({ message }) {
    if (!message)
        return null;
    return (<p role="alert" className="rounded-xl border border-danger/40 bg-danger/15 px-3 py-2 text-sm text-danger backdrop-blur-md">
      {message}
    </p>);
}
