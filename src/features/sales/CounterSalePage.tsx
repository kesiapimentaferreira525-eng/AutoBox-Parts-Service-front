import { useCallback, useEffect, useMemo, useState } from "react";
import PageHeader from "../../components/ui/PageHeader";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import { partsService } from "../parts/partsService";
import { salesService } from "./salesService";
import type { Peca, Venda } from "../../types/domain.types";
import { brl, dataBR } from "../../utils";

interface ItemCarrinho { peca: Peca; quantidade: number; }

export default function CounterSalePage() {
  const [pecas, setPecas] = useState<Peca[] | null>(null);
  const [busca, setBusca] = useState("");
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [resumo, setResumo] = useState<Venda | null>(null);

  const carregar = useCallback(() => partsService.listar().then(setPecas).catch((e: Error) => setErro(e.message)), []);
  useEffect(() => { carregar(); }, [carregar]);

  const qtdNoCarrinho = (id: number) => carrinho.find((i) => i.peca.id === id)?.quantidade ?? 0;
  const adicionar = (p: Peca) => setCarrinho((c) => {
    const ex = c.find((i) => i.peca.id === p.id);
    if (ex) return ex.quantidade >= p.quantidadeEstoque ? c : c.map((i) => i.peca.id === p.id ? { ...i, quantidade: i.quantidade + 1 } : i);
    return p.quantidadeEstoque > 0 ? [...c, { peca: p, quantidade: 1 }] : c;
  });
  const alterarQtd = (id: number, q: number) => setCarrinho((c) => c.map((i) => i.peca.id === id
    ? { ...i, quantidade: Math.max(1, Math.min(q || 1, i.peca.quantidadeEstoque)) } : i));
  const remover = (id: number) => setCarrinho((c) => c.filter((i) => i.peca.id !== id));
  const total = useMemo(() => carrinho.reduce((s, i) => s + i.peca.precoVenda * i.quantidade, 0), [carrinho]);

  const finalizar = async () => {
    setEnviando(true); setErro(null);
    try {
      const venda = await salesService.registrar({ clienteId: null, itens: carrinho.map((i) => ({ pecaId: i.peca.id, quantidade: i.quantidade })) });
      setResumo(venda); setCarrinho([]); await carregar();
    } catch (e) { setErro((e as Error).message); }
    finally { setEnviando(false); }
  };

  const filtradas = (pecas ?? []).filter((p) => !busca || `${p.nome} ${p.sku} ${p.aplicacao}`.toLowerCase().includes(busca.toLowerCase()));

  return (
    <>
      <PageHeader title="Venda no balcão" subtitle="Monte o carrinho e finalize a venda" />
      {erro && <div className="alert error">{erro}</div>}
      {resumo && (
        <div className="card summary">
          <h3>Venda #{resumo.id} registrada</h3><p className="muted">{dataBR(resumo.dataVenda)}</p>
          <ul>{resumo.itens.map((i) => <li key={i.pecaId}>{i.quantidade}× {i.nomePeca} — {brl(i.subtotal)}</li>)}</ul>
          <strong>Total: {brl(resumo.valorTotal)}</strong>
          <button className="btn ghost small" onClick={() => setResumo(null)}>Fechar</button>
        </div>
      )}
      <div className="sale-grid">
        <div className="card">
          <input className="search" placeholder="Buscar peça..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          {!pecas ? <LoadingSpinner /> : filtradas.length === 0 ? <div className="empty">Nenhuma peça encontrada.</div> : (
            <ul className="part-list">{filtradas.map((p) => {
              const restante = p.quantidadeEstoque - qtdNoCarrinho(p.id);
              return (
                <li key={p.id}>
                  <div><strong>{p.nome}</strong><small className="mono muted">{p.sku}</small></div>
                  <div className="r"><div>{brl(p.precoVenda)}</div><small className="muted">{p.quantidadeEstoque} em estoque</small></div>
                  <button className="btn small primary" disabled={restante <= 0} onClick={() => adicionar(p)}>{restante <= 0 ? "Esgotado" : "+ Adicionar"}</button>
                </li>);
            })}</ul>
          )}
        </div>
        <div className="card cart">
          <h3>Carrinho</h3>
          {carrinho.length === 0 ? <div className="empty">Carrinho vazio.</div> : carrinho.map((i) => (
            <div key={i.peca.id} className="cart-item">
              <div><strong>{i.peca.nome}</strong><small className="muted">{brl(i.peca.precoVenda)} un. · máx {i.peca.quantidadeEstoque}</small></div>
              <input type="number" min={1} max={i.peca.quantidadeEstoque} value={i.quantidade} onChange={(e) => alterarQtd(i.peca.id, Number(e.target.value))} />
              <span className="r">{brl(i.peca.precoVenda * i.quantidade)}</span>
              <button className="btn small ghost" onClick={() => remover(i.peca.id)} aria-label="Remover">✕</button>
            </div>))}
          <div className="cart-total"><span>Total estimado</span><strong>{brl(total)}</strong></div>
          <button className="btn primary block" disabled={carrinho.length === 0 || enviando} onClick={finalizar}>{enviando ? "Finalizando..." : "Finalizar venda"}</button>
        </div>
      </div>
    </>
  );
}
