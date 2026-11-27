import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import { partsService, isEstoqueBaixo } from "../parts/partsService";
import { workOrdersService } from "../work-orders/workOrdersService";
import type { OrdemServico, Peca } from "../../types/domain.types";
import { useAuth } from "../auth/AuthContext";

export default function DashboardPage() {
  const { usuario } = useAuth();
  const [dados, setDados] = useState<{ pecas: Peca[]; ordens: OrdemServico[] } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    Promise.all([partsService.listar(), workOrdersService.listar()]).then(([pecas, ordens]) => setDados({ pecas, ordens })).catch((e: Error) => setErro(e.message));
  }, []);
  if (erro) return <div className="alert error">{erro}</div>;
  if (!dados) return <LoadingSpinner />;
  const abertas = dados.ordens.filter((o) => !["CONCLUIDA", "CANCELADA"].includes(o.status)).length;
  const baixas = dados.pecas.filter(isEstoqueBaixo);
  return (
    <>
      <PageHeader title={`Olá, ${usuario?.nome}`} subtitle="Resumo da oficina e do estoque" />
      <div className="grid-3">
        <Link to="/ordens-servico" className="card stat"><span>OS em andamento</span><strong>{abertas}</strong></Link>
        <Link to="/pecas" className="card stat"><span>Peças cadastradas</span><strong>{dados.pecas.length}</strong></Link>
        <Link to="/pecas" className="card stat warn"><span>Estoque baixo</span><strong>{baixas.length}</strong></Link>
      </div>
      {baixas.length > 0 && <div className="card"><h3>Repor com urgência</h3><ul>{baixas.map((p) => <li key={p.id}><span className="mono">{p.sku}</span> {p.nome} — {p.quantidadeEstoque}/{p.estoqueMinimo}</li>)}</ul></div>}
    </>
  );
}
