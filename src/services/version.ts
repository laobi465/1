/**
 * 版本检查服务
 * 通过 GitHub API 拉取最新提交,与本地基线 SHA 比较判断是否有更新
 */
import { GITHUB_COMMIT_API, GITHUB_REPO, UPDATE_BRANCH, VERSION, BUILD_TIME } from "../config/version";
import { storage, KEYS } from "./storage";

export interface CommitInfo {
  sha: string;
  message: string;
  author: string;
  date: string;
  url: string;
}

export interface VersionStatus {
  currentVersion: string;
  buildTime: string;
  baselineSha: string | null;
  latest: CommitInfo | null;
  hasUpdate: boolean;
  lastChecked: number | null;
  error: string | null;
}

class VersionService {
  /** 当前版本号 */
  currentVersion(): string {
    return VERSION;
  }

  /** 构建时间 */
  buildTime(): string {
    return BUILD_TIME;
  }

  /** 已记录的基线 SHA(首次部署时为空,首次检查后写入) */
  baselineSha(): string | null {
    return storage.get<string | null>(KEYS.versionBaseline, null);
  }

  /** 写入基线 SHA */
  setBaselineSha(sha: string): void {
    storage.set(KEYS.versionBaseline, sha);
  }

  /** 拉取 GitHub 最新提交 */
  async fetchLatestCommit(): Promise<CommitInfo> {
    const resp = await fetch(GITHUB_COMMIT_API, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!resp.ok) {
      throw new Error(`GitHub API 返回 ${resp.status}`);
    }
    const data = await resp.json();
    return {
      sha: data.sha as string,
      message: (data.commit?.message || "").split("\n")[0],
      author: data.commit?.author?.name || "unknown",
      date: data.commit?.author?.date || "",
      url: data.html_url as string,
    };
  }

  /** 完整状态快照 */
  async check(): Promise<VersionStatus> {
    const baseline = this.baselineSha();
    try {
      const latest = await this.fetchLatestCommit();
      // 首次运行:将当前最新提交作为基线,不视为"有更新"
      if (!baseline) {
        this.setBaselineSha(latest.sha);
        return {
          currentVersion: VERSION,
          buildTime: BUILD_TIME,
          baselineSha: latest.sha,
          latest,
          hasUpdate: false,
          lastChecked: Date.now(),
          error: null,
        };
      }
      const hasUpdate = latest.sha !== baseline;
      return {
        currentVersion: VERSION,
        buildTime: BUILD_TIME,
        baselineSha: baseline,
        latest,
        hasUpdate,
        lastChecked: Date.now(),
        error: null,
      };
    } catch (e: any) {
      return {
        currentVersion: VERSION,
        buildTime: BUILD_TIME,
        baselineSha: baseline,
        latest: null,
        hasUpdate: false,
        lastChecked: Date.now(),
        error: e?.message || "检查失败",
      };
    }
  }

  /**
   * 应用更新(自动更新并重启)
   * 在纯前端 SPA 部署场景下:
   * 1. 标记基线为最新 SHA(消除"有更新"状态)
   * 2. 触发页面 reload 以加载服务器端已拉取的最新静态资源
   * 若配置了更新 Webhook(VITE_UPDATE_WEBHOOK),会先调用以触发服务端 git pull + rebuild
   */
  async applyUpdate(): Promise<{ triggered: boolean; webhookUsed: boolean; message: string }> {
    const latest = await this.fetchLatestCommit().catch(() => null);
    const webhook = (import.meta as any).env?.VITE_UPDATE_WEBHOOK as string | undefined;

    // 若配置了 webhook,触发服务端更新
    if (webhook) {
      try {
        await fetch(webhook, { method: "POST", mode: "no-cors" }).catch(() => {});
        // 等待服务端 rebuild
        await new Promise((r) => setTimeout(r, 3000));
      } catch {
        /* 忽略,继续 reload */
      }
    }

    // 更新基线
    if (latest) this.setBaselineSha(latest.sha);

    return {
      triggered: true,
      webhookUsed: !!webhook,
      message: webhook
        ? "已触发服务端更新,即将重新加载"
        : "已标记为最新版本,即将重新加载页面以应用更新",
    };
  }

  /** 仓库信息 */
  repoInfo() {
    return { repo: GITHUB_REPO, branch: UPDATE_BRANCH };
  }
}

export const versionService = new VersionService();
