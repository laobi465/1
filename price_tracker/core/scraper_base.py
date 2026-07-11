"""采集器基类与采集结果容器.

设计要点：
- 各平台采集器继承 BaseScraper，实现 search() 方法。
- 真实模式下使用 requests + BeautifulSoup 抓取；当平台需要登录态或
  反爬策略导致无法在沙箱内运行时，自动回退到 demo_data 生成器，
  保证工具开箱即用。
- 采集器返回统一的 ScrapingResult，便于聚合与错误隔离。
"""

from __future__ import annotations

import abc
import logging
from dataclasses import dataclass, field
from typing import List, Optional

from .models import Product, Platform

logger = logging.getLogger(__name__)


@dataclass
class ScrapingResult:
    """单平台采集结果."""

    platform: Platform
    keyword: str
    products: List[Product] = field(default_factory=list)
    error: Optional[str] = None
    elapsed_ms: float = 0.0

    @property
    def ok(self) -> bool:
        return self.error is None

    @property
    def mode(self) -> str:
        """返回采集模式标识（子类设置）."""
        return getattr(self, "_mode", "unknown")


class BaseScraper(abc.ABC):
    """平台采集器抽象基类."""

    platform: Platform = Platform.JD
    base_url: str = ""

    def __init__(self, demo_mode: bool = True, timeout: int = 10):
        """
        :param demo_mode: True 时使用演示数据生成器（无需网络/登录）；
                          False 时尝试真实 HTTP 采集。
        :param timeout:   HTTP 请求超时（秒）。
        """
        self.demo_mode = demo_mode
        self.timeout = timeout

    def search(self, keyword: str, limit: int = 20) -> ScrapingResult:
        """搜索关键词并返回商品列表.

        :param keyword: 搜索关键词
        :param limit:   单平台最大返回条数
        """
        import time

        t0 = time.time()
        result = ScrapingResult(platform=self.platform, keyword=keyword)
        try:
            if self.demo_mode:
                products = self._fetch_demo(keyword, limit)
                result._mode = "demo"
            else:
                products = self._fetch_real(keyword, limit)
                result._mode = "real"
            result.products = products
        except Exception as exc:  # noqa: BLE001 采集层需隔离所有异常
            logger.warning("[%s] 采集失败，回退演示数据: %s", self.platform.value, exc)
            result.error = str(exc)
            result.products = self._fetch_demo(keyword, limit)
            result._mode = "demo-fallback"
        result.elapsed_ms = round((time.time() - t0) * 1000, 1)
        return result

    # ---- 子类实现 ----
    @abc.abstractmethod
    def _fetch_demo(self, keyword: str, limit: int) -> List[Product]:
        """生成演示数据（无需网络）。"""

    def _fetch_real(self, keyword: str, limit: int) -> List[Product]:
        """真实 HTTP 采集逻辑（子类可选实现）.

        默认抛出 NotImplementedError，触发回退到 demo 数据。
        """
        raise NotImplementedError(
            f"{self.platform.value} 真实采集未实现：需配置登录态/Cookie，"
            f"当前回退到演示数据模式。"
        )
