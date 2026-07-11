"""采集分析流水线：串联采集 → 清洗 → 排序 → 分析 → 推荐 → 趋势.

CLI 与 Web 共用此模块，保证两端结果一致。
"""

from __future__ import annotations

import json
import os
from dataclasses import dataclass, field, asdict
from typing import Any, Dict, List, Optional

from .core.models import Product, Platform
from .core.processors import clean_and_dedupe, sort_by_price
from .core.analyzer import ProductAnalyzer, Recommendation, PriceHistory
from .scrapers.factory import get_scrapers


@dataclass
class PipelineResult:
    """一次完整流水线的结果."""

    keyword: str
    products: List[Product] = field(default_factory=list)
    recommendations: List[Recommendation] = field(default_factory=list)
    platform_comparison: List = field(default_factory=list)
    summary: Dict[str, Any] = field(default_factory=dict)
    clean_stats: Dict[str, Any] = field(default_factory=dict)
    scrape_meta: List[Dict[str, Any]] = field(default_factory=list)
    trend: List[Dict[str, Any]] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "keyword": self.keyword,
            "summary": self.summary,
            "clean_stats": self.clean_stats,
            "scrape_meta": self.scrape_meta,
            "products": [p.to_dict() for p in self.products],
            "recommendations": [
                {"product": r.product.to_dict(), "score": r.score, "reasons": r.reasons}
                for r in self.recommendations
            ],
            "platform_comparison": [asdict(c) for c in self.platform_comparison],
            "trend": self.trend,
        }

    def to_json(self, indent: int = 2) -> str:
        return json.dumps(self.to_dict(), ensure_ascii=False, indent=indent)


def run_pipeline(
    keyword: str,
    platforms: Optional[List[Platform]] = None,
    per_platform_limit: int = 20,
    demo_mode: bool = True,
    timeout: int = 10,
    top_n: int = 3,
    history_dir: str = "data",
    seed_history: bool = False,
) -> PipelineResult:
    """执行完整采集分析流水线.

    :param keyword:            搜索关键词
    :param platforms:          指定平台，None 表示全部
    :param per_platform_limit: 单平台采集条数上限
    :param demo_mode:          是否使用演示数据（无网络/登录态时）
    :param timeout:            HTTP 超时
    :param top_n:              性价比推荐数量
    :param history_dir:        历史快照存储目录
    :param seed_history:       是否预置演示历史（首次趋势图）
    """
    if not keyword or not keyword.strip():
        raise ValueError("关键词不能为空")

    scrapers = get_scrapers(platforms, demo_mode=demo_mode, timeout=timeout)

    # 1. 采集
    raw_products: List[Product] = []
    scrape_meta: List[Dict[str, Any]] = []
    for scraper in scrapers:
        res = scraper.search(keyword, limit=per_platform_limit)
        raw_products.extend(res.products)
        scrape_meta.append({
            "platform": res.platform.value,
            "count": len(res.products),
            "elapsed_ms": res.elapsed_ms,
            "mode": res.mode,
            "error": res.error,
        })

    # 2. 清洗去重
    cleaned, clean_stats = clean_and_dedupe(raw_products)

    # 3. 价格升序排序
    ordered = sort_by_price(cleaned, ascending=True)

    # 4. 分析与推荐
    analyzer = ProductAnalyzer(ordered)
    recommendations = analyzer.recommend(top_n=top_n)
    comparison = analyzer.compare_platforms()
    summary = analyzer.summary()

    # 5. 趋势历史
    history = PriceHistory(history_dir=history_dir)
    if seed_history:
        history.seed_demo_history(keyword, ordered)
    history.record(keyword, ordered)
    trend = history.get_trend(keyword)

    return PipelineResult(
        keyword=keyword,
        products=ordered,
        recommendations=recommendations,
        platform_comparison=comparison,
        summary=summary,
        clean_stats=clean_stats,
        scrape_meta=scrape_meta,
        trend=trend,
    )


def save_result(result: PipelineResult, output_dir: str = "data") -> str:
    """将结果保存为 JSON 文件，返回路径."""
    os.makedirs(output_dir, exist_ok=True)
    safe = "".join(c for c in result.keyword if c.isalnum() or c in "_-") or "result"
    path = os.path.join(output_dir, f"{safe}_{result.summary.get('total_products', 0)}.json")
    with open(path, "w", encoding="utf-8") as f:
        f.write(result.to_json())
    return path


def export_csv(result: PipelineResult, output_dir: str = "data") -> str:
    """将商品列表导出为 CSV，返回路径."""
    os.makedirs(output_dir, exist_ok=True)
    safe = "".join(c for c in result.keyword if c.isalnum() or c in "_-") or "result"
    path = os.path.join(output_dir, f"{safe}.csv")
    import csv
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow([
            "排名", "平台", "商品名称", "价格", "销量", "店铺", "店铺评分",
            "性价比评分", "推荐", "链接",
        ])
        for p in result.products:
            writer.writerow([
                p.price_rank, p.platform, p.title, p.price, p.sales,
                p.shop_name, p.shop_rating, p.value_score,
                "是" if p.is_recommended else "", p.url,
            ])
    return path
