"""拼多多采集器."""

from __future__ import annotations

from typing import List

from ..core.models import Product, Platform
from ..core.scraper_base import BaseScraper
from . import demo_data


class PinduoduoScraper(BaseScraper):
    """拼多多采集器.

    拼多多 web 端入口受限，主要经移动端 API（anti-content 签名）。
    此处提供 demo 数据生成与真实采集骨架。
    """

    platform = Platform.PINDUODUO
    base_url = "https://mobile.yangkeduo.com/proxy/api/search"

    def _fetch_demo(self, keyword: str, limit: int) -> List[Product]:
        return demo_data.generate_products(keyword, Platform.PINDUODUO, limit)

    def _fetch_real(self, keyword: str, limit: int) -> List[Product]:
        """真实采集骨架.

        拼多多搜索 API 需 anti_content 签名（由前端 JS 生成）：
          1. POST /proxy/api/search payload { keyword, page, size, anti_content }
          2. 响应 JSON items 数组含 goodsName / goodsPrice / sales / mallName
        生产建议使用 App 抓包或 playwright 自动化生成 anti_content。
        """
        raise NotImplementedError(
            "拼多多真实采集需 anti_content 签名，当前回退到演示数据。"
        )
