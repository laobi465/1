import { create } from "zustand";
import { versionService, type VersionStatus } from "../services/version";
import { UPDATE_POLL_INTERVAL } from "../config/version";

interface VersionState extends VersionStatus {
  checking: boolean;
  updating: boolean;
  /** 立即执行一次检查 */
  checkNow: () => Promise<void>;
  /** 应用更新并重启 */
  applyUpdate: () => Promise<void>;
  /** 启动周期轮询(每 1 分钟) */
  startPolling: () => void;
  stopPolling: () => void;
}

let pollTimer: ReturnType<typeof setInterval> | null = null;

const initial: VersionStatus = {
  currentVersion: versionService.currentVersion(),
  buildTime: versionService.buildTime(),
  baselineSha: versionService.baselineSha(),
  latest: null,
  hasUpdate: false,
  lastChecked: null,
  error: null,
};

export const useVersionStore = create<VersionState>((set, get) => ({
  ...initial,
  checking: false,
  updating: false,

  checkNow: async () => {
    if (get().checking) return;
    set({ checking: true });
    try {
      const status = await versionService.check();
      set({ ...status, checking: false });
    } catch {
      set({ checking: false, error: "检查失败" });
    }
  },

  applyUpdate: async () => {
    if (get().updating) return;
    set({ updating: true });
    try {
      const result = await versionService.applyUpdate();
      // 标记为已更新
      set({ hasUpdate: false, updating: false });
      // 短暂延迟后重新加载页面以应用更新
      setTimeout(() => {
        window.location.reload();
      }, 800);
      // 保留 message 供 UI 展示(通过返回值,这里不存)
      void result;
    } catch {
      set({ updating: false, error: "更新失败" });
    }
  },

  startPolling: () => {
    if (pollTimer) return; // 已启动
    // 首次立即检查一次
    get().checkNow();
    // 之后每 1 分钟检查
    pollTimer = setInterval(() => {
      get().checkNow();
    }, UPDATE_POLL_INTERVAL);
  },

  stopPolling: () => {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  },
}));
