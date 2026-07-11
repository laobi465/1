import { useState } from "react";
import { Link } from "react-router-dom";
import { Trophy, Crown, Medal, Award, TrendingUp, ArrowRight, Store } from "lucide-react";
import { merchantService } from "../../services/merchant";
import { money, compact } from "../../lib/format";
import { Tabs } from "../../components/ui/Tabs";
import { PageHeader } from "../../components/ui/PageHeader";
import { Badge } from "../../components/ui/Badge";

export function Rankings() {
  const [period, setPeriod] = useState<"week" | "month">("month");
  const rankings = merchantService.rankings(period).slice(0, 50);

  return (
    <div className="container max-w-7xl py-8">
      <PageHeader
        title="商家售出排名"
        subtitle="按销售额实时排名,优选优质商户,数据每日更新"
        breadcrumb={<Link to="/" className="link">首页</Link>}
        actions={
          <Tabs
            items={[
              { key: "week", label: "本周榜" },
              { key: "month", label: "本月榜" },
            ]}
            active={period}
            onChange={(k) => setPeriod(k as "week" | "month")}
            className="border-0"
          />
        }
      />

      {/* 榜单概览 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <SummaryCard label="上榜商户" value={rankings.length} unit="家" icon={<Store size={16} />} />
        <SummaryCard
          label="榜单总销售额"
          value={compact(rankings.reduce((s, r) => s + r.amount, 0))}
          unit="元"
          icon={<Trophy size={16} />}
          tone="gold"
        />
        <SummaryCard
          label="榜单总销量"
          value={compact(rankings.reduce((s, r) => s + r.sales, 0))}
          unit="单"
          icon={<TrendingUp size={16} />}
        />
        <SummaryCard
          label="榜首销售额"
          value={rankings[0] ? money(rankings[0].amount, false) : "-"}
          unit="元"
          icon={<Crown size={16} />}
          tone="gold"
        />
      </div>

      {/* 完整榜单 */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-ink-200 bg-ink-50/60 flex items-center gap-2">
          <Trophy size={16} className="text-gold-500" />
          <span className="font-serif font-semibold text-ink-800">
            {period === "week" ? "本周" : "本月"}销售榜单 · TOP {rankings.length}
          </span>
        </div>
        <table className="table-base">
          <thead>
            <tr>
              <th className="w-16 text-center">排名</th>
              <th>商户</th>
              <th className="text-right">销售额</th>
              <th className="text-right">销量</th>
              <th className="text-center hidden md:table-cell">评分</th>
              <th className="text-center hidden md:table-cell">等级</th>
              <th className="text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {rankings.map((r) => (
              <tr key={r.merchant.id}>
                <td className="text-center">
                  <RankBadge rank={r.rank} />
                </td>
                <td>
                  <Link to={`/shop/${r.merchant.code}`} className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded bg-brand-50 flex items-center justify-center text-brand-600 font-serif font-bold text-sm shrink-0">
                      {r.merchant.name.slice(0, 1)}
                    </div>
                    <div>
                      <div className="font-medium text-ink-800 hover:text-brand-600">{r.merchant.name}</div>
                      <div className="text-xs text-ink-400">
                        {r.merchant.type === "enterprise" ? "企业商户" : "个人商户"} · {r.merchant.code}
                      </div>
                    </div>
                  </Link>
                </td>
                <td className="text-right font-mono tabular text-ink-900 font-medium">{money(r.amount)}</td>
                <td className="text-right font-mono tabular text-ink-600">{compact(r.sales)} 单</td>
                <td className="text-center hidden md:table-cell">
                  <span className="inline-flex items-center gap-1 text-gold-500 font-mono text-sm font-medium">
                    <TrendingUp size={12} /> {r.rating.toFixed(1)}
                  </span>
                </td>
                <td className="text-center hidden md:table-cell">
                  <Badge tone="gold">LV{r.merchant.level}</Badge>
                </td>
                <td className="text-right">
                  <Link to={`/shop/${r.merchant.code}`} className="link text-xs inline-flex items-center gap-0.5">
                    进店 <ArrowRight size={12} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-ink-400 mt-4 text-center">
        排名依据商户销售额自动计算,榜单数据仅供参考,不代表对商品质量的承诺。
      </p>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  unit,
  icon,
  tone = "brand",
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  icon?: React.ReactNode;
  tone?: "brand" | "gold";
}) {
  return (
    <div className="card p-4">
      <div className={`mb-2 ${tone === "gold" ? "text-gold-500" : "text-brand-500"}`}>{icon}</div>
      <div className="font-mono text-xl font-bold text-ink-900 tabular">
        {value}
        {unit && <span className="text-xs text-ink-400 ml-1 font-sans font-normal">{unit}</span>}
      </div>
      <div className="text-xs text-ink-500 mt-0.5">{label}</div>
    </div>
  );
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1)
    return (
      <span className="inline-flex w-7 h-7 rounded-full bg-gold-400 text-white items-center justify-center">
        <Crown size={14} />
      </span>
    );
  if (rank === 2)
    return (
      <span className="inline-flex w-7 h-7 rounded-full bg-ink-300 text-white items-center justify-center">
        <Medal size={14} />
      </span>
    );
  if (rank === 3)
    return (
      <span className="inline-flex w-7 h-7 rounded-full bg-gold-600 text-white items-center justify-center">
        <Award size={14} />
      </span>
    );
  return <span className="font-mono text-sm text-ink-500 tabular">{rank}</span>;
}
