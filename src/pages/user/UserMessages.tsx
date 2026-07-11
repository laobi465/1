import { useState } from "react";
import { Megaphone, Bell, ShoppingCart } from "lucide-react";
import { contentService } from "../../services/content";
import { fromNow } from "../../lib/format";
import { EmptyState } from "../../components/ui/EmptyState";
import { Tabs } from "../../components/ui/Tabs";
import type { Notice } from "../../types";

export function UserMessages() {
  const [tab, setTab] = useState("all");
  const all = contentService.notices();
  const list =
    tab === "all"
      ? all
      : tab === "system"
      ? all.filter((n) => n.type === "system")
      : all.filter((n) => n.type !== "system");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-xl font-semibold text-ink-900">消息中心</h1>
        <p className="text-xs text-ink-500 mt-1">平台公告与订单消息</p>
      </div>

      <Tabs
        items={[
          { key: "all", label: "全部" },
          { key: "system", label: "系统" },
          { key: "order", label: "订单" },
        ]}
        active={tab}
        onChange={setTab}
      />

      {list.length === 0 ? (
        <EmptyState
          icon={<Bell size={40} strokeWidth={1.2} />}
          title="暂无消息"
          hint="平台公告与订单消息将显示在此处"
        />
      ) : (
        <div className="space-y-3">
          {list.map((n) => (
            <MessageCard key={n.id} notice={n} />
          ))}
        </div>
      )}
    </div>
  );
}

function MessageCard({ notice }: { notice: Notice }) {
  const isSystem = notice.type === "system";
  return (
    <div className="card p-4">
      <div className="flex items-start gap-3">
        <div
          className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${
            isSystem ? "bg-brand-50 text-brand-600" : "bg-gold-50 text-gold-500"
          }`}
        >
          {isSystem ? <Megaphone size={16} /> : <ShoppingCart size={16} />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-medium text-ink-800">{notice.title}</h3>
            <span className="text-xs text-ink-400 shrink-0">{fromNow(notice.createdAt)}</span>
          </div>
          <p className="text-sm text-ink-600 mt-1 leading-relaxed">{notice.content}</p>
        </div>
      </div>
    </div>
  );
}
