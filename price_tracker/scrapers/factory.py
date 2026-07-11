"""采集器工厂：按平台创建采集器实例."""

from __future__ import annotations

from typing import Dict, List, Type

from ..core.models import Platform
from ..core.scraper_base import BaseScraper
from .jd import JDScraper
from .taobao import TaobaoScraper
from .pinduoduo import PinduoduoScraper


class ScraperFactory:
    """平台采集器注册与创建."""

    _registry: Dict[Platform, Type[BaseScraper]] = {
        Platform.JD: JDScraper,
        Platform.TAOBAO: TaobaoScraper,
        Platform.PINDUODUO: PinduoduoScraper,
    }

    @classmethod
    def create(cls, platform: Platform, demo_mode: bool = True,
               timeout: int = 10) -> BaseScraper:
        scraper_cls = cls._registry.get(platform)
        if scraper_cls is None:
            raise ValueError(f"不支持的平台: {platform}")
        return scraper_cls(demo_mode=demo_mode, timeout=timeout)

    @classmethod
    def platforms(cls) -> List[Platform]:
        return list(cls._registry.keys())


def get_scrapers(
    platforms: List[Platform] | None = None,
    demo_mode: bool = True,
    timeout: int = 10,
) -> List[BaseScraper]:
    """批量获取采集器实例."""
    if platforms is None:
        platforms = ScraperFactory.platforms()
    return [ScraperFactory.create(p, demo_mode, timeout) for p in platforms]
