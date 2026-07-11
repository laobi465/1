import { useMemo } from "react";
import { useLocation, Link } from "react-router-dom";
import { adminNav } from "../../config/adminNav";
import { GenericAdminPage } from "./GenericAdminPage";
import { PageHeader } from "../../components/ui/PageHeader";
import { EmptyState } from "../../components/ui/EmptyState";

/** 扁平化所有导航项,按路径查找标签 */
function useNavMatch() {
  const { pathname } = useLocation();
  return useMemo(() => {
    const items = adminNav.flatMap((g) => g.items.map((it) => ({ ...it, group: g.label })));
    // 精确匹配优先;否则取前缀匹配最长的项
    const exact = items.find((it) => it.path === pathname);
    if (exact) return exact;
    const prefix = items
      .filter((it) => it.path !== "/admin" && pathname.startsWith(it.path))
      .sort((a, b) => b.path.length - a.path.length)[0];
    return prefix || null;
  }, [pathname]);
}

export function AdminRouter() {
  const { pathname } = useLocation();
  const match = useNavMatch();

  if (!match) {
    return (
      <div>
        <PageHeader title="页面未找到" subtitle="管理控制台" breadcrumb={<Link to="/admin" className="link">返回工作台</Link>} />
        <div className="card">
          <EmptyState
            title="未找到对应的管理页面"
            hint={`路径 ${pathname} 不在 113 项管理功能范围内`}
            action={<Link to="/admin" className="btn-primary">返回数据概览</Link>}
          />
        </div>
      </div>
    );
  }

  return <GenericAdminPage key={pathname} path={match.path} label={match.label} module={match.group} />;
}
