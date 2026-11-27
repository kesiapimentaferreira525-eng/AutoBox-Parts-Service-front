import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { USE_MOCK } from "../../services/api";

export default function LoginPage() {
  const { login, autenticado } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(USE_MOCK ? "admin@autobox.com" : "");
  const [senha, setSenha] = useState(USE_MOCK ? "123456" : "");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  if (autenticado) return <Navigate to="/" replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault(); setErro(null); setEnviando(true);
    try { await login(email, senha); navigate("/"); }
    catch (err) { setErro((err as Error).message); }
    finally { setEnviando(false); }
  };
  return (
    <div className="login-wrap">
      <form className="card login-card" onSubmit={onSubmit}>
        <div className="brand big">Auto<span>Box</span></div>
        <p className="muted">Parts & Service — acesse sua conta</p>
        <label>E-mail<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Senha<input type="password" required value={senha} onChange={(e) => setSenha(e.target.value)} /></label>
        {erro && <div className="alert error">{erro}</div>}
        <button className="btn primary" disabled={enviando}>{enviando ? "Entrando..." : "Entrar"}</button>
        {USE_MOCK && <small className="muted">Modo demonstração: admin@autobox.com / 123456</small>}
      </form>
    </div>
  );
}
