import { create } from "zustand";

interface Toast {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
}

interface UIState {
  toasts: Toast[];
  toast: (type: Toast["type"], message: string) => void;
  dismiss: (id: string) => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  adminSidebarOpen: boolean;
  setAdminSidebar: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  toasts: [],
  toast: (type, message) => {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    set({ toasts: [...get().toasts, { id, type, message }] });
    setTimeout(() => get().dismiss(id), 3000);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  sidebarCollapsed: false,
  toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
  adminSidebarOpen: false,
  setAdminSidebar: (open) => set({ adminSidebarOpen: open }),
}));
