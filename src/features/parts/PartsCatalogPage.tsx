import { useEffect, useState } from "react";
import PageHeader from "../../components/ui/PageHeader";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import { partsService, isEstoqueBaixo } from "./partsService";
import type { Peca } from "../../types/domain.types";
import { brl } from "../../utils";

export default function PartsCatalogPage() {
  const [busca, setBusca] = useState("");
  const [estoqueBaixo, setEstoqueBaixo] = useState(false);
  const [pecas, setPecas] = useState<Peca[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    const t = setTimeout(async () => {
      setLoading(true); setErro(null);
      try { const r = await partsService.listar(busca, estoqueBaixo); if (ativo) setPecas(r); }
      catch (e) { if (ativo) setErro((e as Error).message); }
      finally { if (ativo) setLoading(false); }
    }, 300);
    return () => { ativo = false; clearTimeout(t); };
  }, [busca, estoqueBaixo]);

  return (
    <>
      <PageHeader title="Catálogo de peças" subtitle="Busque por nome, SKU ou aplicação veicular" />
      <div className="toolbar">
        <input className="search" placeholder="Ex.: filtro, PST-FR-010, Onix..." value={busca} onChange={(e) => setBusca(e.target.value)} />
        <label className="check"><input type="checkbox" checked={estoqueBaixo} onChange={(e) => setEstoqueBaixo(e.target.checked)} /> Somente estoque baixo</label>
      </div>
      {loading ? <LoadingSpinner /> : erro ? <div className="alert error">{erro}</div> : pecas.length === 0 ? (
        <div className="empty">Nenhuma peça encontrada.</div>
      ) : (
        <table className="table">
          <thead><tr><th>SKU</th><th>Peça</th><th>Aplicação</th><th className="r">Preço</th><th className="r">Estoque</th><th className="r">Mínimo</th><th>Situação</th></tr></thead>
          <tbody>{pecas.map((p) => (
            <tr key={p.id} className={isEstoqueBaixo(p) ? "row-low" : ""}>
              <td className="mono">{p.sku}</td><td>{p.nome}</td><td className="muted">{p.aplicacao}</td>
              <td className="r">{brl(p.precoVenda)}</td><td className="r">{p.quantidadeEstoque}</td><td className="r">{p.estoqueMinimo}</td>
              <td>{isEstoqueBaixo(p) ? <span className="badge low">Repor</span> : <span className="badge ok">OK</span>}</td>
            </tr>))}
          </tbody>
        </table>
      )}
    </>
  );
}
