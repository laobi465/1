import { useEffect, useMemo, useState } from 'react';
import {
  Database,
  ShieldCheck,
  Globe2,
  Gauge,
  Network,
  Layers,
} from 'lucide-react';
import { Header } from '@/components/Header';
import { StatCard } from '@/components/StatCard';
import { TunnelCard } from '@/components/TunnelCard';
import { FilterBar, type PureFilter, type SortKey } from '@/components/FilterBar';
import { ProxyTable } from '@/components/ProxyTable';
import { useProxySocket } from '@/hooks/useProxySocket';
import { triggerRefresh } from '@/lib/api';
import { countryFlag } from '@/lib/utils';
import type { Protocol } from '@/types';

export default function Dashboard() {
  const { stats, progress, proxies, connected } = useProxySocket();

  const [protocol, setProtocol] = useState<Protocol | 'all'>('all');
  const [pure, setPure] = useState<PureFilter>('all');
  const [sort, setSort] = useState<SortKey>('latency');
  const [query, setQuery] = useState('');
  const [now, setNow] = useState(Date.now());
  const [refreshing, setRefreshing] = useState(false);

  // tick once a second for countdowns / relative times
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const filtered = useMemo(() => {
    let arr = proxies;
    if (protocol !== 'all') arr = arr.filter((p) => p.protocol === protocol);
    if (pure === 'pure') arr = arr.filter((p) => p.pure);
    else if (pure === 'any') arr = arr.filter((p) => !p.leaksRealIp);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      arr = arr.filter(
        (p) =>
          p.ip.includes(q) ||
          String(p.port).includes(q) ||
          (p.countryCode || '').toLowerCase().includes(q) ||
          (p.isp || '').toLowerCase().includes(q),
      );
    }
    arr = [...arr].sort((a, b) =>
      sort === 'latency' ? a.latency - b.latency : b.validatedAt - a.validatedAt,
    );
    return arr;
  }, [proxies, protocol, pure, query, sort]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await triggerRefresh();
    } catch {
      // ignore — websocket will still reflect state
    } finally {
      setTimeout(() => setRefreshing(false), 800);
    }
  };

  const byProto = stats?.byProtocol ?? {};
  const countries = stats?.byCountry ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <Header
        stats={stats}
        progress={progress}
        connected={connected}
        onRefresh={onRefresh}
        refreshing={refreshing || !!stats?.refreshing}
        now={now}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={Database}
          label="代理池总数"
          value={stats?.total ?? 0}
          hint="已校验存活的代理"
          accent="emerald"
        />
        <StatCard
          icon={ShieldCheck}
          label="纯净 IP"
          value={stats?.pure ?? 0}
          hint="未被标记为代理/机房"
          accent="cyan"
        />
        <StatCard
          icon={Gauge}
          label="平均延迟"
          value={stats?.avgLatency ? `${stats.avgLatency}ms` : '--'}
          hint="基于存活代理"
          accent="violet"
        />
        <StatCard
          icon={Globe2}
          label="覆盖国家"
          value={countries.length}
          hint={`匿名代理 ${stats?.anonymous ?? 0}`}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TunnelCard poolSize={stats?.total ?? 0} />
        </div>
        <div className="space-y-4">
          <ProtocolBreakdown byProtocol={byProto} total={stats?.total ?? 0} />
          <CountryBreakdown countries={countries} />
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Layers className="h-4 w-4 text-emerald-400" /> 代理池明细
            <span className="text-xs font-normal text-slate-500">
              （实时更新 · 共 {filtered.length} 条）
            </span>
          </h2>
        </div>
        <FilterBar
          protocol={protocol}
          setProtocol={setProtocol}
          pure={pure}
          setPure={setPure}
          sort={sort}
          setSort={setSort}
          query={query}
          setQuery={setQuery}
        />
        <ProxyTable proxies={filtered} />
      </section>

      <footer className="pt-2 text-center text-[11px] text-slate-600">
        数据来源 github.com/proxifly/free-proxy-list · 仅供学习研究，请遵守当地法律法规
      </footer>
    </div>
  );
}

function ProtocolBreakdown({
  byProtocol,
  total,
}: {
  byProtocol: Record<string, number>;
  total: number;
}) {
  const order = ['http', 'https', 'socks4', 'socks5'];
  const colors: Record<string, string> = {
    http: 'bg-sky-400',
    https: 'bg-emerald-400',
    socks4: 'bg-amber-400',
    socks5: 'bg-violet-400',
  };
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <Network className="h-3.5 w-3.5" /> 协议分布
      </h3>
      <div className="space-y-2.5">
        {order.map((k) => {
          const v = byProtocol[k] || 0;
          const pct = total > 0 ? Math.round((v / total) * 100) : 0;
          return (
            <div key={k}>
              <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                <span className="uppercase">{k}</span>
                <span className="tabular-nums text-slate-300">{v}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full ${colors[k]}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CountryBreakdown({
  countries,
}: {
  countries: Array<{ country: string; count: number }>;
}) {
  const top = countries.slice(0, 8);
  const max = top[0]?.count || 1;
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <Globe2 className="h-3.5 w-3.5" /> 国家 / 地区 Top
      </h3>
      {top.length === 0 ? (
        <p className="text-xs text-slate-500">暂无数据</p>
      ) : (
        <div className="space-y-1.5">
          {top.map((c) => (
            <div key={c.country} className="flex items-center gap-2 text-[11px]">
              <span className="w-6">{countryFlag(c.country)}</span>
              <span className="w-8 text-slate-400">{c.country}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                  style={{ width: `${(c.count / max) * 100}%` }}
                />
              </div>
              <span className="w-8 text-right tabular-nums text-slate-300">{c.count}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
