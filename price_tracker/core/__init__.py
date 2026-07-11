"""核心模块：数据模型、采集基类、数据清洗、分析与可视化."""

from .models import Product, Platform
from .scraper_base import BaseScraper, ScrapingResult
from .processors import clean_and_dedupe, sort_by_price
from .analyzer import ProductAnalyzer, Recommendation
from .visualize import ChartRenderer

__all__ = [
    "Product",
    "Platform",
    "BaseScraper",
    "ScrapingResult",
    "clean_and_dedupe",
    "sort_by_price",
    "ProductAnalyzer",
    "Recommendation",
    "ChartRenderer",
]
