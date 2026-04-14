import { useState } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { useApp } from "./AppContext";

export interface UserNeedsContext {
  categoria: string;
  categoriaLabel: string;
  categoriaEmoji: string;
  detalhe?: string;
  detalheLabel?: string;
  autoMensagem?: string;
}

interface DetalheItem {
  id: string;
  label: string;
  desc?: string;
  autoMensagem?: string;
}

interface Categoria {
  id: string;
  emoji: string;
  label: string;
  desc: string;
  urgente?: boolean;
  autoMensagem?: string;
  detalhes?: DetalheItem[];
}

const CATEGORIAS: Categoria[] = [
  {
    id: "saude",
    emoji: "🏥",
    label: "Saúde",
    desc: "Médico, consulta, remédio",
    detalhes: [
      {
        id: "mal_estar",
        label: "Tô passando mal",
        desc: "Febre, dor, mal-estar — não é emergência",
      },
      {
        id: "emergencia_saude",
        label: "Emergência grave agora",
        desc: "Acidente, infarto, inconsciente",
        autoMensagem:
          "Há uma emergência médica grave acontecendo agora, preciso de socorro urgente",
      },
      {
        id: "remedio",
        label: "Preciso de remédio ou receita",
        desc: "Medicamento contínuo ou receita médica",
      },
      {
        id: "cronico",
        label: "Tenho doença crônica",
        desc: "Diabetes, pressão alta, coração",
      },
    ],
  },
  {
    id: "trabalho",
    emoji: "💼",
    label: "Trabalho",
    desc: "Emprego, demissão, carteira",
    detalhes: [
      { id: "demitido", label: "Fui demitido", desc: "Quero pedir seguro desemprego" },
      {
        id: "sem_carteira",
        label: "Trabalho sem registro",
        desc: "Patrão não assina minha carteira",
      },
      {
        id: "nao_paga",
        label: "Patrão não está pagando",
        desc: "Salário atrasado ou não pago",
      },
      {
        id: "procuro_emprego",
        label: "Procuro emprego",
        desc: "Primeiro emprego ou recolocação",
      },
    ],
  },
  {
    id: "beneficios",
    emoji: "💰",
    label: "Benefícios",
    desc: "Bolsa Família, auxílios",
    detalhes: [
      {
        id: "sem_renda",
        label: "Não tenho renda",
        desc: "Preciso de apoio financeiro urgente",
      },
      {
        id: "bolsa_parou",
        label: "Meu benefício foi cortado",
        desc: "Bolsa Família ou auxílio parou",
      },
      {
        id: "cadunico",
        label: "Quero me cadastrar",
        desc: "CadÚnico, Bolsa Família",
      },
      {
        id: "fome",
        label: "Estou passando necessidade",
        desc: "Sem comida ou recursos básicos",
      },
    ],
  },
  {
    id: "aposentadoria",
    emoji: "👴",
    label: "Aposentadoria",
    desc: "INSS, pensão, BPC, FGTS",
    detalhes: [
      {
        id: "pedir_aposent",
        label: "Quero me aposentar",
        desc: "Pedir aposentadoria no INSS",
      },
      {
        id: "pensao",
        label: "Pensão por morte",
        desc: "Perdi parente que recebia INSS",
      },
      {
        id: "bpc",
        label: "BPC — idoso ou deficiente",
        desc: "Benefício sem precisar ter contribuído",
      },
      {
        id: "fgts",
        label: "Sacar FGTS",
        desc: "Fui demitido ou quero sacar",
      },
    ],
  },
  {
    id: "documentos",
    emoji: "📄",
    label: "Documentos",
    desc: "CPF, RG, certidões",
    detalhes: [
      { id: "cpf", label: "CPF", desc: "Tirar, consultar ou regularizar" },
      { id: "rg", label: "RG / Identidade", desc: "Tirar ou pedir segunda via" },
      { id: "ctps", label: "Carteira de Trabalho", desc: "Digital ou física" },
      {
        id: "certidao",
        label: "Certidão de nascimento",
        desc: "Segunda via ou novo registro",
      },
    ],
  },
  {
    id: "familia",
    emoji: "👨‍👩‍👧",
    label: "Família",
    desc: "Violência, abrigo, guarda",
    detalhes: [
      {
        id: "violencia",
        label: "Estou sofrendo violência",
        desc: "Agressão ou ameaça em casa",
        autoMensagem:
          "Estou sofrendo violência doméstica e preciso de ajuda urgente agora",
      },
      {
        id: "abrigo",
        label: "Preciso de abrigo",
        desc: "Sem onde morar com segurança",
      },
      {
        id: "guarda",
        label: "Guarda de filhos",
        desc: "Regularizar guarda ou adoção",
      },
      {
        id: "registro",
        label: "Registrar filho",
        desc: "Certidão de nascimento",
      },
    ],
  },
  {
    id: "emergencia",
    emoji: "🚨",
    label: "Emergência",
    desc: "Estou em perigo agora",
    urgente: true,
    autoMensagem: "Estou em perigo e preciso de socorro urgente agora",
  },
  {
    id: "outro",
    emoji: "❓",
    label: "Outro assunto",
    desc: "Não encontrei nada acima",
  },
];

