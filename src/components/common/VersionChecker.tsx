import { useState, useRef, useEffect } from "react";
import { ChevronDown, RefreshCw, CheckCircle2, AlertCircle, ExternalLink, Download, Loader2 } from "lucide-react";
import { useVersionStore } from "../../store/versionStore";
import { GITHUB_REPO_URL, GITHUB_REPO, UPDATE_BRANCH } from "../../config/version";
import { cn } from "../../lib/utils";
import { fmtDate, fromNow } from "../../lib/format";

/**
 * 版本检查器
 * 显示当前版本号 + 箭头,点击展开面板:
 *  - 当前版本号与构建时间
 *  - 是否有更新(对比 GitHub 最新提交)
 *  - 有更新时显示「立即更新并自动重启」按钮
 */
export function VersionChecker() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const {
    currentVersion,
    buildTime,
    latest,
    hasUpdate,
    lastChecked,
    checking,
    updating,
    error,
    checkNow,
    applyUpdate,
  } = useVersionStore();

  // 点击外部关闭
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-1 px-2 h-8 rounded text-xs font-mono transition-colors",
          hasUpdate
            ? "bg-gold-50 text-gold-700 border border-gold-300 hover:bg-gold-100"
            : "text-ink-500 hover:bg-ink-100 border border-transparent"
        )}
        title={hasUpdate ? "发现新版本,点击查看" : "当前版本信息"}
      >
        <span className="font-medium">v{currentVersion}</span>
        {hasUpdate && <span className="w-1.5 h-1.5 bg-danger rounded-full" />}
        <ChevronDown
          size={12}
          className={cn("transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-80 bg-white border border-ink-200 rounded-md shadow-lg z-50 overflow-hidden">
          {/* 头部 */}
          <div className="px-4 py-3 bg-ink-50 border-b border-ink-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-ink-700">版本信息</span>
              <button
                onClick={() => checkNow()}
                disabled={checking}
                className="text-[11px] text-brand-600 hover:text-brand-700 disabled:opacity-50 flex items-center gap-1"
              >
                <RefreshCw size={11} className={cn(checking && "animate-spin")} />
                {checking ? "检查中" : "立即检查"}
              </button>
            </div>
          </div>

          {/* 主体 */}
          <div className="px-4 py-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-ink-400">当前版本</span>
              <span className="text-xs font-mono font-medium text-ink-800">v{currentVersion}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-ink-400">构建时间</span>
              <span className="text-xs font-mono text-ink-700">{buildTime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-ink-400">更新源</span>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-brand-600 hover:underline flex items-center gap-0.5"
              >
                {GITHUB_REPO}
                <ExternalLink size={10} />
              </a>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-ink-400">监听分支</span>
              <span className="text-xs font-mono text-ink-700">{UPDATE_BRANCH}</span>
            </div>

            {/* 分隔 */}
            <div className="border-t border-ink-100 my-1" />

            {/* 更新状态 */}
            {error ? (
              <div className="flex items-start gap-2 p-2 bg-danger/5 border border-danger/20 rounded">
                <AlertCircle size={14} className="text-danger shrink-0 mt-0.5" />
                <div className="text-[11px] text-danger-700">
                  <div className="font-medium">检查失败</div>
                  <div className="text-danger-600 mt-0.5">{error}</div>
                </div>
              </div>
            ) : hasUpdate ? (
              <div className="space-y-2">
                <div className="flex items-start gap-2 p-2 bg-gold-50 border border-gold-300 rounded">
                  <AlertCircle size={14} className="text-gold-600 shrink-0 mt-0.5" />
                  <div className="text-[11px] text-gold-800 min-w-0">
                    <div className="font-medium">发现新版本</div>
                    {latest && (
                      <div className="mt-1 space-y-0.5">
                        <div className="truncate text-gold-700">
                          提交: {latest.sha.slice(0, 7)}
                        </div>
                        <div className="truncate text-gold-700">{latest.message}</div>
                        <div className="text-gold-600">
                          {latest.author} · {fmtDate(Date.parse(latest.date))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => applyUpdate()}
                  disabled={updating}
                  className="w-full flex items-center justify-center gap-1.5 h-8 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-xs font-medium rounded transition-colors"
                >
                  {updating ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      正在更新...
                    </>
                  ) : (
                    <>
                      <Download size={13} />
                      立即更新并自动重启
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="flex items-start gap-2 p-2 bg-success/5 border border-success/20 rounded">
                <CheckCircle2 size={14} className="text-success shrink-0 mt-0.5" />
                <div className="text-[11px] text-success-700">
                  <div className="font-medium">已是最新版本</div>
                  {latest && (
                    <div className="text-success-600 mt-0.5">
                      最新提交 {latest.sha.slice(0, 7)} · {fromNow(Date.parse(latest.date))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 最后检查时间 */}
            {lastChecked && (
              <div className="text-[10px] text-ink-400 text-right">
                上次检查: {fromNow(lastChecked)}(每 1 分钟自动检查)
              </div>
            )}
          </div>

          {/* 底部链接 */}
          <div className="px-4 py-2 bg-ink-50 border-t border-ink-200">
            <a
              href={`${GITHUB_REPO_URL}/commits/${UPDATE_BRANCH}`}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] text-ink-500 hover:text-brand-600 flex items-center justify-center gap-1"
            >
              查看完整提交历史
              <ExternalLink size={10} />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
