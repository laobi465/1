import { BackendLayout, RequireAuth } from "./BackendLayout";
import { adminNav } from "../../config/adminNav";
import { useAuthStore } from "../../store/authStore";

export function AdminLayout() {
  const { admin } = useAuthStore();
  return (
    <RequireAuth role="admin">
      <BackendLayout
        groups={adminNav}
        brand="管理控制台"
        brandEn="ADMIN CONSOLE"
        homePath="/admin"
        publicPath="/"
        publicLabel="返回官网"
        requireRole="admin"
        profileName={admin?.name || "管理员"}
        profileAccount={admin?.account || ""}
        profileSub={admin ? `角色:${roleLabel(admin.role)}` : undefined}
        bannerTone="bg-brand-500"
      />
    </RequireAuth>
  );
}

function roleLabel(r: string) {
  const map: Record<string, string> = { super: "超级管理员", finance: "财务专员", audit: "审核专员", operation: "运营专员", support: "客服专员" };
  return map[r] || r;
}
