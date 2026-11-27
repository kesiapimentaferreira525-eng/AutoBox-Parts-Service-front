import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import StatusBadge from "../../components/ui/StatusBadge";
import { workOrdersService } from "./workOrdersService";
import type { OrdemServico } from "../../types/domain.types";
import { brl, dataBR } from "../../utils";

export default function WorkOrdersListPage() {
  const [ordens, setOrdens] = useState<OrdemServico[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => { workOrdersService.listar().then(setOrdens).catch((e: Error) => setErro(e.message)); }, []);
  return (
    <>
      <PageHeader title="Ordens de serviço" subtitle="Acompanhe os consertos da oficina" />
      {erro ? <div className="alert error">{erro}</div> : !ordens ? <LoadingSpinner /> : ordens.length === 0 ? <div className="empty">Nenhuma OS cadastrada.</div> : (
        <table className="table">
          <thead><tr><th>OS</th><th>Cliente</th><th>Veículo</th><th>Abertura</th><th>Status</th><th className="r">Total</th><th /></tr></thead>
          <tbody>{ordens.map((o) => (
            <tr key={o.id}>
              <td className="mono">#{o.id}</td><td>{o.cliente.nome}</td>
              <td>{o.veiculo.modelo} <span className="mono muted">{o.veiculo.placa}</span></td>
              <td className="muted">{dataBR(o.dataAbertura)}</td><td><StatusBadge status={o.status} /></td>
              <td className="r">{brl(o.valorTotal)}</td><td className="r"><Link className="btn small" to={`/ordens-servico/${o.id}`}>Abrir</Link></td>
            </tr>))}
          </tbody>
        </table>
      )}
    </>
  );
}
