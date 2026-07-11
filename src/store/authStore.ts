import { create } from "zustand";
import type { User, Admin, Merchant } from "../types";
import { authService } from "../services/auth";
import { adminService } from "../services/admin";
import { merchantService } from "../services/merchant";

interface AuthState {
  user: User | null;
  admin: Admin | null;
  merchant: Merchant | null;
  loading: boolean;
  init: () => void;
  loginAsUser: (account: string, password: string) => Promise<void>;
  registerAsUser: (account: string, password: string, nickname?: string) => Promise<void>;
  loginAsAdmin: (account: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => void;
  refreshMerchant: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  admin: null,
  merchant: null,
  loading: false,

  init: () => {
    const u = authService.current();
    if (u) {
      const m = u.role === "merchant" ? merchantService.byUserId(u.id) : null;
      set({ user: u, merchant: m });
      return;
    }
    const a = adminService.current();
    if (a) set({ admin: a });
  },

  loginAsUser: async (account, password) => {
    set({ loading: true });
    try {
      const { user } = await authService.login(account, password);
      const m = user.role === "merchant" ? merchantService.byUserId(user.id) : null;
      set({ user, merchant: m, loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  registerAsUser: async (account, password, nickname) => {
    set({ loading: true });
    try {
      const { user } = await authService.register({ account, password, nickname });
      set({ user, loading: false });
    } catch (e) {
      set({ loading: false });
      throw e;
    }
  },

  loginAsAdmin: async (account, password) => {
    const admin = adminService.login(account, password);
    if (!admin) throw new Error("管理员账号或密码错误");
    set({ admin });
  },

  logout: () => {
    authService.logout();
    set({ user: null, admin: null, merchant: null });
  },

  refreshUser: () => {
    const u = authService.current();
    if (u) set({ user: { ...u } });
  },

  refreshMerchant: () => {
    const { user } = get();
    if (user && user.role === "merchant") {
      const m = merchantService.byUserId(user.id);
      if (m) set({ merchant: { ...m } });
    }
  },
}));
