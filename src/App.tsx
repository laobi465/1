import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useAuthStore } from "./store/authStore";
import { useVersionStore } from "./store/versionStore";
import { ToastContainer } from "./components/ui/Toast";
import { seed } from "./services/seed";

import { PublicLayout } from "./components/layout/PublicLayout";
import { MerchantLayout } from "./components/layout/MerchantLayout";
import { AdminLayout } from "./components/layout/AdminLayout";

// 公共页
import { Home } from "./pages/public/Home";
import { Rankings } from "./pages/public/Rankings";
import { Categories } from "./pages/public/Categories";
import { DocPage } from "./pages/public/DocPage";
import { Login } from "./pages/public/Login";
import { Register } from "./pages/public/Register";
import { Forgot } from "./pages/public/Forgot";
import { Onboarding } from "./pages/public/Onboarding";
import { OrderQuery } from "./pages/public/OrderQuery";
import { Pay } from "./pages/public/Pay";
import { PayReturn } from "./pages/public/PayReturn";
import { NotFound } from "./pages/public/NotFound";

// 商家店铺
import { ShopHome } from "./pages/shop/ShopHome";
import { ShopProduct } from "./pages/shop/ShopProduct";
import { ShopPresale } from "./pages/shop/ShopPresale";
import { ShopReviews } from "./pages/shop/ShopReviews";

// 用户中心
import { UserLayout } from "./pages/user/UserLayout";
import { UserHome } from "./pages/user/UserHome";
import { UserOrders } from "./pages/user/UserOrders";
import { UserOrderDetail } from "./pages/user/UserOrderDetail";
import { UserFavorites } from "./pages/user/UserFavorites";
import { UserMessages } from "./pages/user/UserMessages";
import { UserProfile } from "./pages/user/UserProfile";

// 商户后台
import { MerchantDashboard } from "./pages/merchant/MerchantDashboard";
import { MerchantProducts } from "./pages/merchant/MerchantProducts";
import { MerchantProductEdit } from "./pages/merchant/MerchantProductEdit";
import { MerchantCategories } from "./pages/merchant/MerchantCategories";
import { MerchantCards } from "./pages/merchant/MerchantCards";
import { MerchantCardsImport } from "./pages/merchant/MerchantCardsImport";
import { MerchantPresale } from "./pages/merchant/MerchantPresale";
import { MerchantPresaleNew } from "./pages/merchant/MerchantPresaleNew";
import { MerchantOrders } from "./pages/merchant/MerchantOrders";
import { MerchantOrderDetail } from "./pages/merchant/MerchantOrderDetail";
import { MerchantAfterSale } from "./pages/merchant/MerchantAfterSale";
import { MerchantFinance } from "./pages/merchant/MerchantFinance";
import { MerchantIncome } from "./pages/merchant/MerchantIncome";
import { MerchantWithdraw } from "./pages/merchant/MerchantWithdraw";
import { MerchantWithdrawRecords } from "./pages/merchant/MerchantWithdrawRecords";
import { MerchantStore } from "./pages/merchant/MerchantStore";
import { MerchantStoreDecorate } from "./pages/merchant/MerchantStoreDecorate";
import { MerchantStorePath } from "./pages/merchant/MerchantStorePath";
import { MerchantStatsSales } from "./pages/merchant/MerchantStatsSales";
import { MerchantStatsTraffic } from "./pages/merchant/MerchantStatsTraffic";
import { MerchantAccount } from "./pages/merchant/MerchantAccount";
import { MerchantAccountSecurity } from "./pages/merchant/MerchantAccountSecurity";
import { MerchantAccountApi } from "./pages/merchant/MerchantAccountApi";

// 管理员后台
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminRouter } from "./pages/admin/AdminRouter";
import { AdminMerchantsAudit } from "./pages/admin/AdminMerchantsAudit";
import { AdminWithdraw } from "./pages/admin/AdminWithdraw";
import { AdminYiPayConfig } from "./pages/admin/AdminYiPayConfig";
import { AdminUserDetail } from "./pages/admin/AdminUserDetail";
import { AdminMerchantDetail } from "./pages/admin/AdminMerchantDetail";
import { AdminOrderDetail } from "./pages/admin/AdminOrderDetail";

