import Game from "./pages/Game";
import Verify from "./pages/Verify";
import { useState } from "react";

export default function App() {
  const [page, setPage] = useState("game");

  const btnBase = "px-4 py-2 rounded-lg text-sm font-semibold transition-all";
  const gameActive = page === "game"
    ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md"
    : "bg-slate-100 text-slate-800 hover:bg-slate-200";
  const verifyActive = page === "verify"
    ? "bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-md"
    : "bg-slate-100 text-slate-800 hover:bg-slate-200";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <header className="fixed inset-x-0 top-0 z-50 pointer-events-auto bg-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-end gap-3">
          <button
            className={`${btnBase} ${gameActive} pointer-events-auto`}
            onClick={() => setPage("game")}
            aria-pressed={page === "game"}
          >
            Game
          </button>

          <button
            className={`${btnBase} ${verifyActive} pointer-events-auto`}
            onClick={() => setPage("verify")}
            aria-pressed={page === "verify"}
          >
            Verify
          </button>
        </div>
      </header>

      <div className="h-20" />

      {page === "game" ? <Game /> : <Verify />}
    </div>
  );
}
