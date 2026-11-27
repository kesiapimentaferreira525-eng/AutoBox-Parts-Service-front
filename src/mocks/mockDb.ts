import type { ClienteComVeiculos, OrdemServico, Peca, Venda, StatusOrdemServico } from "../types/domain.types";
import { podeTransicionar } from "../features/work-orders/statusTransitions";

const delay = <T,>(v: T, ms = 350) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), ms));
const fail = (m: string) => new Promise<never>((_, rej) => setTimeout(() => rej(new Error(m)), 300));

const pecas: Peca[] = [
  { id: 1, sku: "FLT-OL-001", nome: "Filtro de óleo", aplicacao: "Gol, Fox, Polo 1.0/1.6", precoVenda: 32.9, quantidadeEstoque: 25, estoqueMinimo: 10 },
  { id: 2, sku: "PST-FR-010", nome: "Pastilha de freio dianteira", aplicacao: "Onix, Prisma", precoVenda: 149.9, quantidadeEstoque: 4, estoqueMinimo: 6 },
  { id: 3, sku: "VEL-IR-022", nome: "Vela de ignição iridium", aplicacao: "HB20, Creta", precoVenda: 59.5, quantidadeEstoque: 40, estoqueMinimo: 16 },
  { id: 4, sku: "COR-DT-005", nome: "Correia dentada", aplicacao: "Palio, Uno Fire", precoVenda: 89.0, quantidadeEstoque: 2, estoqueMinimo: 5 },
  { id: 5, sku: "AMT-DI-031", nome: "Amortecedor dianteiro", aplicacao: "Corolla 2015-2019", precoVenda: 389.0, quantidadeEstoque: 8, estoqueMinimo: 4 },
  { id: 6, sku: "OLE-5W30-1L", nome: "Óleo sintético 5W30 1L", aplicacao: "Universal", precoVenda: 45.0, quantidadeEstoque: 60, estoqueMinimo: 20 },
];

const ordens: OrdemServico[] = [
  { id: 101, cliente: { id: 1, nome: "Carlos Souza", telefone: "(11) 98888-1111" }, veiculo: { id: 1, placa: "ABC1D23", marca: "Chevrolet", modelo: "Onix", ano: 2020, quilometragem: 54000 },
    descricaoProblema: "Barulho ao frear", status: "EM_ANDAMENTO", valorMaoDeObra: 180, itens: [], valorPecas: 0, valorTotal: 180, dataAbertura: "2026-11-20T09:30:00" },
  { id: 102, cliente: { id: 2, nome: "Ana Lima", telefone: "(11) 97777-2222" }, veiculo: { id: 2, placa: "XYZ9K87", marca: "Fiat", modelo: "Palio", ano: 2014, quilometragem: 120000 },
    descricaoProblema: "Troca de correia dentada", status: "ABERTA", valorMaoDeObra: 250, itens: [], valorPecas: 0, valorTotal: 250, dataAbertura: "2026-11-24T14:00:00" },
  { id: 103, cliente: { id: 3, nome: "Marcos Reis", telefone: "(11) 96666-3333" }, veiculo: { id: 3, placa: "JKL4M56", marca: "Toyota", modelo: "Corolla", ano: 2018, quilometragem: 78000 },
    descricaoProblema: "Revisão 80 mil km", status: "CONCLUIDA", valorMaoDeObra: 300, itens: [], valorPecas: 0, valorTotal: 300, dataAbertura: "2026-11-10T08:00:00" },
];
let vendaSeq = 1;
const FINAIS: StatusOrdemServico[] = ["CONCLUIDA", "CANCELADA"];

function recalcular(os: OrdemServico) {
  os.valorPecas = os.itens.reduce((s, i) => s + i.subtotal, 0);
  os.valorTotal = os.valorPecas + os.valorMaoDeObra;
}

