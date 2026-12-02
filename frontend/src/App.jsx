import { useCallback, useEffect, useState } from "react";
import { BarChart3, FileBadge, LayoutDashboard, ShieldCheck } from "lucide-react";
import { api } from "./api.js";
import Dashboard from "./pages/Dashboard.jsx";
import Credentials from "./pages/Credentials.jsx";
import Proof from "./pages/Proof.jsx";
import Benchmarks from "./pages/Benchmarks.jsx";

const PAGES = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard, component: Dashboard },
  { key: "credentials", label: "Credential & Batch", icon: FileBadge, component: Credentials },
  { key: "proof", label: "ZK Proof", icon: ShieldCheck, component: Proof },
  { key: "benchmarks", label: "Benchmark Results", icon: BarChart3, component: Benchmarks },
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [status, setStatus] = useState(null);

  const refresh = useCallback(async () => {
    setStatus(await api("/status"));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const Current = PAGES.find((p) => p.key === page).component;

  return (
    <div className="min-h-screen md:flex">
      <nav className="border-b border-slate-200 bg-white md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="px-5 py-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Credential ZK-STARK</p>
          <p className="mt-1 text-sm text-slate-500">Demonstration dashboard</p>
        </div>
        <ul className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible">
          {PAGES.map(({ key, label, icon: Icon }) => (
            <li key={key}>
              <button
                type="button"
                onClick={() => setPage(key)}
                className={`flex w-full items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
                  page === key ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 md:px-8">
        <Current status={status} refresh={refresh} />
      </main>
    </div>
  );
}
