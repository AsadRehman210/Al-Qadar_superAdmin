import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { showUserData } from "store/slices/uniqueSlice";
import { FAKE_ADMINS } from "pages/AdminManagement/adminFakeData";
import { FAKE_MERCHANTS } from "pages/MerchantManagement/merchantFakeData";
import Button from "components/Button";
import { IoAdd } from "react-icons/io5";

const Dashboard = () => {
  const userData = useSelector(showUserData);
  const navigate = useNavigate();
  const fmt = (n) => n.toLocaleString();

  const totalAdmins = FAKE_ADMINS.length;
  const totalMerchants = FAKE_MERCHANTS.length;
  const activeMerchants = FAKE_MERCHANTS.filter((m) => m.status === "Active").length;
  const directMerchants = FAKE_MERCHANTS.filter((m) => !m.adminId).length;
  const monthlyRevenue = FAKE_MERCHANTS.reduce((s, m) => s + (m.monthlyRevenue || 0), 0);
  const adminMonthly = FAKE_ADMINS.filter((a) => a.paymentPlan === "Monthly").reduce((s, a) => s + a.planAmount, 0);
  const adminYearly = FAKE_ADMINS.filter((a) => a.paymentPlan === "Yearly").reduce((s, a) => s + a.planAmount, 0);

  const recentMerchants = [...FAKE_MERCHANTS]
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 5);

  return (
    <div className="relative min-h-[60vh]">
      <div className="mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 dark:text-white">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, {userData?.name?.split(" ")[0] || "Super Admin"}</h1>
          <p className="text-mutedForeground">Platform-wide overview across every Admin and Merchant.</p>
        </div>
        <div className="flex gap-2">
          <Button
            className="!w-auto !rounded-lg !h-11 !px-5 !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600 hover:!from-teal-600 hover:!to-teal-700"
            onClick={() => navigate("/admin-management/add")}
            type="button"
            title="Add Admin"
            icon={IoAdd}
            btn="primary"
            iconClass="h-4 w-4 text-white"
          />
          <Button
            className="!w-auto !rounded-lg !h-11 !px-5 !border !border-teal-500 !text-teal-600 dark:!text-teal-300 !bg-transparent"
            onClick={() => navigate("/merchant-management/add")}
            type="button"
            title="Add Merchant"
            icon={IoAdd}
            iconClass="h-4 w-4"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Admins", val: totalAdmins, color: "teal" },
          { label: "Total Merchants", val: totalMerchants, color: "blue" },
          { label: "Active Merchants", val: activeMerchants, color: "emerald" },
          { label: "Superadmin's Own Merchants", val: directMerchants, color: "purple" },
        ].map(({ label, val, color }) => (
          <div key={label} className={`rounded-2xl border border-${color}-200 dark:border-${color}-500/20 bg-${color}-50/50 dark:bg-${color}-500/10 p-4`}>
            <p className="text-xs text-slate-500 dark:text-white/60 mb-1">{label}</p>
            <p className={`text-2xl font-bold tabular-nums text-${color}-700 dark:text-${color}-300`}>{val}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
        <div className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-6">
          <p className="text-xs text-slate-500 dark:text-white/60 mb-1">Merchant monthly revenue</p>
          <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{fmt(monthlyRevenue)} SAR</p>
        </div>
        <div className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-6">
          <p className="text-xs text-slate-500 dark:text-white/60 mb-1">Admin subscriptions — Monthly</p>
          <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{fmt(adminMonthly)} SAR</p>
        </div>
        <div className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-6">
          <p className="text-xs text-slate-500 dark:text-white/60 mb-1">Admin subscriptions — Yearly</p>
          <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{fmt(adminYearly)} SAR</p>
        </div>
      </div>

      <div className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-7">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Recently created merchants</h3>
          <button
            type="button"
            onClick={() => navigate("/merchant-management")}
            className="text-sm text-teal-600 dark:text-teal-400 hover:underline font-medium"
          >
            View all
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500 dark:text-white/40 border-b border-slate-100 dark:border-white/10">
                <th className="px-2 py-3">Code</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Admin</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentMerchants.map((m) => (
                <tr
                  key={m.id}
                  onClick={() => navigate(`/merchant-management/detail/${m.id}`)}
                  className="border-b border-slate-50 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                >
                  <td className="px-2 py-3 font-mono text-xs text-slate-500">{m.merchantCode}</td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{m.name}</td>
                  <td className="px-4 py-3 text-slate-500">{m.adminId ? m.adminName : "Superadmin"}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${m.status === "Active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
