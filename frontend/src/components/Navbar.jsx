import { Menu } from "lucide-react";

export default function Navbar({ title, openSidebar }) {
  return (
    <header className="flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-5 md:px-8">
      <button aria-label="Open sidebar" className="text-slate-600 md:hidden" onClick={openSidebar}><Menu size={22} /></button>
      <h1 className="text-xl font-bold text-slate-900">{title}</h1>
    </header>
  );
}
