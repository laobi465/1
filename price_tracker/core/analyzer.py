"""商品分析：横向对比、性价比评分与推荐、价格趋势."""

from __future__ import annotations

import math
import os
import json
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from typing import Dict, List, Optional

from .models import Product, Platform, PriceHistoryPoint


@dataclass
class Recommendation:
    """性价比推荐结果."""

    product: Product
    score: float
    reasons: List[str] = field(default_factory=list)


@dataclass
class PlatformComparison:
    """单平台横向对比指标."""

    platform: str
    count: int
    min_price: float
    max_price: float
    avg_price: float
    median_price: float
    avg_rating: float
    total_sales: int
    best_value_title: str
    best_value_price: float


class ProductAnalyzer:
    """对清洗后的商品集合执行分析与推荐."""

    def __init__(self, products: List[Product]):
        self.products = products
        self._compute_value_scores()

    # ---- 性价比评分 ----
    def _compute_value_scores(self) -> None:
        """计算 0-100 性价比评分.

        综合三个归一化维度：
          - 价格（越低越好，权重 0.45）
          - 店铺评分（越高越好，权重 0.25）
          - 销量（越高越好，权重 0.30，log 压缩）
        """
        if not self.products:
            return
        prices = [p.price for p in self.products]
        pmin, pmax = min(prices), max(prices)
        sales = [p.sales for p in self.products]
        smin, smax = min(sales), max(sales)

        for p in self.products:
            # 价格分：越低越高
            price_norm = 1.0 if pmax == pmin else (pmax - p.price) / (pmax - pmin)
            # 销量分：log 压缩后归一
            if smax == smin:
                sales_norm = 1.0
            else:
                sales_norm = (math.log1p(p.sales) - math.log1p(smin)) / (
                    math.log1p(smax) - math.log1p(smin)
                )
            # 评分分：直接归一
            rating_norm = p.shop_rating / 5.0

            score = (
                price_norm * 0.45
                + sales_norm * 0.30
                + rating_norm * 0.25
            ) * 100
            p.value_score = round(score, 1)

    # ---- 推荐标注 ----
    def recommend(self, top_n: int = 3) -> List[Recommendation]:
        """选出性价比 Top-N 并给出推荐理由."""
        ranked = sorted(self.products, key=lambda p: p.value_score, reverse=True)
        recs: List[Recommendation] = []
        for p in ranked[:top_n]:
            reasons: List[str] = []
            if p.price_rank == 1:
                reasons.append("全网最低价")
            elif p.price_rank <= 3:
                reasons.append(f"价格排名前 {p.price_rank}")
            if p.shop_rating >= 4.9:
                reasons.append(f"店铺评分 {p.shop_rating} 极高")
            if p.sales >= 10000:
                reasons.append(f"销量 {p.sales:,} 人气爆款")
            elif p.sales >= 1000:
                reasons.append("销量稳定")
            if not reasons:
                reasons.append("综合评分领先")
            p.is_recommended = True
            recs.append(Recommendation(product=p, score=p.value_score, reasons=reasons))
        return recs

    # ---- 横向对比 ----
    def compare_platforms(self) -> List[PlatformComparison]:
        """生成各平台横向对比指标."""
        groups: Dict[str, List[Product]] = {}
        for p in self.products:
            groups.setdefault(p.platform, []).append(p)

        result: List[PlatformComparison] = []
        for platform, items in groups.items():
            prices = [i.price for i in items]
            best = min(items, key=lambda x: x.value_score)
            result.append(PlatformComparison(
                platform=platform,
                count=len(items),
                min_price=round(min(prices), 2),
                max_price=round(max(prices), 2),
                avg_price=round(sum(prices) / len(prices), 2),
                median_price=round(sorted(prices)[len(prices) // 2], 2),
                avg_rating=round(sum(i.shop_rating for i in items) / len(items), 2),
                total_sales=sum(i.sales for i in items),
                best_value_title=best.title,
                best_value_price=round(best.price, 2),
            ))
        # 按均价升序
        result.sort(key=lambda x: x.avg_price)
        return result

    # ---- 汇总统计 ----
    def summary(self) -> dict:
        if not self.products:
            return {}
        prices = [p.price for p in self.products]
        return {
            "total_products": len(self.products),
            "platform_count": len({p.platform for p in self.products}),
            "price_min": round(min(prices), 2),
            "price_max": round(max(prices), 2),
            "price_avg": round(sum(prices) / len(prices), 2),
            "price_gap": round(max(prices) - min(prices), 2),
            "price_gap_pct": round(
                (max(prices) - min(prices)) / min(prices) * 100, 1
            ) if min(prices) > 0 else 0,
        }


class PriceHistory:
    """价格历史趋势持久化.

    每次采集按关键词归档一组快照，趋势图基于历史快照绘制。
    """

    def __init__(self, history_dir: str = "data"):
        self.history_dir = history_dir
        os.makedirs(history_dir, exist_ok=True)
        self.path = os.path.join(history_dir, "history.json")

    def _load(self) -> dict:
        if not os.path.exists(self.path):
            return {}
        try:
            with open(self.path, "r", encoding="utf-8") as f:
                return json.load(f)
        except (json.JSONDecodeError, OSError):
            return {}

    def _save(self, data: dict) -> None:
        with open(self.path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)

    def record(self, keyword: str, products: List[Product]) -> None:
        """记录一次采集快照（按关键词归档）."""
        data = self._load()
        snapshots = data.setdefault(keyword, [])
        ts = datetime.now().isoformat(timespec="minutes")
        # 各平台均价快照
        platform_avg: Dict[str, float] = {}
        for p in products:
            platform_avg.setdefault(p.platform, []).append(p.price)
        snapshot = {
            "timestamp": ts,
            "platforms": {
                k: round(sum(v) / len(v), 2) for k, v in platform_avg.items()
            },
            "overall_avg": round(sum(p.price for p in products) / len(products), 2),
            "min_price": round(min(p.price for p in products), 2),
        }
        snapshots.append(snapshot)
        # 仅保留最近 30 条
        data[keyword] = snapshots[-30:]
        self._save(data)

    def get_trend(self, keyword: str) -> List[dict]:
        """返回该关键词的历史快照列表."""
        return self._load().get(keyword, [])

    def seed_demo_history(self, keyword: str, products: List[Product]) -> None:
        """为演示预置若干天历史，使趋势图首次即有内容."""
        data = self._load()
        if keyword in data and data[keyword]:
            return  # 已有真实历史则不覆盖
        snapshots: List[dict] = []
        base = datetime.now().replace(hour=9, minute=0, second=0, microsecond=0)
        platform_avg: Dict[str, list] = {}
        for p in products:
            platform_avg.setdefault(p.platform, []).append(p.price)
        cur_avgs = {k: sum(v) / len(v) for k, v in platform_avg.items()}
        overall = sum(p.price for p in products) / len(products)
        import random
        rng = random.Random(hash(keyword) & 0xFFFFFFFF)
        for day in range(13, -1, -1):  # 最近 14 天
            ts = base - timedelta(days=day)
            # 围绕当前均价做 ±8% 波动
            wave = rng.uniform(0.94, 1.08)
            plat_snap = {k: round(v * wave, 2) for k, v in cur_avgs.items()}
            snapshots.append({
                "timestamp": ts.isoformat(timespec="minutes"),
                "platforms": plat_snap,
                "overall_avg": round(overall * wave, 2),
                "min_price": round(min(plat_snap.values()), 2),
            })
        data[keyword] = snapshots
        self._save(data)
