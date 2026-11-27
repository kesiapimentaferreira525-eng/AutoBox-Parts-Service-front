import { createContext, useContext, useState, type ReactNode } from "react";
import { authStorage } from "../../services/api";
import { authService } from "./authService";
import type { Usuario } from "../../types/domain.types";

const USER_KEY = "autobox_user";
interface AuthCtx { usuario: Usuario | null; autenticado: boolean; login: (e: string, s: string) => Promise<void>; logout: () => void; }
const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw && authStorage.getToken() ? (JSON.parse(raw) as Usuario) : null;
  });
  const login = async (email: string, senha: string) => {
    const res = await authService.login(email, senha);
    authStorage.setToken(res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.usuario));
    setUsuario(res.usuario);
  };
  const logout = () => { authStorage.clearToken(); localStorage.removeItem(USER_KEY); setUsuario(null); };
  return <Ctx.Provider value={{ usuario, autenticado: !!usuario, login, logout }}>{children}</Ctx.Provider>;
}
export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return c;
}
