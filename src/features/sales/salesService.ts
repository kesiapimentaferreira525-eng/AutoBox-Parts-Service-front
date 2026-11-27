import { api, USE_MOCK } from "../../services/api";
import { mockDb } from "../../mocks/mockDb";
import type { Venda, VendaRequest } from "../../types/domain.types";
export const salesService = {
  async registrar(req: VendaRequest): Promise<Venda> {
    if (USE_MOCK) return mockDb.registrarVenda(req.itens);
    return (await api.post<Venda>("/vendas", req)).data;
  },
};
