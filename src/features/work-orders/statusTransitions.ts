import type { StatusOrdemServico } from "../../types/domain.types";
// Espelho de StatusOrdemServico.transicoesPermitidas() do backend
export const TRANSICOES: Record<StatusOrdemServico, StatusOrdemServico[]> = {
  ABERTA: ["EM_ANDAMENTO", "AGUARDANDO_PECA", "CANCELADA"],
  EM_ANDAMENTO: ["AGUARDANDO_PECA", "CONCLUIDA", "CANCELADA"],
  AGUARDANDO_PECA: ["EM_ANDAMENTO", "CANCELADA"],
  CONCLUIDA: [],
  CANCELADA: [],
};
export const STATUS_LABEL: Record<StatusOrdemServico, string> = {
  ABERTA: "Aberta", EM_ANDAMENTO: "Em andamento", AGUARDANDO_PECA: "Aguardando peça",
  CONCLUIDA: "Concluída", CANCELADA: "Cancelada",
};
export const podeTransicionar = (de: StatusOrdemServico, para: StatusOrdemServico) => TRANSICOES[de].includes(para);
export const permiteAdicionarPecas = (s: StatusOrdemServico) => !["CONCLUIDA", "CANCELADA"].includes(s);