export default function App() {
  const init = useAuthStore((s) => s.init);
  const startPolling = useVersionStore((s) => s.startPolling);

  useEffect(() => {
    seed();
    init();
    // 启动 GitHub 版本更新轮询(每 1 分钟)
    startPolling();
  }, [init, startPolling]);

  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        {/* 公共/官网 */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/rankings" element={<Rankings />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/docs/:slug" element={<DocPage />} />
          <Route path="/query" element={<OrderQuery />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/pay/:orderId" element={<Pay />} />
        <Route path="/pay/return" element={<PayReturn />} />

        {/* 商家店铺(路径生成) */}
        <Route path="/shop/:merchantCode" element={<ShopHome />} />
        <Route path="/shop/:merchantCode/product/:productId" element={<ShopProduct />} />
        <Route path="/shop/:merchantCode/presale" element={<ShopPresale />} />
        <Route path="/shop/:merchantCode/reviews" element={<ShopReviews />} />

        {/* 用户中心 */}
        <Route element={<UserLayout />}>
          <Route path="/user" element={<UserHome />} />
          <Route path="/user/orders" element={<UserOrders />} />
          <Route path="/user/orders/:orderId" element={<UserOrderDetail />} />
          <Route path="/user/favorites" element={<UserFavorites />} />
          <Route path="/user/messages" element={<UserMessages />} />
          <Route path="/user/profile" element={<UserProfile />} />
        </Route>

        {/* 商户后台 */}
        <Route element={<MerchantLayout />}>
          <Route path="/merchant" element={<MerchantDashboard />} />
          <Route path="/merchant/products" element={<MerchantProducts />} />
          <Route path="/merchant/products/new" element={<MerchantProductEdit />} />
          <Route path="/merchant/products/:id/edit" element={<MerchantProductEdit />} />
          <Route path="/merchant/categories" element={<MerchantCategories />} />
          <Route path="/merchant/cards" element={<MerchantCards />} />
          <Route path="/merchant/cards/import" element={<MerchantCardsImport />} />
          <Route path="/merchant/presale" element={<MerchantPresale />} />
          <Route path="/merchant/presale/new" element={<MerchantPresaleNew />} />
          <Route path="/merchant/orders" element={<MerchantOrders />} />
          <Route path="/merchant/orders/:id" element={<MerchantOrderDetail />} />
          <Route path="/merchant/orders/after-sale" element={<MerchantAfterSale />} />
          <Route path="/merchant/finance" element={<MerchantFinance />} />
          <Route path="/merchant/finance/income" element={<MerchantIncome />} />
          <Route path="/merchant/finance/withdraw" element={<MerchantWithdraw />} />
          <Route path="/merchant/finance/withdraw/records" element={<MerchantWithdrawRecords />} />
          <Route path="/merchant/store" element={<MerchantStore />} />
          <Route path="/merchant/store/decorate" element={<MerchantStoreDecorate />} />
          <Route path="/merchant/store/path" element={<MerchantStorePath />} />
          <Route path="/merchant/stats/sales" element={<MerchantStatsSales />} />
          <Route path="/merchant/stats/traffic" element={<MerchantStatsTraffic />} />
          <Route path="/merchant/account" element={<MerchantAccount />} />
          <Route path="/merchant/account/security" element={<MerchantAccountSecurity />} />
          <Route path="/merchant/account/api" element={<MerchantAccountApi />} />
        </Route>

        {/* 管理员后台 113 项 */}
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/merchants/audit" element={<AdminMerchantsAudit />} />
          <Route path="/admin/finance/withdraw" element={<AdminWithdraw />} />
          <Route path="/admin/payment/yipay" element={<AdminYiPayConfig />} />
          <Route path="/admin/users/:id" element={<AdminUserDetail />} />
          <Route path="/admin/merchants/:id" element={<AdminMerchantDetail />} />
          <Route path="/admin/orders/:id" element={<AdminOrderDetail />} />
          {/* 其余 100+ 页面统一路由 */}
          <Route path="/admin/*" element={<AdminRouter />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
