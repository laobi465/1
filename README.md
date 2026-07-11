# PriceScope · 电商商品价格自动化采集与对比工具

从京东、淘宝、拼多多批量采集商品价格信息，自动清洗去重、按价格排序，
提供横向对比、价格趋势图表与性价比推荐。包含 **可直接运行的命令行工具** 与 **演示网页**
（网页支持输入关键词后现场运行脚本，初始化即给出数据示例与结果示例）。

## 快速开始

```bash
# 安装依赖
pip install -r requirements.txt

# 命令行工具
python run_cli.py -k "蓝牙耳机"                  # 采集并打印结果
python run_cli.py -k "手机" --platforms jd pdd --limit 15 --top 5
python run_cli.py -k "机械键盘" --charts --csv --json   # 同时导出图表与数据文件

# Web 演示（浏览器访问 http://127.0.0.1:5000）
python run_web.py
```

## 目录结构

```
price_tracker/
├── core/                  # 核心层
│   ├── models.py          # 数据模型：Product / Platform / PriceHistoryPoint
│   ├── scraper_base.py    # 采集器抽象基类 + ScrapingResult
│   ├── processors.py      # 清洗 / 去重 / 排序
│   ├── analyzer.py        # 性价比评分 / 推荐 / 横向对比 / 价格历史
│   └── visualize.py       # CLI matplotlib 图表
├── scrapers/              # 平台采集层
│   ├── demo_data.py       # 确定性演示数据生成器
│   ├── jd.py              # 京东采集器（含真实采集骨架）
│   ├── taobao.py          # 淘宝采集器
│   ├── pinduoduo.py       # 拼多多采集器
│   └── factory.py         # 采集器工厂
├── pipeline.py            # 采集→清洗→排序→分析→推荐→趋势 流水线
├── cli.py                 # 命令行入口
└── web/
    ├── app.py             # Flask 后端（/api/demo /api/search）
    └── templates/index.html  # 演示网页（ECharts 可视化）
run_cli.py / run_web.py    # 启动脚本
data/                      # 输出 JSON / CSV / 图表 / 历史快照
```

---

## 一、整体架构设计

```
┌─────────────────────────────────────────────────────────────┐
│                        入口层                                │
│   CLI (argparse)              Web (Flask + ECharts 前端)     │
└──────────────┬──────────────────────┬───────────────────────┘
               │                      │
               ▼                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  Pipeline 流水线编排                         │
│   run_pipeline(): 采集 → 清洗 → 排序 → 分析 → 推荐 → 趋势    │
└──────┬───────────┬───────────┬───────────┬───────────┬──────┘
       ▼           ▼           ▼           ▼           ▼
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│ 采集层    │ │ 清洗层    │ │ 排序层    │ │ 分析层    │ │ 持久化    │
│ Scrapers │ │Processor │ │ sort_by  │ │Analyzer  │ │ History  │
│ JD/TB/PDD│ │ dedupe   │ │ _price   │ │ 评分/推荐 │ │ JSON 文件│
└──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘
       │
       ▼
┌──────────────────────────────────────┐
│  数据模型 Product（统一字段结构）      │
│  platform/keyword/title/price/sales/ │
│  shop_name/shop_rating/url/...        │
└──────────────────────────────────────┘
```

**分层职责**

| 层 | 职责 | 关键文件 |
|---|---|---|
| 入口层 | CLI 参数解析 / Web 路由与前端渲染 | `cli.py`、`web/app.py`、`templates/index.html` |
| 编排层 | 串联各阶段，CLI 与 Web 共用保证结果一致 | `pipeline.py` |
| 采集层 | 各平台异构数据 → 统一 `Product` 结构 | `scrapers/*.py` |
| 清洗层 | 去 emoji、压缩空白、有效性校验、指纹去重 | `core/processors.py` |
| 分析层 | 性价比评分、Top-N 推荐、平台横向对比 | `core/analyzer.py` |
| 持久化 | 每次采集快照入档，驱动趋势图 | `data/history.json` |

**设计要点**

1. **可插拔采集器**：`BaseScraper` 定义 `search()` 模板方法，子类实现 `_fetch_demo`（演示）与 `_fetch_real`（真实）。工厂模式注册平台，新增平台只需注册一个子类。
2. **双模式自动回退**：`demo_mode=True` 开箱即用；切到真实采集若失败（登录态/反爬），自动回退演示数据并记录 `error`，保证流水线永不中断。
3. **CLI/Web 同源**：两端都调用 `run_pipeline()`，分析逻辑与结果格式完全一致。
4. **确定性演示数据**：基于 `keyword + platform + index` 的 MD5 种子，同一关键词多次运行结果稳定，趋势图才有意义。

---

## 二、数据获取核心逻辑

### 采集流程（单平台）

```python
BaseScraper.search(keyword, limit):
    if demo_mode:
        products = _fetch_demo(keyword, limit)   # 确定性生成器
    else:
        try: products = _fetch_real(keyword, limit)  # requests + BS4
        except: 回退 _fetch_demo() 并记录 error
    return ScrapingResult(platform, keyword, products, elapsed_ms, mode)
```

### 统一字段映射

各平台异构字段统一映射到 `Product`：

