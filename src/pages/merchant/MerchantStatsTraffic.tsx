import { Link } from "react-router-dom";
import { Users, Eye, Target, LogOut, AlertTriangle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { num, pct } from "../../lib/format";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatCard } from "../../components/ui/StatCard";
import { LineChart, Progress } from "../../components/ui/Chart";
import { Badge } from "../../components/ui/Badge";

export function MerchantStatsTraffic() {
  const { merchant } = useAuthStore();

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <AlertTriangle size={36} className="text-warning mb-3" />
        <p className="text-sm text-ink-600">请先完成商户入驻</p>
        <Link to="/onboarding" className="btn-primary mt-4">前往入驻</Link>
      </div>
    );
  }

  // 模拟流量数据(基于商户等级与销量生成稳定数值)
  const base = Math.max(20, merchant.totalSales * 3 + merchant.level * 50);
  const visitors = Math.round(base + 120);
  const pv = Math.round(visitors * 2.6);
  const conversion = +(Math.min(15, (merchant.totalSales / Math.max(1, visitors)) * 100 + 2.5)).toFixed(1);
  const bounceRate = +(65 - merchant.level * 2 - Math.random() * 5).toFixed(1);

  const trend: { label: string; value: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const v = Math.round(visitors * (0.7 + Math.random() * 0.6));
    trend.push({ label: `${d.getMonth() + 1}/${d.getDate()}`, value: v });
  }

  const sources = [
    { name: "直接访问", value: 38, color: "#1E5AA8" },
    { name: "搜索引擎", value: 27, color: "#C8A24B" },
    { name: "外部链接", value: 21, color: "#0F766E" },
    { name: "社交媒体", value: 14, color: "#9F1239" },
  ];

  return (
    <div>
      <PageHeader title="流量统计" subtitle="访客、浏览量与流量来源分析" />

      <div className="flex items-center gap-2 mb-4">
        <Badge tone="warning">模拟数据</Badge>
        <span className="text-xs text-ink-400">当前为演示流量数据,接入埋点后将展示真实统计</span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="访客数(UV)" value={num(visitors)} hint="近 7 日独立访客" icon={<Users size={20} />} tone="brand" />
        <StatCard title="浏览量(PV)" value={num(pv)} hint="近 7 日页面浏览" icon={<Eye size={20} />} tone="success" />
        <StatCard title="转化率" value={pct(conversion)} hint="下单/访客" icon={<Target size={20} />} tone="gold" />
        <StatCard title="跳出率" value={pct(bounceRate)} hint="单页离开占比" icon={<LogOut size={20} />} tone="warning" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-5">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title text-base">近 7 日访客趋势</h3>
            <span className="text-xs text-ink-400">UV</span>
          </div>
          <LineChart data={trend} height={240} color="#0F766E" />
        </div>

        <div className="card p-5">
          <h3 className="section-title text-base mb-4">流量来源</h3>
          <div className="space-y-4">
            {sources.map((s) => (
              <div key={s.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-ink-700">{s.name}</span>
                  <span className="font-mono text-xs text-ink-500 tabular">{s.value}%</span>
                </div>
                <Progress value={s.value} color={s.color} />
              </div>
            ))}
          </div>
          <div className="divider my-4" />
          <div className="text-xs text-ink-400 leading-relaxed">
            流量来源占比反映各渠道引流能力,可针对性优化推广策略。
          </div>
        </div>
      </div>
    </div>
  );
}
