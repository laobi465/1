/**
 * 版本与更新源配置
 * - VERSION: 当前发布版本号(与 package.json 保持一致)
 * - BUILD_TIME: 构建时间戳(注入或默认值)
 * - GITHUB_REPO: 用于拉取更新的 GitHub 仓库
 * - UPDATE_BRANCH: 监听的分支
 */
export const VERSION = "1.0.0";
export const BUILD_TIME = "2026-07-11";

/** GitHub 仓库信息(用于版本检查与自动更新) */
export const GITHUB_REPO = "laobi465/1";
export const UPDATE_BRANCH = "trae/agent-bgekew";

/** GitHub API:获取分支最新提交 */
export const GITHUB_COMMIT_API = `https://api.github.com/repos/${GITHUB_REPO}/commits/${UPDATE_BRANCH}`;

/** GitHub 仓库页面 */
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO}`;

/** 轮询间隔(毫秒):1 分钟 */
export const UPDATE_POLL_INTERVAL = 60 * 1000;