| 维度 | 京东 | 淘宝 | 拼多多 | → Product 字段 |
|---|---|---|---|---|
| 标题 | `.p-name em` | `title` | `goodsName` | `title` |
| 价格 | `.p-price i` | `view_price` | `goodsPrice` | `price` |
| 销量 | `.p-commit a` | `view_sales` | `sales` | `sales` |
| 店铺 | `.p-shop a` | `nick` | `mallName` | `shop_name` |
| 链接 | `item.jd.com/{sku}.html` | `item.taobao.com/item.htm?id=` | `yangkeduo.com/goods.html?goods_id=` | `url` |

### 真实采集的实现路径（生产环境）

三大平台均存在强反爬与登录态要求，真实采集需按以下路径实现：

- **京东**：搜索页 `search.jd.com/Search` 返回 SSR HTML，解析 `li.gl-item`。需 Cookie + 风控签名；价格由 AJAX 异步加载，建议 `playwright` 渲染。
- **淘宝/天猫**：搜索页数据在 `window.__INITIAL_DATA__` JSON 或 mtop API。需 Cookie 含 `_m_h5_tk` 并完成 mtop 签名。
- **拼多多**：Web 端入口受限，主要走移动端 API，需 `anti_content` 签名（前端 JS 生成），建议 App 抓包或 `playwright` 自动化。

代码中已保留 `_fetch_real` 骨架与解析注释（见 [jd.py](price_tracker/scrapers/jd.py)），填入有效 Cookie 即可启用。

### 清洗去重逻辑

1. **清洗**：去 emoji / 压缩连续空白 / trim。
2. **有效性校验**：标题与链接非空、价格在 (0, 999999]、销量 ≥0、评分 ∈ [0,5]。
3. **去重指纹**：`md5(platform + 归一化标题 + 价格)`，同指纹保留销量更高者。

### 性价比评分公式

```
score = ( 价格归一 × 0.45 + 销量归一(log压缩) × 0.30 + 评分归一 × 0.25 ) × 100
```
- 价格越低、销量越高、评分越高 → 分数越高
- 销量做 `log1p` 压缩，避免爆款主导

---

## 三、数据可视化方案

### 双端可视化

| 端 | 技术 | 输出 |
|---|---|---|
| CLI | matplotlib（Agg 后端，中文字体回退） | PNG 图片 + 终端表格 |
| Web | ECharts 5（CDN） | 交互式图表 |

### 图表清单（4 类）

1. **各平台价格对比** — 分组柱状图（最低/均价/最高），快速看出哪个平台更便宜。
2. **价格趋势** — 多平台折线图，基于 `data/history.json` 的历史快照；首次运行预置 14 天演示历史使趋势图即时可用。
3. **价格 vs 销量分布** — 对数横轴散点图，气泡大小 = 性价比评分，颜色 = 平台。
4. **价格最低 Top12** — 横向条形图，直观看最低价商品。

### Web 前端设计

- **风格**：深色数据情报终端（data intelligence terminal），深墨蓝底 + 平台色高亮。
- **交互**：输入关键词 → POST `/api/search` 现场运行脚本 → 返回 JSON → 前端渲染统计卡 / 推荐卡 / 图表 / 可排序表格。
- **初始化示例**：页面加载即调用 `/api/demo` 返回「蓝牙耳机」的完整数据示例与结果示例，无需操作即可看到效果。
- **可排序表格**：点击表头按任意列升降序，性价比列带进度条可视化。

---

## API 说明

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/` | 演示网页 |
| GET | `/api/demo` | 初始化示例（数据示例 + 结果示例） |
| POST | `/api/search` | 现场运行采集脚本，body: `{keyword, platforms, limit, top_n}` |
| GET | `/api/health` | 健康检查 |

## 数据示例

一次采集返回的 JSON 结构（节选）：

```json
{
  "keyword": "蓝牙耳机",
  "summary": {"total_products": 24, "price_min": 179.9, "price_max": 1913.3, "price_avg": 964.23, "price_gap_pct": 963.5},
  "products": [
    {"platform": "淘宝", "title": "罗技 蓝牙耳机 正品行货", "price": 179.9, "sales": 10333, "shop_rating": 4.95, "value_score": 92.9, "is_recommended": true, "price_rank": 1, "url": "https://item.taobao.com/item.htm?id=75424062"}
  ],
  "recommendations": [{"product": {...}, "score": 96.2, "reasons": ["价格排名前 2", "销量 31,300 人气爆款"]}],
  "platform_comparison": [{"platform": "淘宝", "min_price": 179.9, "avg_price": 856.3, "max_price": 1913.3, "avg_rating": 4.76}],
  "trend": [{"timestamp": "2026-06-28T09:00", "platforms": {"淘宝": 827.0, "拼多多": 1037.0, "京东": 930.0}, "overall_avg": 931.0}]
}
```

## 约束说明

- 受三大平台登录态与反爬策略限制，沙箱环境默认运行 **演示数据模式**，数据由确定性生成器产出，结构真实但非真实商品。
- 切换真实采集：`--real`（CLI）或 `{real: true}`（API），需在对应采集器 `_fetch_real` 中注入有效 Cookie。
- 演示模式下同一关键词结果稳定，便于验证趋势与对比逻辑。
