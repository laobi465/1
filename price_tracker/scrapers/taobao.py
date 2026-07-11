"""淘宝采集器."""

from __future__ import annotations

from typing import List

from ..core.models import Product, Platform
from ..core.scraper_base import BaseScraper
from . import demo_data


class TaobaoScraper(BaseScraper):
    """淘宝 / 天猫采集器.

    真实采集需登录态（h5 token / cookie），并经 mtop 接口签名。
    此处提供 demo 数据生成与真实采集骨架。
    """

    platform = Platform.TAOBAO
    base_url = "https://s.taobao.com/search"

    def _fetch_demo(self, keyword: str, limit: int) -> List[Product]:
        return demo_data.generate_products(keyword, Platform.TAOBAO, limit)

    def _fetch_real(self, keyword: str, limit: int) -> List[Product]:
        """真实采集骨架.

        淘宝搜索返回 JSON 渲染在 SSR 同构页面或 mtop API：
          1. 访问 s.taobao.com/search?q=<kw> 获取页面
          2. 解析内嵌 window.__INITIAL_DATA__ JSON
          3. 取 itemList 中的 title / view_price / view_sales / nick / shopcard
        需要 Cookie 含有效 _m_h5_tk。生产建议 playwright + 登录态。
        """
        raise NotImplementedError(
            "淘宝真实采集需登录态与 mtop 签名，当前回退到演示数据。"
        )