export const mockDb = {
  login(email: string, senha: string) {
    if (email === "admin@autobox.com" && senha === "123456")
      return delay({ token: "mock-jwt-token", usuario: { id: 1, nome: "Administrador", email, perfil: "ADMIN" as const } });
    return fail("E-mail ou senha inválidos.");
  },
  listarPecas(busca = "", estoqueBaixo = false) {
    const t = busca.trim().toLowerCase();
    return delay(pecas.filter((p) =>
      (!t || [p.nome, p.sku, p.aplicacao].some((f) => f.toLowerCase().includes(t))) &&
      (!estoqueBaixo || p.quantidadeEstoque <= p.estoqueMinimo)));
  },
  listarOrdens() { return delay(ordens); },
  listarClientes(): Promise<ClienteComVeiculos[]> {
    const clientes = new Map<number, ClienteComVeiculos>();
    ordens.forEach((ordem) => {
      const cliente = clientes.get(ordem.cliente.id) ?? { ...ordem.cliente, veiculos: [] };
      cliente.veiculos.push(ordem.veiculo);
      clientes.set(cliente.id, cliente);
    });
    return delay(Array.from(clientes.values()));
  },
  buscarOrdem(id: number) {
    const os = ordens.find((o) => o.id === id);
    return os ? delay(os) : fail("Ordem de Serviço não encontrada.");
  },
  adicionarPeca(osId: number, pecaId: number, quantidade: number) {
    const os = ordens.find((o) => o.id === osId); const p = pecas.find((x) => x.id === pecaId);
    if (!os || !p) return fail("Recurso não encontrado.");
    if (FINAIS.includes(os.status)) return fail(`Não é possível adicionar peças com status ${os.status}.`);
    if (quantidade <= 0) return fail("A quantidade deve ser maior que zero.");
    if (p.quantidadeEstoque < quantidade) return fail(`Estoque insuficiente para a peça SKU ${p.sku}. Disponível: ${p.quantidadeEstoque}, solicitado: ${quantidade}`);
    p.quantidadeEstoque -= quantidade;
    os.itens.push({ id: Date.now(), pecaId: p.id, sku: p.sku, nomePeca: p.nome, quantidade, precoUnitario: p.precoVenda, subtotal: p.precoVenda * quantidade });
    recalcular(os); return delay(os);
  },
  alterarStatus(osId: number, novo: StatusOrdemServico) {
    const os = ordens.find((o) => o.id === osId);
    if (!os) return fail("Ordem de Serviço não encontrada.");
    if (os.status === novo) return fail(`A Ordem de Serviço já está com o status ${novo}`);
    if (!podeTransicionar(os.status, novo)) return fail(`Transição inválida de status: ${os.status} -> ${novo}`);
    if (novo === "CANCELADA") os.itens.forEach((i) => { const p = pecas.find((x) => x.id === i.pecaId); if (p) p.quantidadeEstoque += i.quantidade; });
    os.status = novo; return delay(os);
  },
  registrarVenda(itens: { pecaId: number; quantidade: number }[]) {
    if (!itens.length || itens.some((i) => i.quantidade <= 0)) return fail("A venda exige ao menos um item com quantidade maior que zero.");
    for (const i of itens) { const p = pecas.find((x) => x.id === i.pecaId);
      if (!p || p.quantidadeEstoque < i.quantidade) return fail(`Estoque insuficiente para ${p?.sku ?? i.pecaId}.`); }
    const venda: Venda = { id: vendaSeq++, dataVenda: new Date().toISOString(), valorTotal: 0, itens: itens.map((i) => {
      const p = pecas.find((x) => x.id === i.pecaId)!; p.quantidadeEstoque -= i.quantidade;
      return { pecaId: p.id, nomePeca: p.nome, quantidade: i.quantidade, precoUnitario: p.precoVenda, subtotal: p.precoVenda * i.quantidade }; }) };
    venda.valorTotal = venda.itens.reduce((s, i) => s + i.subtotal, 0);
    return delay(venda);
  },
};
