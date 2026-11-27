import { api, USE_MOCK } from "../../services/api";
import { mockDb } from "../../mocks/mockDb";
import type { LoginResponse } from "../../types/domain.types";
export const authService = {
  async login(email: string, senha: string): Promise<LoginResponse> {
    if (USE_MOCK) return mockDb.login(email, senha);
    const { data } = await api.post<LoginResponse>("/auth/login", { email, senha });
    return data;
  },
};