interface Props {
  onConcluir: (ctx: UserNeedsContext) => void;
}

export function Assistente({ onConcluir }: Props) {
  const { modoEscuro } = useApp();
  const [etapa, setEtapa] = useState<"categoria" | "detalhe">("categoria");
  const [categoriaSelecionada, setCategoriaSelecionada] =
    useState<Categoria | null>(null);

  const selecionarCategoria = (cat: Categoria) => {
    if (cat.urgente || !cat.detalhes) {
      onConcluir({
        categoria: cat.id,
        categoriaLabel: cat.label,
        categoriaEmoji: cat.emoji,
        autoMensagem: cat.autoMensagem,
      });
      return;
    }
    setCategoriaSelecionada(cat);
    setEtapa("detalhe");
  };

  const selecionarDetalhe = (d: DetalheItem) => {
    if (!categoriaSelecionada) return;
    onConcluir({
      categoria: categoriaSelecionada.id,
      categoriaLabel: categoriaSelecionada.label,
      categoriaEmoji: categoriaSelecionada.emoji,
      detalhe: d.id,
      detalheLabel: d.label,
      autoMensagem: d.autoMensagem,
    });
  };

  const pular = () => {
    if (etapa === "categoria") {
      onConcluir({ categoria: "outro", categoriaLabel: "Geral", categoriaEmoji: "❓" });
    } else if (categoriaSelecionada) {
      onConcluir({
        categoria: categoriaSelecionada.id,
        categoriaLabel: categoriaSelecionada.label,
        categoriaEmoji: categoriaSelecionada.emoji,
      });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className={`${modoEscuro ? "bg-blue-900" : "bg-[#1351B4]"} text-white rounded-xl p-5`}>
        {etapa === "categoria" ? (
          <>
            <div style={{ fontSize: "1.15em", fontWeight: "bold" }}>
              👋 Olá! Em que posso ajudar?
            </div>
            <p
              style={{
                fontSize: "0.85em",
                opacity: 0.9,
                marginTop: "0.4rem",
                lineHeight: 1.7,
              }}
            >
              Toque no que mais combina com o que você precisa. Assim consigo te
              orientar melhor e mais rápido.
            </p>
          </>
        ) : (
          <>
            <button
              onClick={() => {
                setEtapa("categoria");
                setCategoriaSelecionada(null);
              }}
              className="flex items-center gap-1 text-white opacity-80 hover:opacity-100 mb-3"
              style={{ fontSize: "0.8em" }}
            >
              <ArrowLeft size={14} /> Voltar para os temas
            </button>
            <div style={{ fontSize: "1.05em", fontWeight: "bold" }}>
              {categoriaSelecionada?.emoji} {categoriaSelecionada?.label}
            </div>
            <p
              style={{
                fontSize: "0.85em",
                opacity: 0.9,
                marginTop: "0.3rem",
                lineHeight: 1.5,
              }}
            >
              O que está acontecendo especificamente?
            </p>
          </>
        )}
      </div>

      {etapa === "categoria" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat.id}
              onClick={() => selecionarCategoria(cat)}
              className={`flex flex-col items-start gap-2 p-4 rounded-xl border-2 text-left transition-all active:scale-95 ${
                cat.urgente
                  ? `${modoEscuro ? "border-red-700 bg-red-900/20" : "border-red-300 bg-red-50"} hover:${modoEscuro ? "bg-red-900/40" : "hover:bg-red-100"} hover:border-red-400`
                  : `${modoEscuro ? "border-gray-600 bg-gray-700" : "border-gray-200 bg-white"} hover:${modoEscuro ? "bg-gray-600" : "hover:bg-gray-50"} hover:border-[#1351B4]`
              }`}
              style={{ minHeight: "90px" }}
            >
              <span style={{ fontSize: "1.7em", lineHeight: 1 }}>{cat.emoji}</span>
              <div>
                <div
                  style={{
                    fontSize: "0.88em",
                    fontWeight: "bold",
                    color: cat.urgente ? "#C7311A" : modoEscuro ? "#E5E5E5" : "#1C1C1C",
                  }}
                >
                  {cat.label}
                </div>
                <div
                  style={{
                    fontSize: "0.72em",
                    color: cat.urgente ? "#C7311A" : modoEscuro ? "#A0A0A0" : "#666",
                    marginTop: "0.15rem",
                    lineHeight: 1.4,
                  }}
                >
                  {cat.desc}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {etapa === "detalhe" && categoriaSelecionada?.detalhes && (
        <div className="flex flex-col gap-2">
          {categoriaSelecionada.detalhes.map((d) => (
<button
              key={d.id}
              onClick={() => selecionarDetalhe(d)}
              className={`flex items-center justify-between gap-3 border-2 text-left transition-all active:scale-[0.99] rounded-xl px-4 py-4 ${
                d.autoMensagem
                  ? `${modoEscuro ? "border-red-700 bg-red-900/20" : "border-red-200"} hover:${modoEscuro ? "bg-red-900/40" : "hover:bg-red-50"} hover:border-red-400`
                  : `${modoEscuro ? "border-gray-600 bg-gray-700" : "border-gray-200 bg-white"} hover:${modoEscuro ? "bg-gray-600" : "hover:bg-gray-50"} hover:border-[#1351B4]`
              }`}
            >
              <div>
                <div
                  style={{
                    fontSize: "0.93em",
                    fontWeight: "bold",
                    color: d.autoMensagem ? "#C7311A" : modoEscuro ? "#E5E5E5" : "#1C1C1C",
                  }}
                >
                  {d.autoMensagem ? "🚨 " : ""}
                  {d.label}
                </div>
                {d.desc && (
                  <div
                    style={{
                      fontSize: "0.78em",
                      color: d.autoMensagem ? "#C7311A" : modoEscuro ? "#A0A0A0" : "#666",
                      marginTop: "0.2rem",
                    }}
                  >
                    {d.desc}
                  </div>
                )}
              </div>
              <ChevronRight
                size={18}
                className={`shrink-0 ${d.autoMensagem ? "text-red-400" : "text-gray-400"}`}
              />
            </button>
          ))}
        </div>
      )}

      <button
        onClick={pular}
        className={`text-center py-1 transition-colors ${modoEscuro ? "text-gray-400 hover:text-gray-300" : "text-gray-400 hover:text-gray-600"}`}
        style={{ fontSize: "0.82em" }}
      >
        {etapa === "detalhe"
          ? "Pular — vou explicar com minhas palavras ›"
          : "Prefiro escrever diretamente o que preciso ›"}
      </button>
    </div>
  );
}