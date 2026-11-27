import { api, USE_MOCK } from "../../services/api";
import { mockDb } from "../../mocks/mockDb";
import type { Peca } from "../../types/domain.types";
import type { Page } from "../../types/pagination";
export const partsService = {
  async listar(busca = "", estoqueBaixo = false): Promise<Peca[]> {
    if (USE_MOCK) return mockDb.listarPecas(busca, estoqueBaixo);
    const { data } = await api.get<Page<Peca> | Peca[]>("/pecas");
    const pecas = Array.isArray(data) ? data : data.content;
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    return pecas.filter((peca) =>
      (!termo || [peca.nome, peca.sku, peca.aplicacao].some((campo) => campo.toLocaleLowerCase("pt-BR").includes(termo))) &&
      (!estoqueBaixo || peca.quantidadeEstoque <= peca.estoqueMinimo));
  },
};
export const isEstoqueBaixo = (p: Peca) => p.quantidadeEstoque <= p.estoqueMinimo;
