export type PerfilUsuario = "ADMIN" | "ATENDENTE" | "MECANICO";
export type StatusOrdemServico = "ABERTA" | "EM_ANDAMENTO" | "AGUARDANDO_PECA" | "CONCLUIDA" | "CANCELADA";
export interface Usuario { id: number; nome: string; email: string; perfil: PerfilUsuario; }
export interface LoginResponse { token: string; usuario: Usuario; }
export interface Peca { id: number; sku: string; nome: string; aplicacao: string; precoVenda: number; quantidadeEstoque: number; estoqueMinimo: number; }
export interface Veiculo { id: number; placa: string; marca: string; modelo: string; ano: number; quilometragem: number; }
export interface Cliente { id: number; nome: string; telefone: string; email?: string | null; }
export interface VeiculoCadastro extends Veiculo { cliente: Pick<Cliente, "id" | "nome" | "telefone">; }
export interface ClienteComVeiculos extends Cliente { veiculos: Veiculo[]; }
export interface ItemOrdemServico { id: number; pecaId: number; sku: string; nomePeca: string; quantidade: number; precoUnitario: number; subtotal: number; }
export interface OrdemServico {
  id: number; cliente: Cliente; veiculo: Veiculo; descricaoProblema: string; status: StatusOrdemServico;
  valorMaoDeObra: number; itens: ItemOrdemServico[]; valorPecas: number; valorTotal: number; dataAbertura: string;
}
export interface ItemVendaRequest { pecaId: number; quantidade: number; }
export interface VendaRequest { clienteId?: number | null; itens: ItemVendaRequest[]; }
export interface ItemVenda { pecaId: number; nomePeca: string; quantidade: number; precoUnitario: number; subtotal: number; }
export interface Venda { id: number; dataVenda: string; itens: ItemVenda[]; valorTotal: number; }
