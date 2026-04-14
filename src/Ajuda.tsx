import { useState } from "react";
import { Phone, ChevronRight } from "lucide-react";
import { useApp } from "./AppContext";

const UFS = [
  { value: "AC", label: "Acre" },
  { value: "AL", label: "Alagoas" },
  { value: "AP", label: "Amapá" },
  { value: "AM", label: "Amazonas" },
  { value: "BA", label: "Bahia" },
  { value: "CE", label: "Ceará" },
  { value: "DF", label: "Distrito Federal" },
  { value: "ES", label: "Espírito Santo" },
  { value: "GO", label: "Goiás" },
  { value: "MA", label: "Maranhão" },
  { value: "MT", label: "Mato Grosso" },
  { value: "MS", label: "Mato Grosso do Sul" },
  { value: "MG", label: "Minas Gerais" },
  { value: "PA", label: "Pará" },
  { value: "PB", label: "Paraíba" },
  { value: "PR", label: "Paraná" },
  { value: "PE", label: "Pernambuco" },
  { value: "PI", label: "Piauí" },
  { value: "RJ", label: "Rio de Janeiro" },
  { value: "RN", label: "Rio Grande do Norte" },
  { value: "RS", label: "Rio Grande do Sul" },
  { value: "RO", label: "Rondônia" },
  { value: "RR", label: "Roraima" },
  { value: "SC", label: "Santa Catarina" },
  { value: "SP", label: "São Paulo" },
  { value: "SE", label: "Sergipe" },
  { value: "TO", label: "Tocantins" },
];

interface Contato {
  nome: string;
  telefone?: string;
  descricao: string;
  urgencia?: boolean;
}

const CONTATOS: Contato[] = [
  {
    nome: "Central de Atendimento ao Cidadão - 111",
    telefone: "111",
    descricao: "Governo Federal - Informações, reclamações e orientações",
  },
  {
    nome: "SAMU - Serviço de Atendimento Móvel de Urgência",
    telefone: "192",
    descricao: "Emergências médicas",
    urgencia: true,
  },
  {
    nome: "Polícia Militar",
    telefone: "190",
    descricao: "Emergências policing",
    urgencia: true,
  },
  {
    nome: "Defesa Civil",
    telefone: "199",
    descricao: "Emergências em desastres e enchentes",
  },
  {
    nome: "Disque 100 - Direitos Humanos",
    telefone: "100",
    descricao: "Denúncias de violação de direitos humanos",
  },
  {
    nome: "Disque 180 - Central de Atendimento à Mulher",
    telefone: "180",
    descricao: "Violência contra a mulher - orientação e denúncia",
    urgencia: true,
  },
  {
    nome: "Childhood - Denúncia de abuso infantil",
    telefone: "100",
    descricao: "Disque 100 também atende crianças e adolescentes",
  },
  {
    nome: "CAPS - Centro de Atenção Psicossocial",
    telefone: "135",
    descricao: "Saúde mental - orientação e apoio",
  },
  {
    nome: "Central de Orientações Trabalhistas",
    telefone: "158",
    descricao: "Dúvidas sobre direitos trabalhistas",
  },
  {
    nome: "INSS - Central 135",
    telefone: "135",
    descricao: "Aposentadoria, benefícios e pensionistas",
  },
  {
    nome: "Caixa Econômica Federal",
    telefone: "0800 726 0101",
    descricao: "FGTS, PIS, benefícios sociais",
  },
  {
    nome: "Receita Federal",
    telefone: "146",
    descricao: "CPF, Imposto de Renda, documentos",
  },
  {
    nome: "DETRAN",
    telefone: "154",
    descricao: "CNH, veículos, trânsito",
  },
  {
    nome: "Procon",
    telefone: "151",
    descricao: "Defesa do consumidor",
  },
  {
    nome: "Ministério Público",
    telefone: "127",
    descricao: "Denúncias e ação civil pública",
  },
  {
    nome: "Delegacia de Proteção à Pessoa",
    telefone: "153",
    descricao: "Proteção de idosos e deficientes",
  },
  {
    nome: "Alô Trabalho",
    telefone: "158",
    descricao: "Vagas de emprego e cursos profissionalizantes",
  },
  {
    nome: "Ligue Saúde",
    telefone: "136",
    descricao: "Orientações de saúde 24h",
  },
];

export function Ajuda() {
  const { modoEscuro } = useApp();

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className={`border-l-4 border-[#1351B4] pl-4 ${modoEscuro ? "text-gray-100" : ""}`}>
        <h1 style={{ fontSize: "1.3em", fontWeight: "bold", color: modoEscuro ? "#E5E5E5" : "#1C1C1C" }}>
          📞 Ajuda e Contatos Úteis
        </h1>
        <p style={{ fontSize: "0.85em", color: modoEscuro ? "#A0A0A0" : "#666", marginTop: "0.3rem" }}>
          Telefones gratuitos do governo e serviços de emergência
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        {CONTATOS.map((contato, index) => (
          <div
            key={index}
            className={`flex items-start gap-4 p-4 rounded-xl border-2 transition-all ${
              contato.urgencia
                ? `${modoEscuro ? "border-red-700 bg-red-900/20" : "border-red-200 bg-red-50"} hover:bg-red-100 hover:border-red-400 cursor-not-allowed opacity-80`
                : `${modoEscuro ? "border-gray-600 bg-gray-700" : "border-gray-200 bg-white"} hover:bg-gray-50 hover:border-[#1351B4] cursor-not-allowed opacity-80`
            }`}
          >
            <div
              className={`rounded-full p-2 shrink-0 ${
                contato.urgencia ? (modoEscuro ? "bg-red-900/50" : "bg-red-100") : (modoEscuro ? "bg-blue-900/50" : "bg-[#1351B4]/10")
              }`}
            >
              {contato.urgencia ? (
                <Phone size={18} className="text-red-500" />
              ) : (
                <Phone size={18} className="text-blue-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div
                style={{
                  fontSize: "0.95em",
                  fontWeight: "bold",
                  color: contato.urgencia ? "#C7311A" : modoEscuro ? "#E5E5E5" : "#1C1C1C",
                }}
              >
                {contato.urgencia && "🚨 "}
                {contato.nome}
              </div>
              <div
                style={{
                  fontSize: "0.78em",
                  color: contato.urgencia ? "#C7311A" : modoEscuro ? "#A0A0A0" : "#666",
                  marginTop: "0.15rem",
                }}
              >
                {contato.telefone && <span className="font-medium">{contato.telefone} • </span>}
                {contato.descricao}
              </div>
            </div>
            <ChevronRight size={18} className="text-gray-400 shrink-0 mt-1" />
          </div>
        ))}
      </div>

      <div className={`rounded-xl p-4 border ${modoEscuro ? "bg-gray-700 border-gray-600" : "bg-[#EEF3FC] border-[#1351B4]/20"}`}>
        <div style={{ fontSize: "0.9em", fontWeight: "bold", color: modoEscuro ? "#60A5FA" : "#1351B4", marginBottom: "0.3rem" }}>
          💡 Dica
        </div>
        <p style={{ fontSize: "0.82em", color: modoEscuro ? "#A0A0A0" : "#555", lineHeight: 1.5 }}>
          Todos os telefones acima são gratuitos e funcionam em todo o Brasil. 
          Em caso de emergência, ligar 190 ou 192.
        </p>
      </div>
    </div>
  );
}