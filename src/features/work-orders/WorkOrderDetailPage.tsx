import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import StatusBadge from "../../components/ui/StatusBadge";
import { workOrdersService } from "./workOrdersService";
import { partsService } from "../parts/partsService";
import { TRANSICOES, STATUS_LABEL, permiteAdicionarPecas } from "./statusTransitions";
import type { OrdemServico, Peca, StatusOrdemServico } from "../../types/domain.types";
import { brl, dataBR } from "../../utils";

export default function WorkOrderDetailPage() {
  const osId = Number(useParams().id);
  const [os, setOs] = useState<OrdemServico | null>(null);
  const [pecas, setPecas] = useState<Peca[]>([]);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [pecaId, setPecaId] = useState<number | "">("");
  const [quantidade, setQuantidade] = useState(1);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    try { const [o, p] = await Promise.all([workOrdersService.buscar(osId), partsService.listar()]); setOs(o); setPecas(p); }
    catch (e) { setErroCarga((e as Error).message); }
  }, [osId]);
  useEffect(() => { carregar(); }, [carregar]);

  const executar = async (acao: () => Promise<OrdemServico>, msg: string) => {
    setSalvando(true); setErroAcao(null); setSucesso(null);
    try { setOs(await acao()); setPecas(await partsService.listar()); setSucesso(msg); }
    catch (e) { setErroAcao((e as Error).message); }   // mantém os dados digitados
    finally { setSalvando(false); }
  };

  const onAdicionar = (e: FormEvent) => {
    e.preventDefault();
    if (pecaId === "") return;
    executar(() => workOrdersService.adicionarPeca(osId, pecaId, quantidade), "Peça adicionada à OS.")
      .then(() => { setPecaId(""); setQuantidade(1); });
  };
  const onStatus = (s: StatusOrdemServico) => {
    if (s === "CANCELADA" && !confirm("Cancelar esta OS? As peças baixadas voltarão ao estoque.")) return;
    executar(() => workOrdersService.alterarStatus(osId, s), `Status alterado para ${STATUS_LABEL[s]}.`);
  };

  if (erroCarga) return <div className="alert error">{erroCarga} <Link to="/ordens-servico">Voltar</Link></div>;
  if (!os) return <LoadingSpinner />;
  const pecaSel = pecas.find((p) => p.id === pecaId);
  const bloqueado = !permiteAdicionarPecas(os.status);

  return (
    <>
      <PageHeader title={`Ordem de serviço #${os.id}`} subtitle={`Aberta em ${dataBR(os.dataAbertura)}`}
        actions={<Link className="btn ghost" to="/ordens-servico">← Voltar</Link>} />
      {erroAcao && <div className="alert error">{erroAcao}</div>}
      {sucesso && <div className="alert success">{sucesso}</div>}

      <div className="grid-3">
        <div className="card"><h3>Cliente</h3><p>{os.cliente.nome}</p><p className="muted">{os.cliente.telefone}</p></div>
        <div className="card"><h3>Veículo</h3><p>{os.veiculo.marca} {os.veiculo.modelo} ({os.veiculo.ano})</p>
          <p className="muted"><span className="mono">{os.veiculo.placa}</span> · {os.veiculo.quilometragem.toLocaleString("pt-BR")} km</p></div>
        <div className="card"><h3>Etapa do conserto</h3><StatusBadge status={os.status} /><p className="muted">{os.descricaoProblema}</p>
          <div className="actions">
            {TRANSICOES[os.status].length === 0 && <small className="muted">Status final — sem novas etapas.</small>}
            {TRANSICOES[os.status].map((s) => (
              <button key={s} disabled={salvando} className={`btn small ${s === "CANCELADA" ? "danger" : "primary"}`} onClick={() => onStatus(s)}>
                {s === "CANCELADA" ? "Cancelar OS" : `Avançar: ${STATUS_LABEL[s]}`}
              </button>))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Peças vinculadas</h3>
        {os.itens.length === 0 ? <div className="empty">Nenhuma peça adicionada.</div> : (
          <table className="table">
            <thead><tr><th>SKU</th><th>Peça</th><th className="r">Qtd</th><th className="r">Unitário</th><th className="r">Subtotal</th></tr></thead>
            <tbody>{os.itens.map((i) => (<tr key={i.id}><td className="mono">{i.sku}</td><td>{i.nomePeca}</td><td className="r">{i.quantidade}</td><td className="r">{brl(i.precoUnitario)}</td><td className="r">{brl(i.subtotal)}</td></tr>))}</tbody>
          </table>
        )}
        {bloqueado ? <div className="alert info">Não é possível adicionar peças com a OS em "{STATUS_LABEL[os.status]}".</div> : (
          <form className="inline-form" onSubmit={onAdicionar}>
            <select value={pecaId} onChange={(e) => setPecaId(e.target.value ? Number(e.target.value) : "")} required>
              <option value="">Selecione uma peça do estoque...</option>
              {pecas.map((p) => <option key={p.id} value={p.id} disabled={p.quantidadeEstoque === 0}>{p.sku} — {p.nome} ({p.quantidadeEstoque} em estoque)</option>)}
            </select>
            <input type="number" min={1} max={pecaSel?.quantidadeEstoque} value={quantidade} onChange={(e) => setQuantidade(Number(e.target.value))} />
            <button className="btn primary" disabled={salvando || pecaId === ""}>Adicionar peça</button>
          </form>
        )}
      </div>

      <div className="card totals">
        <div><span>Mão de obra</span><strong>{brl(os.valorMaoDeObra)}</strong></div>
        <div><span>Peças</span><strong>{brl(os.valorPecas)}</strong></div>
        <div className="total"><span>Total da OS</span><strong>{brl(os.valorTotal)}</strong></div>
      </div>
    </>
  );
}
