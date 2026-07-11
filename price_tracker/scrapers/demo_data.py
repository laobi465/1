"""演示数据生成器.

为三个平台生成结构真实、字段分布合理的商品数据，使工具在无网络/无登录态
环境下也可直接运行。生成逻辑基于关键词 + 平台特征 + 确定性种子，
保证同一关键词多次运行结果稳定，便于趋势对比。
"""

from __future__ import annotations

import hashlib
import random
from datetime import datetime
from typing import List

from ..core.models import Product, Platform


# 各平台店铺名池（模拟真实店铺生态）
_SHOPS = {
    Platform.JD: [
        "京东自营官方旗舰店", "小米京东自营旗舰店", "华为京东自营官方旗舰店",
        "荣耀京东自营旗舰店", "Apple京东自营官方旗舰店", "OPPO京东自营官方旗舰店",
        "vivo京东自营官方旗舰店", "联想京东自营旗舰店", "三星京东自营官方旗舰店",
        "格力京东自营旗舰店", "美的京东自营旗舰店", "海信京东自营旗舰店",
    ],
    Platform.TAOBAO: [
        "天猫超市官方店", "苏宁易购官方旗舰店", "小米天猫旗舰店", "华为天猫旗舰店",
        "数码潮玩专营店", "优品数码生活馆", "全球甄选好物店", "潮流数码旗舰店",
        "正品保障专营店", "极客数码工作室", "优选生活旗舰店", "品牌特卖工厂店",
    ],
    Platform.PINDUODUO: [
        "百亿补贴官方店", "小米拼多多官方旗舰店", "华为拼多多官方店",
        "工厂直营特价店", "源头好货批发店", "拼多多超值购", "万人团官方店",
        "九块九特卖店", "品牌特惠折扣店", "拼团好货精选店", "产地直发批发",
        "限时秒杀官方店",
    ],
}

# 各平台价格系数：拼多多偏低、京东偏高、淘宝居中（模拟真实价位分布）
_PRICE_FACTOR = {
    Platform.PINDUODUO: (0.72, 0.92),
    Platform.TAOBAO: (0.85, 1.05),
    Platform.JD: (0.95, 1.18),
}

# 品类基准价映射：依据关键词命中品类给出参考价区间
_CATEGORY_BASE = [
    (["手机", "iphone", "苹果手机", "安卓"], (1500, 9000), "智能手机"),
    (["耳机", "蓝牙耳机", "头戴", "tws"], (50, 2000), "耳机"),
    (["笔记本", "电脑", "laptop", "游戏本"], (3000, 12000), "笔记本电脑"),
    (["平板", "ipad", "pad"], (800, 6000), "平板电脑"),
    (["手表", "智能手表", "手环", "watch"], (100, 2500), "智能穿戴"),
    (["电视", "电视", "4k"], (1000, 8000), "电视"),
    (["空调", "冰箱", "洗衣机"], (1500, 6000), "家电"),
    (["相机", "单反", "微单", "镜头"], (2000, 15000), "相机"),
    (["键盘", "鼠标", "机械键盘"], (50, 800), "外设"),
    (["充电宝", "充电", "移动电源"], (30, 300), "充电设备"),
]


def _seed_for(keyword: str, platform: Platform, idx: int) -> int:
    """确定性种子：同关键词+平台+索引始终生成相同数据."""
    key = f"{keyword}|{platform.code}|{idx}"
    return int(hashlib.md5(key.encode("utf-8")).hexdigest()[:8], 16)


def _resolve_category(keyword: str):
    kw_lower = keyword.lower()
    for keys, price_range, label in _CATEGORY_BASE:
        if any(k in kw_lower for k in keys):
            return price_range, label
    return (50, 800), "商品"


def _build_title(keyword: str, platform: Platform, label: str, rng: random.Random) -> str:
    """生成贴近真实平台风格的商品标题."""
    brand_pool = ["小米", "华为", "荣耀", "Apple", "OPPO", "vivo", "联想",
                  "三星", "索尼", "ANKER", "漫步者", "罗技", "雷蛇", "魅族"]
    spec_pool = ["2024新款", "旗舰版", "Pro", "Max", "Ultra", "青春版",
                 "增强版", "经典款", "联名款", "升级版", "二代", "三代的"]
    tag_pool = ["正品行货", "全国联保", "顺丰包邮", "假一赔十", "七天无理由",
                "官方授权", "现货速发", "赠运费险"]

    parts = [rng.choice(brand_pool), keyword]
    if rng.random() > 0.3:
        parts.append(rng.choice(spec_pool))
    if platform == Platform.JD:
        parts.append(rng.choice(["自营", "京东配送", "次日达"]))
    elif platform == Platform.PINDUODUO:
        parts.append(rng.choice(["百亿补贴", "万人团", "直降", "拼单特惠"]))
    else:
        parts.append(rng.choice(tag_pool[:2]))
    if rng.random() > 0.5:
        parts.append(rng.choice(tag_pool))
    return " ".join(parts)


def generate_products(
    keyword: str, platform: Platform, limit: int = 20
) -> List[Product]:
    """为指定平台生成一组演示商品."""
    (base_lo, base_hi), label = _resolve_category(keyword)
    factor_lo, factor_hi = _PRICE_FACTOR[platform]
    shops = _SHOPS[platform]
    now = datetime.now().isoformat(timespec="seconds")
    products: List[Product] = []

    for i in range(limit):
        rng = random.Random(_seed_for(keyword, platform, i))
        base_price = rng.uniform(base_lo, base_hi)
        factor = rng.uniform(factor_lo, factor_hi)
        price = round(base_price * factor, 1)

        # 销量：拼多多普遍偏高（拼团），京东中高，淘宝最高
        sales_base = {
            Platform.PINDUODUO: rng.randint(500, 50000),
            Platform.TAOBAO: rng.randint(200, 30000),
            Platform.JD: rng.randint(50, 10000),
        }[platform]

        # 店铺评分：京东自营普遍 4.9+，淘宝/拼多多 4.6-4.9
        rating = round(rng.uniform(
            4.75 if platform == Platform.JD else 4.55,
            4.99 if platform == Platform.JD else 4.95,
        ), 2)

        shop = rng.choice(shops)
        title = _build_title(keyword, platform, label, rng)
        sku_id = rng.randint(10_000_000, 99_999_999)
        url = _build_url(platform, sku_id)

        products.append(Product(
            platform=platform.value,
            keyword=keyword,
            title=title,
            price=price,
            sales=sales_base,
            shop_name=shop,
            shop_rating=rating,
            url=url,
            image_url="",
            collected_at=now,
        ))
    return products


def _build_url(platform: Platform, sku_id: int) -> str:
    """构造各平台商品链接形态（演示用，非真实可访问链接）."""
    if platform == Platform.JD:
        return f"https://item.jd.com/{sku_id}.html"
    if platform == Platform.TAOBAO:
        return f"https://item.taobao.com/item.htm?id={sku_id}"
    return f"https://mobile.yangkeduo.com/goods.html?goods_id={sku_id}"
