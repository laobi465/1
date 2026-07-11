"""数据模型：商品与平台枚举."""

from __future__ import annotations

import hashlib
from dataclasses import dataclass, field, asdict
from enum import Enum
from typing import Any, Dict


class Platform(str, Enum):
    """支持采集的电商平台."""

    JD = "京东"
    TAOBAO = "淘宝"
    PINDUODUO = "拼多多"

    @property
    def code(self) -> str:
        return {
            Platform.JD: "jd",
            Platform.TAOBAO: "taobao",
            Platform.PINDUODUO: "pdd",
        }[self]

    @property
    def color(self) -> str:
        """前端图表配色."""
        return {
            Platform.JD: "#e1251b",
            Platform.TAOBAO: "#ff6a00",
            Platform.PINDUODUO: "#e02e24",
        }[self]


@dataclass
class Product:
    """统一商品数据结构.

    各平台采集器将异构字段映射到该结构，保证后续清洗与分析的一致性。
    """

    platform: str            # 平台名称（中文）
    keyword: str             # 搜索关键词
    title: str               # 商品名称
    price: float             # 价格（元）
    sales: int               # 销量（件）
    shop_name: str           # 店铺名称
    shop_rating: float       # 店铺评分（0-5）
    url: str                 # 商品链接
    image_url: str = ""      # 主图链接（可选）
    collected_at: str = ""   # 采集时间 ISO 字符串

    # 派生字段（分析阶段填充）
    value_score: float = 0.0      # 性价比评分 0-100
    price_rank: int = 0           # 价格排名（升序，1 = 最便宜）
    is_recommended: bool = False  # 是否推荐

    @property
    def uid(self) -> str:
        """基于平台+标题+价格生成的去重指纹."""
        raw = f"{self.platform}|{self._normalize_title()}|{self.price:.2f}"
        return hashlib.md5(raw.encode("utf-8")).hexdigest()[:12]

    def _normalize_title(self) -> str:
        return "".join(self.title.lower().split())

    def to_dict(self) -> Dict[str, Any]:
        d = asdict(self)
        d["uid"] = self.uid
        return d


@dataclass
class PriceHistoryPoint:
    """价格历史趋势中的一个时间点."""

    timestamp: str
    price: float
    platform: str
