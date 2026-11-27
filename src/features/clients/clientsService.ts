import { api, USE_MOCK } from "../../services/api";
import { mockDb } from "../../mocks/mockDb";
import type { Cliente, ClienteComVeiculos, VeiculoCadastro } from "../../types/domain.types";

export const clientsService = {
  async listar(): Promise<ClienteComVeiculos[]> {
    if (USE_MOCK) return mockDb.listarClientes();
    const [{ data: clientes }, { data: veiculos }] = await Promise.all([
      api.get<Cliente[]>("/clientes"),
      api.get<VeiculoCadastro[]>("/veiculos"),
    ]);
    return clientes.map((cliente) => ({
      ...cliente,
      veiculos: veiculos
        .filter((veiculo) => veiculo.cliente.id === cliente.id)
        .map(({ cliente: _cliente, ...veiculo }) => veiculo),
    }));
  },
};
