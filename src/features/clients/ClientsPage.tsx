import { useEffect, useState } from "react";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import PageHeader from "../../components/ui/PageHeader";
import type { ClienteComVeiculos } from "../../types/domain.types";
import { clientsService } from "./clientsService";

export default function ClientsPage() {
  const [clientes, setClientes] = useState<ClienteComVeiculos[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    clientsService.listar()
      .then((dados) => { if (ativo) setClientes(dados); })
      .catch((e: Error) => { if (ativo) setErro(e.message); });
    return () => { ativo = false; };
  }, []);

  return (
    <>
      <PageHeader title="Clientes e veículos" subtitle="Clientes cadastrados e seus veículos" />
      {erro ? <div className="alert error">{erro}</div> : !clientes ? <LoadingSpinner /> : clientes.length === 0 ? (
        <div className="empty">Nenhum cliente cadastrado.</div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr><th>Cliente</th><th>Telefone</th><th>Veículos</th></tr>
            </thead>
            <tbody>
              {clientes.map((cliente) => (
                <tr key={cliente.id}>
                  <td>
                    <div className="cell-stack">
                      <strong>{cliente.nome}</strong>
                      {cliente.email && <small className="muted">{cliente.email}</small>}
                    </div>
                  </td>
                  <td>{cliente.telefone}</td>
                  <td>
                    {cliente.veiculos.length === 0 ? <span className="muted">Nenhum veículo cadastrado</span> : (
                      <div className="vehicle-list">
                        {cliente.veiculos.map((veiculo) => (
                          <div className="vehicle-entry" key={veiculo.id}>
                            <strong>{veiculo.marca} {veiculo.modelo} ({veiculo.ano})</strong>
                            <small className="muted">
                              <span className="mono">{veiculo.placa}</span>
                              {" · "}{veiculo.quilometragem.toLocaleString("pt-BR")} km
                            </small>
                          </div>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
