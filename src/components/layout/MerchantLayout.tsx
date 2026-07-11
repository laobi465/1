import { BackendLayout, RequireAuth } from "./BackendLayout";
import { merchantNav } from "../../config/merchantNav";
import { useAuthStore } from "../../store/authStore";

export function MerchantLayout() {
  const { user, merchant } = useAuthStore();
  return (
    <RequireAuth role="merchant">
      <BackendLayout
        groups={merchantNav}
        brand={merchant?.name || "商户后台"}
        brandEn="MERCHANT CONSOLE"
        homePath="/merchant"
        publicPath={`/shop/${merchant?.code || ""}`}
        publicLabel="查看店铺"
        requireRole="merchant"
        profileName={user?.nickname || "商户"}
        profileAccount={user?.account || ""}
        profileSub={merchant ? `等级 LV${merchant.level} · 信誉 ${merchant.creditScore}` : undefined}
        bannerTone="bg-gold-400"
      />
    </RequireAuth>
  );
}
