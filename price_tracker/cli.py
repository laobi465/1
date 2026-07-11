"""命令行工具入口.

用法示例：
    python -m price_tracker.cli -k "蓝牙耳机"
    python -m price_tracker.cli -k "手机" --platforms jd pdd --limit 15
    python -m price_tracker.cli -k "机械键盘" --real --charts --top 5
"""

from __future__ import annotations

import argparse
import sys
from typing import List, Optional

from .core.models import Platform
from .pipeline import run_pipeline, save_result, export_csv


_PLATFORM_MAP = {
    "jd": Platform.JD,
    "taobao": Platform.TAOBAO,
    "pdd": Platform.PINDUODUO,
    "京东": Platform.JD,
    "淘宝": Platform.TAOBAO,
    "拼多多": Platform.PINDUODUO,
}


def _parse_platforms(values: Optional[List[str]]) -> Optional[List[Platform]]:
    if not values:
        return None
    result: List[Platform] = []
    for v in values:
        key = v.lower().strip()
        if key not in _PLATFORM_MAP:
            raise SystemExit(f"未知平台: {v}（可选: jd/taobao/pdd）")
        result.append(_PLATFORM_MAP[key])
    return result


def _print_table(result) -> None:
    """在终端打印排序后的商品表格."""
    if not result.products:
        print("未采集到商品数据。")
        return

    # 表头
    hdr = f"{'排名':>4} {'平台':<6} {'价格':>10} {'销量':>10} {'评分':>5} {'性价比':>6} {'推荐':>4}  商品名称"
    print("\n" + "=" * 96)
    print(f"关键词: {result.keyword}    共 {len(result.products)} 件商品（按价格升序）")
    print("=" * 96)
    print(hdr)
    print("-" * 96)
    for p in result.products:
        rec = "★" if p.is_recommended else ""
        title = p.title if len(p.title) <= 42 else p.title[:41] + "…"
        print(
            f"{p.price_rank:>4} {p.platform:<6} ¥{p.price:>9,.1f} "
            f"{p.sales:>10,} {p.shop_rating:>5.2f} {p.value_score:>6.1f} {rec:>4}  {title}"
        )
    print("-" * 96)


def _print_summary(result) -> None:
    s = result.summary
    print("\n【汇总】")
    print(f"  商品总数: {s.get('total_products', 0)}    覆盖平台: {s.get('platform_count', 0)}")
    print(f"  价格区间: ¥{s.get('price_min', 0):,.2f} ~ ¥{s.get('price_max', 0):,.2f}"
          f"    均价: ¥{s.get('price_avg', 0):,.2f}")
    gap = s.get('price_gap', 0)
    gap_pct = s.get('price_gap_pct', 0)
    print(f"  价差: ¥{gap:,.2f}（{gap_pct}%）")

    if result.clean_stats:
        cs = result.clean_stats
        print(f"  清洗: 输入 {cs.get('input', 0)} → 输出 {cs.get('output', 0)}"
              f"（无效 {cs.get('invalid_dropped', 0)} / 重复 {cs.get('dup_dropped', 0)}）")

    print("\n【采集来源】")
    for m in result.scrape_meta:
        err = f" ⚠ {m['error'][:40]}" if m.get("error") else ""
        print(f"  {m['platform']:<6} {m['count']:>3} 条  "
              f"{m['elapsed_ms']:>7.1f} ms  [{m['mode']}]{err}")


def _print_comparison(result) -> None:
    if not result.platform_comparison:
        return
    print("\n【平台横向对比】")
    print(f"  {'平台':<6} {'数量':>4} {'最低':>9} {'均价':>9} {'最高':>9} {'均评分':>6} {'总销量':>10}")
    print("  " + "-" * 62)
    for c in result.platform_comparison:
        print(f"  {c.platform:<6} {c.count:>4} ¥{c.min_price:>8,.1f} "
              f"¥{c.avg_price:>8,.1f} ¥{c.max_price:>8,.1f} "
              f"{c.avg_rating:>6.2f} {c.total_sales:>10,}")


def _print_recommendations(result) -> None:
    if not result.recommendations:
        return
    print("\n【性价比推荐 Top-{}】".format(len(result.recommendations)))
    for i, r in enumerate(result.recommendations, 1):
        p = r.product
        print(f"  {i}. [{p.platform}] ¥{p.price:,.1f}  性价比 {r.score:.1f}")
        print(f"     {p.title}")
        print(f"     店铺: {p.shop_name}（评分 {p.shop_rating}）  销量: {p.sales:,}")
        print(f"     理由: {' / '.join(r.reasons)}")
        print(f"     链接: {p.url}")


def _print_trend(result) -> None:
    if len(result.trend) < 2:
        return
    print("\n【价格趋势（最近 {} 个快照）】".format(len(result.trend)))
    recent = result.trend[-7:]
    for snap in recent:
        ts = snap["timestamp"][:16]
        plats = "  ".join(f"{k}¥{v:,.0f}" for k, v in snap["platforms"].items())
        print(f"  {ts}  均价¥{snap['overall_avg']:,.0f}  最低¥{snap['min_price']:,.0f}  | {plats}")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="price-tracker",
        description="电商商品价格自动化采集与对比工具（京东/淘宝/拼多多）",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    parser.add_argument("-k", "--keyword", required=True, help="搜索关键词")
    parser.add_argument("--platforms", nargs="+", default=None,
                        help="指定平台（jd/taobao/pdd），默认全部")
    parser.add_argument("--limit", type=int, default=20,
                        help="单平台采集条数上限（默认 20）")
    parser.add_argument("--real", action="store_true",
                        help="启用真实 HTTP 采集（需登录态，失败自动回退演示）")
    parser.add_argument("--timeout", type=int, default=10, help="HTTP 超时秒数")
    parser.add_argument("--top", type=int, default=3, help="性价比推荐数量")
    parser.add_argument("--charts", action="store_true",
                        help="生成 matplotlib 图表 PNG（需安装 matplotlib）")
    parser.add_argument("--csv", action="store_true", help="导出 CSV")
    parser.add_argument("--json", action="store_true", help="导出 JSON")
    parser.add_argument("--seed-history", action="store_true",
                        help="为首次运行预置演示历史趋势")
    parser.add_argument("--quiet", action="store_true", help="仅输出结果文件路径")
    return parser


def main(argv: Optional[List[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    platforms = _parse_platforms(args.platforms)
    demo_mode = not args.real

    try:
        result = run_pipeline(
            keyword=args.keyword,
            platforms=platforms,
            per_platform_limit=args.limit,
            demo_mode=demo_mode,
            timeout=args.timeout,
            top_n=args.top,
            seed_history=args.seed_history,
        )
    except Exception as exc:  # noqa: BLE001
        print(f"采集失败: {exc}", file=sys.stderr)
        return 1

    outputs = []

    if args.json:
        outputs.append(save_result(result))
    if args.csv:
        outputs.append(export_csv(result))
    if args.charts:
        try:
            from .core.visualize import ChartRenderer
            renderer = ChartRenderer()
            outputs.extend(renderer.render_all(result.products, args.keyword))
        except Exception as exc:  # noqa: BLE001
            print(f"图表生成失败（可忽略）: {exc}", file=sys.stderr)

    if args.quiet:
        for p in outputs:
            print(p)
        return 0

    _print_table(result)
    _print_summary(result)
    _print_comparison(result)
    _print_recommendations(result)
    _print_trend(result)

    if outputs:
        print("\n【输出文件】")
        for p in outputs:
            print(f"  {p}")
    print()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
