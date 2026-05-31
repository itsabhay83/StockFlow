import { Boxes, LayoutDashboard, ShoppingCart, Users, X } from "lucide-react";
import { NavLink } from "react-router-dom";

const links = [
  ["/", "Dashboard", LayoutDashboard],
  ["/products", "Products", Boxes],
  ["/customers", "Customers", Users],
  ["/orders", "Orders", ShoppingCart],
];

export default function Sidebar({ open, close }) {
  return (
    <>
      {open && <button aria-label="Close sidebar" className="fixed inset-0 z-30 bg-slate-900/50 md:hidden" onClick={close} />}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 px-4 py-5 text-white transition-transform md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-9 flex items-center justify-between px-2">
          <div><p className="text-xl font-bold">StockFlow</p><p className="text-xs text-slate-400">Inventory Console</p></div>
          <button aria-label="Close sidebar" className="md:hidden" onClick={close}><X size={20} /></button>
        </div>
        <nav className="space-y-1">
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === "/"} onClick={close} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"}`}>
              <Icon size={18} />{label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
