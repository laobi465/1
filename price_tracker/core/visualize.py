"""CLI 可视化：基于 matplotlib 生成静态图表.

Web 端使用 ECharts 在浏览器渲染，此处为命令行模式提供 PNG/CSV 输出。
"""

from __future__ import annotations

import os
from typing import List

from .models import Product, Platform
from .analyzer import ProductAnalyzer, PlatformComparison


# 中文字体回退链（matplotlib 中文显示）
_FONT_CANDIDATES = [
    "Noto Sans CJK SC", "WenQuanYi Zen Hei", "WenQuanYi Micro Hei",
    "PingFang SC", "Microsoft YaHei", "SimHei", "Arial Unicode MS",
    "DejaVu Sans",
]


class ChartRenderer:
    """为 CLI 渲染分析图表."""

    def __init__(self, output_dir: str = "data/charts"):
        self.output_dir = output_dir
        os.makedirs(output_dir, exist_ok=True)
        self._setup_matplotlib()

    def _setup_matplotlib(self) -> None:
        import matplotlib
        matplotlib.use("Agg")  # 无显示环境
        import matplotlib.pyplot as plt
        from matplotlib import font_manager

        chosen = None
        for name in _FONT_CANDIDATES:
            try:
                font_manager.findfont(name, fallback_to_default=False)
                chosen = name
                break
            except Exception:  # noqa: BLE001
                continue
        if chosen:
            plt.rcParams["font.sans-serif"] = [chosen]
        plt.rcParams["axes.unicode_minus"] = False

    def render_all(self, products: List[Product], keyword: str) -> List[str]:
        """渲染全部图表，返回生成的文件路径列表."""
        analyzer = ProductAnalyzer(products)
        paths: List[str] = []
        paths.append(self._price_bar(products, keyword))
        paths.append(self._platform_comparison(analyzer.compare_platforms(), keyword))
        paths.append(self._scatter_price_sales(products, keyword))
        return paths

    def _price_bar(self, products: List[Product], keyword: str) -> str:
        import matplotlib.pyplot as plt

        top = sorted(products, key=lambda p: p.price)[:15]
        labels = [f"{p.platform[:1]}·{p.title[:10]}" for p in top]
        prices = [p.price for p in top]
        colors = [self._plat_color(p.platform) for p in top]

        fig, ax = plt.subplots(figsize=(11, 6))
        ax.barh(labels[::-1], prices[::-1], color=colors[::-1], edgecolor="white")
        ax.set_xlabel("价格 (元)")
        ax.set_title(f"「{keyword}」价格最低 Top15 商品", fontsize=14, weight="bold")
        for i, v in enumerate(prices[::-1]):
            ax.text(v, i, f" ¥{v:,.0f}", va="center", fontsize=8)
        fig.tight_layout()
        path = os.path.join(self.output_dir, f"{keyword}_price_bar.png")
        fig.savefig(path, dpi=130)
        plt.close(fig)
        return path

    def _platform_comparison(
        self, comps: List[PlatformComparison], keyword: str
    ) -> str:
        import matplotlib.pyplot as plt
        import numpy as np

        labels = [c.platform for c in comps]
        mins = [c.min_price for c in comps]
        avgs = [c.avg_price for c in comps]
        maxs = [c.max_price for c in comps]
        colors = [self._plat_color_name(n) for n in labels]

        x = np.arange(len(labels))
        w = 0.25
        fig, ax = plt.subplots(figsize=(9, 5.5))
        ax.bar(x - w, mins, w, label="最低价", color=colors, alpha=0.55)
        ax.bar(x, avgs, w, label="均价", color=colors, alpha=0.85)
        ax.bar(x + w, maxs, w, label="最高价", color=colors, alpha=0.4)
        ax.set_xticks(x)
        ax.set_xticklabels(labels)
        ax.set_ylabel("价格 (元)")
        ax.set_title(f"「{keyword}」各平台价格对比", fontsize=14, weight="bold")
        ax.legend()
        fig.tight_layout()
        path = os.path.join(self.output_dir, f"{keyword}_platform_compare.png")
        fig.savefig(path, dpi=130)
        plt.close(fig)
        return path

    def _scatter_price_sales(self, products: List[Product], keyword: str) -> str:
        import matplotlib.pyplot as plt

        fig, ax = plt.subplots(figsize=(9, 5.5))
        plat_groups: dict[str, List[Product]] = {}
        for p in products:
            plat_groups.setdefault(p.platform, []).append(p)
        for name, items in plat_groups.items():
            xs = [i.sales for i in items]
            ys = [i.price for i in items]
            ax.scatter(xs, ys, s=40, color=self._plat_color_name(name),
                       alpha=0.7, label=name, edgecolors="white", linewidth=0.5)
        ax.set_xscale("log")
        ax.set_xlabel("销量 (对数)")
        ax.set_ylabel("价格 (元)")
        ax.set_title(f"「{keyword}」价格-销量分布", fontsize=14, weight="bold")
        ax.legend()
        fig.tight_layout()
        path = os.path.join(self.output_dir, f"{keyword}_scatter.png")
        fig.savefig(path, dpi=130)
        plt.close(fig)
        return path

    @staticmethod
    def _plat_color(platform_name: str) -> str:
        for plat in Platform:
            if plat.value == platform_name:
                return plat.color
        return "#888888"

    def _plat_color_name(self, name: str) -> str:
        return self._plat_color(name)
