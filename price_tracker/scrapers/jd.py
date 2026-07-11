"""京东采集器."""

from __future__ import annotations

from typing import List

from ..core.models import Product, Platform
from ..core.scraper_base import BaseScraper
from . import demo_data


class JDScraper(BaseScraper):
    """京东商城采集器.

    demo_mode=True 时基于确定性生成器返回演示数据；
    切换为真实采集需提供登录 Cookie 并实现 _fetch_real（见 search 接口）。
    """

    platform = Platform.JD
    base_url = "https://search.jd.com/Search"

    def _fetch_demo(self, keyword: str, limit: int) -> List[Product]:
        return demo_data.generate_products(keyword, Platform.JD, limit)

    def _fetch_real(self, keyword: str, limit: int) -> List[Product]:
        """真实采集示例骨架.

        京东搜索接口需 Cookie + 反爬签名，此处给出 requests 解析思路：
          1. 请求 search.jd.com/Search?keyword=...&enc=utf-8&page=<n>
          2. BeautifulSoup 解析 li.gl-item 节点
          3. 提取 .p-name em（标题）、.p-price i（价格）、.p-commit a（销量）
        实际运行需配置有效 Cookie，建议使用 playwright 等浏览器自动化方案。
        """
        import requests
        from bs4 import BeautifulSoup

        headers = {
            "User-Agent": ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                           "AppleWebKit/537.36 (KHTML, like Gecko) "
                           "Chrome/120.0 Safari/537.36"),
            # "Cookie": os.environ.get("JD_COOKIE", ""),  # 需手动注入
        }
        params = {"keyword": keyword, "enc": "utf-8", "page": "1"}
        resp = requests.get(self.base_url, params=params,
                            headers=headers, timeout=self.timeout)
        resp.raise_for_status()
        soup = BeautifulSoup(resp.text, "html.parser")
        products: List[Product] = []
        for li in soup.select("li.gl-item")[:limit]:
            name_el = li.select_one(".p-name em")
            price_el = li.select_one(".p-price i")
            commit_el = li.select_one(".p-commit strong a")
            shop_el = li.select_one(".p-shop a")
            if not (name_el and price_el):
                continue
            try:
                price = float(price_el.get_text(strip=True))
            except ValueError:
                continue
            products.append(Product(
                platform=self.platform.value,
                keyword=keyword,
                title=name_el.get_text(" ", strip=True),
                price=price,
                sales=_parse_sales(commit_el.get_text(strip=True) if commit_el else "0"),
                shop_name=shop_el.get_text(strip=True) if shop_el else "京东自营",
                shop_rating=4.9,
                url=f"https://item.jd.com/{li.get('data-sku', '')}.html",
            ))
        if not products:
            raise RuntimeError("京东真实采集未取到数据，可能需要登录态")
        return products


def _parse_sales(text: str) -> int:
    import re
    m = re.search(r"(\d+(?:\.\d+)?)\s*万", text)
    if m:
        return int(float(m.group(1)) * 10000)
    m = re.search(r"\d+", text)
    return int(m.group()) if m else 0
