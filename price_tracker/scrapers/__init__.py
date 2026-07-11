"""平台采集器：京东 / 淘宝 / 拼多多."""

from .jd import JDScraper
from .taobao import TaobaoScraper
from .pinduoduo import PinduoduoScraper
from .factory import ScraperFactory, get_scrapers

__all__ = [
    "JDScraper",
    "TaobaoScraper",
    "PinduoduoScraper",
    "ScraperFactory",
    "get_scrapers",
]
