import { House, Activity, CheckSquare, Phone } from "lucide-react";
import { NavLink } from "react-router";

export const tabs = [
  { path: "/menu", label: "Início", icon: House },
  { path: "/dor", label: "Controle da dor", icon: Activity },
  { path: "/checklist", label: "Checklist", icon: CheckSquare },
  { path: "/emergencia", label: "Emergência", icon: Phone },
];

export function BottomNavbar() {
  return (
    <nav aria-label="Navegação principal" className="fixed bottom-0 inset-x-0 z-40 border-t border-[#E2EBE6] bg-white shadow-lg" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
      <div className="mx-auto grid max-w-4xl grid-cols-4 gap-1 px-2 py-2">
        {tabs.map(({ path, label, icon: Icon }) => (
          <NavLink key={path} to={path} end className={({ isActive }) => `flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 text-center text-xs focus-visible:ring-2 focus-visible:ring-[#065F46] ${isActive ? "bg-[#DDF2E9] font-semibold text-[#065F46]" : path === "/emergencia" ? "text-orange-600" : "text-slate-500"}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
