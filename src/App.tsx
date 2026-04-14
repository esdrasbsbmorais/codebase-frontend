import { useState } from "react";
import { Assistente, type UserNeedsContext } from "./Assistente";
import { Ajuda } from "./Ajuda";
import { Chat } from "./Chat";
import { AppProvider, useApp } from "./AppContext";
import { HelpCircle, ArrowLeft, MessageSquare, Moon, Sun, Hand, X } from "lucide-react";

type View = "assistente" | "ajuda" | "chat";

function AppContent() {
  const [view, setView] = useState<View>("assistente");
  const [contexto, setContexto] = useState<UserNeedsContext | null>(null);
  const [showA11yMenu, setShowA11yMenu] = useState(false);
  const { modoEscuro, setModoEscuro, tamanhoFonte, setTamanhoFonte } = useApp();

  const handleConcluir = (ctx: UserNeedsContext) => {
    setContexto(ctx);
    setView("chat");
  };

  return (
    <div className={`min-h-screen ${modoEscuro ? "bg-gray-900" : "bg-gray-100"}`}>
      <div className={`min-h-screen ${modoEscuro ? "bg-gray-800" : "bg-white"}`}>
        <div className={`${modoEscuro ? "bg-gray-700" : "bg-[#1351B4]"} text-white p-4 flex items-center justify-between sticky top-0 z-10`}>
          {view === "ajuda" || view === "chat" ? (
            <button
              onClick={() => setView("assistente")}
              className="flex items-center gap-2 text-white/90 hover:text-white"
            >
              <ArrowLeft size={20} />
              <span style={{ fontSize: "0.9em" }}>Voltar</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <MessageSquare size={20} />
              <span style={{ fontSize: "1em", fontWeight: "bold" }}>Assistente Virtual</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={() => setModoEscuro(!modoEscuro)}
              className="flex items-center justify-center w-9 h-9 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
              title={modoEscuro ? "Modo Claro" : "Modo Escuro"}
            >
              {modoEscuro ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {view !== "chat" && (
              <button
                onClick={() => setView(view === "assistente" ? "ajuda" : "assistente")}
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors"
              >
                <HelpCircle size={18} />
                <span style={{ fontSize: "0.85em" }}>Ajuda</span>
              </button>
            )}

            <div className="relative">
              <button
                onClick={() => setShowA11yMenu(!showA11yMenu)}
                className="flex items-center justify-center w-9 h-9 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
                title="Acessibilidade"
              >
                <Hand size={18} />
              </button>
              {showA11yMenu && (
                <div className={`absolute right-0 top-full mt-2 ${modoEscuro ? "bg-gray-600" : "bg-white"} rounded-lg shadow-lg p-3 z-20`}>
                  <div className={`${modoEscuro ? "text-gray-200" : "text-gray-700"} text-sm font-medium mb-2`}>Acessibilidade</div>
                  <div className="border-t border-gray-300 pt-2">
                    <div className={`${modoEscuro ? "text-gray-400" : "text-gray-500"} text-xs mb-1`}>Tamanho da fonte</div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setTamanhoFonte(Math.max(0.8, tamanhoFonte - 0.1))}
                        className="px-2 py-1 bg-gray-200 rounded text-gray-700 text-sm"
                      >
                        A-
                      </button>
                      <span className={`${modoEscuro ? "text-gray-200" : "text-gray-700"} text-sm`}>{Math.round(tamanhoFonte * 100)}%</span>
                      <button
                        onClick={() => setTamanhoFonte(Math.min(1.5, tamanhoFonte + 0.1))}
                        className="px-2 py-1 bg-gray-200 rounded text-gray-700 text-sm"
                      >
                        A+
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={view === "chat" ? "h-[calc(100dvh-68px)]" : "p-4"}>
          {view === "assistente" ? (
            <Assistente onConcluir={handleConcluir} />
          ) : view === "ajuda" ? (
            <Ajuda />
          ) : (
            <div className="h-full">
              <Chat />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}