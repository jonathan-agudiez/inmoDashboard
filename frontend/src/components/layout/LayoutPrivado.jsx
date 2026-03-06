import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function LayoutPrivado({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/40 p-4">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 lg:grid-cols-[240px_1fr]">
        <div className="lg:h-[calc(100vh-2rem)]">
          <Sidebar />
        </div>
        <main className="min-w-0">
          <Topbar />
          {children}
        </main>
      </div>
    </div>
  );
}
