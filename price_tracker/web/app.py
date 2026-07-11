"""Flask Web 演示后端.

提供三个核心接口：
  GET  /            → 演示页面
  GET  /api/demo    → 初始化示例（原始数据示例 + 分析结果示例）
  POST /api/search  → 输入关键词现场运行采集脚本，返回完整分析结果
  GET  /api/health  → 健康检查
"""

from __future__ import annotations

import os
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

from ..pipeline import run_pipeline


_DEMO_KEYWORD = "蓝牙耳机"


def create_app(history_dir: str = "data") -> Flask:
    """创建并配置 Flask 应用."""
    template_dir = Path(__file__).parent / "templates"
    static_dir = Path(__file__).parent / "static"

    app = Flask(__name__, template_folder=str(template_dir), static_folder=str(static_dir))
    CORS(app)
    app.config["JSON_AS_ASCII"] = False
    app.config["HISTORY_DIR"] = history_dir

    @app.route("/")
    def index():
        return send_from_directory(str(template_dir), "index.html")

    @app.route("/api/health")
    def health():
        return jsonify({"status": "ok", "service": "price-tracker-web"})

    @app.route("/api/demo")
    def demo():
        """初始化示例：现场运行一次演示关键词，返回数据示例与结果示例。"""
        try:
            result = run_pipeline(
                keyword=_DEMO_KEYWORD,
                per_platform_limit=8,
                demo_mode=True,
                seed_history=True,
                history_dir=app.config["HISTORY_DIR"],
            )
            payload = result.to_dict()
            payload["is_demo"] = True
            payload["note"] = (
                f"这是初始化示例数据（关键词「{_DEMO_KEYWORD}」）。"
                f"在上方输入框输入任意关键词即可现场运行采集脚本。"
            )
            return jsonify(payload)
        except Exception as exc:  # noqa: BLE001
            return jsonify({"error": str(exc)}), 500

    @app.route("/api/search", methods=["POST"])
    def search():
        """输入关键词现场运行采集脚本。"""
        data = request.get_json(silent=True) or {}
        keyword = (data.get("keyword") or "").strip()
        if not keyword:
            return jsonify({"error": "关键词不能为空"}), 400
        if len(keyword) > 40:
            return jsonify({"error": "关键词过长（≤40 字符）"}), 400

        platforms_raw = data.get("platforms") or []
        limit = int(data.get("limit", 20))
        limit = max(1, min(limit, 50))
        top_n = int(data.get("top_n", 3))
        top_n = max(1, min(top_n, 10))
        real_mode = bool(data.get("real", False))

        from ..core.models import Platform
        plat_map = {"jd": Platform.JD, "taobao": Platform.TAOBAO, "pdd": Platform.PINDUODUO}
        platforms = None
        if platforms_raw:
            platforms = [plat_map[p] for p in platforms_raw if p in plat_map]
            if not platforms:
                platforms = None

        try:
            result = run_pipeline(
                keyword=keyword,
                platforms=platforms,
                per_platform_limit=limit,
                demo_mode=not real_mode,
                top_n=top_n,
                history_dir=app.config["HISTORY_DIR"],
            )
            payload = result.to_dict()
            payload["is_demo"] = not real_mode
            return jsonify(payload)
        except Exception as exc:  # noqa: BLE001
            return jsonify({"error": str(exc)}), 500

    return app
