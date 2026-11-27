import { api, USE_MOCK } from "../../services/api";
import { mockDb } from "../../mocks/mockDb";
import type { OrdemServico, StatusOrdemServico } from "../../types/domain.types";
import type { Page } from "../../types/pagination";
export const workOrdersService = {
  async listar(): Promise<OrdemServico[]> {
    if (USE_MOCK) return mockDb.listarOrdens();
    const { data } = await api.get<Page<OrdemServico> | OrdemServico[]>("/ordens-servico");
    return Array.isArray(data) ? data : data.content;
  },
  async buscar(id: number): Promise<OrdemServico> {
    if (USE_MOCK) return mockDb.buscarOrdem(id);
    return (await api.get<OrdemServico>(`/ordens-servico/${id}`)).data;
  },
  async adicionarPeca(osId: number, pecaId: number, quantidade: number): Promise<OrdemServico> {
    if (USE_MOCK) return mockDb.adicionarPeca(osId, pecaId, quantidade);
    return (await api.post<OrdemServico>(`/ordens-servico/${osId}/pecas`, { pecaId, quantidade })).data;
  },
  async alterarStatus(osId: number, status: StatusOrdemServico): Promise<OrdemServico> {
    if (USE_MOCK) return mockDb.alterarStatus(osId, status);
    return (await api.patch<OrdemServico>(`/ordens-servico/${osId}/status`, { status })).data;
  },
};
