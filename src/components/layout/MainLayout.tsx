import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
export default function MainLayout() {
  const { usuario, logout } = useAuth();
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">Auto<span>Box</span></div>
        <nav>
          <NavLink to="/" end>Painel</NavLink>
          <NavLink to="/pecas">Catálogo de peças</NavLink>
          <NavLink to="/clientes">Clientes e veículos</NavLink>
          <NavLink to="/ordens-servico">Ordens de serviço</NavLink>
          <NavLink to="/vendas">Venda no balcão</NavLink>
        </nav>
        <div className="user">
          <strong>{usuario?.nome}</strong><small>{usuario?.perfil}</small>
          <button className="btn ghost" onClick={logout}>Sair</button>
        </div>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}
