"""数据清洗、去重与排序."""

from __future__ import annotations

import re
from typing import List, Tuple

from .models import Product


def _clean_title(title: str) -> str:
    """清洗标题：去除多余空白、emoji 与不可见字符."""
    if not title:
        return ""
    # 去除 emoji 与非基本多文种平面字符
    title = re.sub(r"[\U00010000-\U0010ffff]", "", title)
    # 压缩连续空白
    title = re.sub(r"\s+", " ", title).strip()
    return title


def _is_valid(product: Product) -> bool:
    """有效性校验：关键字段非空且数值合理."""
    if not product.title or not product.url:
        return False
    if product.price <= 0 or product.price > 999999:
        return False
    if product.sales < 0:
        return False
    if not (0 <= product.shop_rating <= 5):
        return False
    return True


def clean_and_dedupe(products: List[Product]) -> Tuple[List[Product], dict]:
    """清洗并去重.

    :return: (清洗后列表, 统计信息)
    """
    stats = {"input": len(products), "invalid_dropped": 0, "dup_dropped": 0}

    # 1. 清洗 + 有效性过滤
    cleaned: List[Product] = []
    for p in products:
        p.title = _clean_title(p.title)
        p.shop_name = _clean_title(p.shop_name)
        if _is_valid(p):
            cleaned.append(p)
        else:
            stats["invalid_dropped"] += 1

    # 2. 去重：同平台同标题（归一化）同价格视为重复，保留销量更高者
    seen: dict[str, Product] = {}
    for p in cleaned:
        key = p.uid
        if key not in seen:
            seen[key] = p
        else:
            stats["dup_dropped"] += 1
            if p.sales > seen[key].sales:
                seen[key] = p

    result = list(seen.values())
    stats["output"] = len(result)
    return result, stats


def sort_by_price(products: List[Product], ascending: bool = True) -> List[Product]:
    """按价格排序并写入 price_rank."""
    ordered = sorted(products, key=lambda p: p.price, reverse=not ascending)
    for idx, p in enumerate(ordered, start=1):
        p.price_rank = idx
    return ordered
