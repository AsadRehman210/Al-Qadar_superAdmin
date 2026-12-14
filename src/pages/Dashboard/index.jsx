import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { IoAdd } from "react-icons/io5";
import { showUserData } from "store/slices/uniqueSlice";
import { erpGet } from "api/erpClient";
import { erpUrls } from "global/config";
import { checkRoleAuth } from "global/helper";
import { alqadar_role_ids } from "global/alqadarRoles";
import Button from "components/Button";

// Super admin Dashboard — real platform numbers from GET /platform/dashboard.
const { add_admin_management, add_merchant_management, view_admin_management, view_merchant_management } = alqadar_role_ids;

const panel = "bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-6";
const fmt = (n) => Number(n || 0).toLocaleString();
const cap = (v) => (v ? String(v).charAt(0).toUpperCase() + String(v).slice(1) : v);
const day = (d) => (d ? String(d).slice(0, 10) : "—");

// Full class names (not `bg-${color}-50`) so Tailwind actually generates them.
const CARD_COLORS = {
  teal: { box: "border-teal-200 bg-teal-50 dark:border-teal-500/20 dark:bg-teal-500/10", num: "text-teal-700 dark:text-teal-300" },
  blue: { box: "border-blue-200 bg-blue-50 dark:border-blue-500/20 dark:bg-blue-500/10", num: "text-blue-700 dark:text-blue-300" },
  purple: { box: "border-purple-200 bg-purple-50 dark:border-purple-500/20 dark:bg-purple-500/10", num: "text-purple-700 dark:text-purple-300" },
  amber: { box: "border-amber-200 bg-amber-50 dark:border-amber-500/20 dark:bg-amber-500/10", num: "text-amber-700 dark:text-amber-300" },
};

const StatCard = ({ label, value, sub, color, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={!onClick}
    className={`text-left rounded-2xl border p-4 ${CARD_COLORS[color]?.box || ""} ${onClick ? "hover:shadow-md hover:-translate-y-0.5 transition cursor-pointer" : "cursor-default"}`}
  >
    <p className="text-xs text-slate-500 dark:text-white/60 mb-1">{label}</p>
    <p className={`text-2xl font-bold tabular-nums ${CARD_COLORS[color]?.num || ""}`}>{value}</p>
    {sub && <p className="text-xs text-slate-500 dark:text-white/50 mt-1">{sub}</p>}
  </button>
);

const monthLabel = (ym) => {
  const [y, m] = String(ym).split("-").map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, 1)).toLocaleDateString(undefined, { month: "short", timeZone: "UTC" });
};

// Small dependency-free bar chart: one column per month, stacked segments.
const BarTrend = ({ title, data, series, format = fmt, empty }) => {
  const totals = data.map((d) => series.reduce((s, x) => s + (Number(d[x.key]) || 0), 0));
  const max = Math.max(1, ...totals);
  const hasData = totals.some((v) => v > 0);
  return (
    <div className={panel}>
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
        <div className="flex gap-3 text-xs text-slate-500 dark:text-white/60">
          {series.map((x) => (
            <span key={x.key} className="inline-flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-sm ${x.color}`} />
              {x.label}
            </span>
          ))}
        </div>
      </div>
      {!hasData ? (
        <p className="h-44 flex items-center justify-center text-sm text-slate-400">{empty}</p>
      ) : (
        <div className="flex items-end gap-2 h-44">
          {data.map((d, i) => (
            <div key={d.month} className="flex-1 h-full flex flex-col items-center justify-end group">
              <span className="text-[10px] font-semibold text-slate-600 dark:text-white/70 mb-1 opacity-0 group-hover:opacity-100 tabular-nums">
                {totals[i] ? format(totals[i]) : ""}
              </span>
              <div
                className="w-full max-w-[28px] flex flex-col-reverse rounded-t-md overflow-hidden bg-slate-100 dark:bg-white/5"
                style={{ height: `${Math.max(2, (totals[i] / max) * 100)}%` }}
                title={series.map((x) => `${x.label}: ${format(d[x.key] || 0)}`).join("\n")}
              >
                {series.map((x) => (
                  <div key={x.key} className={x.color} style={{ height: totals[i] ? `${((Number(d[x.key]) || 0) / totals[i]) * 100}%` : 0 }} />
                ))}
              </div>
              <span className="text-[10px] text-slate-400 mt-1">{monthLabel(d.month)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const MoneyList = ({ title, rows }) => (
  <div className={panel}>
    <p className="text-xs text-slate-500 dark:text-white/60 mb-2">{title}</p>
    {rows?.length ? (
      rows.map((r) => (
        <div key={r.currency} className="mb-2 last:mb-0">
          <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {fmt(r.total)} {r.currency}
          </p>
          <p className="text-xs text-slate-500 dark:text-white/50">
            Admins {fmt(r.admin)} · Direct merchants {fmt(r.directMerchant)}
          </p>
        </div>
      ))
    ) : (
      <p className="text-2xl font-bold text-slate-400">0</p>
    )}
  </div>
);

const Dashboard = () => {
  const userData = useSelector(showUserData);
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    erpGet(erpUrls.platformDashboard).then((res) => {
      if (!alive) return;
      if (res?.success) setData(res.result);
      else setError(res?.message || "Could not load dashboard");
    });
    return () => {
      alive = false;
    };
  }, []);

  const canAdmins = checkRoleAuth(view_admin_management);
  const canMerchants = checkRoleAuth(view_merchant_management);
  const tenantLink = (row) =>
    row.role === "admin" ? (canAdmins ? `/admin-management/detail/${row.id}` : null) : canMerchants ? `/merchant-management/detail/${row.id}` : null;

  return (
    <div className="relative min-h-[60vh]">
      <div className="mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 dark:text-white">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, {userData?.name?.split(" ")[0] || "Super Admin"}</h1>
          <p className="text-mutedForeground">Platform-wide overview across every Admin and Merchant.</p>
        </div>
        <div className="flex gap-2">
          {checkRoleAuth(add_admin_management) && (
            <Button
              className="!w-auto !rounded-lg !h-11 !px-5 !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600 hover:!from-teal-600 hover:!to-teal-700"
              onClick={() => navigate("/admin-management/add")}
              type="button"
              title="Add Admin"
              icon={IoAdd}
              btn="primary"
              iconClass="h-4 w-4 text-white"
            />
          )}
          {checkRoleAuth(add_merchant_management) && (
            <Button
              className="!w-auto !rounded-lg !h-11 !px-5 !border !border-teal-500 !text-teal-600 dark:!text-teal-300 !bg-transparent"
              onClick={() => navigate("/merchant-management/add")}
              type="button"
              title="Add Merchant"
              icon={IoAdd}
              iconClass="h-4 w-4"
            />
          )}
        </div>
      </div>

      {error && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {!data && !error ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-100 dark:bg-white/10 animate-pulse" />
          ))}
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatCard
              label="Admins"
              value={fmt(data.admins.total)}
              sub={`${fmt(data.admins.active)} active`}
              color="teal"
              onClick={canAdmins ? () => navigate("/admin-management") : undefined}
            />
            <StatCard
              label="Merchants"
              value={fmt(data.merchants.total)}
              sub={`${fmt(data.merchants.active)} active · ${fmt(data.merchants.underAdmins)} under admins`}
              color="blue"
              onClick={canMerchants ? () => navigate("/merchant-management") : undefined}
            />
            <StatCard label="Superadmin's own merchants" value={fmt(data.merchants.direct)} color="purple" />
            <StatCard
              label="Setup pending"
              value={fmt(data.setupPending)}
              sub="Accounts that haven't finished first-login setup"
              color="amber"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
            <MoneyList title="Collected this month" rows={data.collected.thisMonth} />
            <MoneyList title="Collected this year" rows={data.collected.thisYear} />
            <div className={panel}>
              <p className="text-xs text-slate-500 dark:text-white/60 mb-2">Portal expiry</p>
              <p className="text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-300">{fmt(data.portals.expiringIn30Days)}</p>
              <p className="text-xs text-slate-500 dark:text-white/50 mb-2">expiring in the next 30 days</p>
              <p className="text-2xl font-bold tabular-nums text-red-600 dark:text-red-300">{fmt(data.portals.expired)}</p>
              <p className="text-xs text-slate-500 dark:text-white/50">
                expired or no expiry date — can&apos;t log in
                {data.portals.noExpiry ? ` (${fmt(data.portals.noExpiry)} with no date)` : ""}
              </p>
            </div>
          </div>

          {Array.isArray(data.trend) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
              <BarTrend
                title="New accounts (12 months)"
                data={data.trend.map((t) => ({ month: t.month, admins: t.newAdmins, merchants: t.newMerchants }))}
                series={[
                  { key: "admins", label: "Admins", color: "bg-teal-500" },
                  { key: "merchants", label: "Merchants", color: "bg-blue-500" },
                ]}
                empty="No new accounts in the last 12 months."
              />
              {(() => {
                const currencies = Array.from(new Set(data.trend.flatMap((t) => Object.keys(t.collected || {}))));
                const main = data.collected.thisYear?.[0]?.currency || currencies[0] || "SAR";
                return (
                  <BarTrend
                    title={`Collected per month (${main})`}
                    data={data.trend.map((t) => ({ month: t.month, amount: t.collected?.[main] || 0 }))}
                    series={[{ key: "amount", label: main, color: "bg-emerald-500" }]}
                    empty="No payments collected in the last 12 months."
                  />
                );
              })()}
            </div>
          )}

          <TenantTable
            title="Expired or expiring portals"
            rows={data.expiring}
            empty="No portal is expired or expires in the next 30 days."
            linkOf={tenantLink}
            navigate={navigate}
            columns={["Code", "Name", "Type", "Admin", "Expiry"]}
            cell={(r) => [r.code, r.name, r.role === "admin" ? "Admin" : "Merchant", r.role === "admin" ? "—" : r.adminName || "Superadmin", r.portalExpiryDate ? day(r.portalExpiryDate) : "Not set"]}
            expiry
          />

          <div className="grid grid-cols-1 2xl:grid-cols-2 gap-x-5">
            <TenantTable
              title="Recently created merchants"
              rows={data.recentMerchants}
              empty="No merchants yet."
              linkOf={tenantLink}
              navigate={navigate}
              viewAll={canMerchants ? "/merchant-management" : null}
              columns={["Code", "Name", "Admin", "Setup", "Status"]}
              cell={(r) => [r.code, r.name, r.adminName || "Superadmin", r.setupCompleted ? "Done" : "Pending", cap(r.status)]}
            />
            <TenantTable
              title="Recently created admins"
              rows={data.recentAdmins}
              empty="No admins yet."
              linkOf={tenantLink}
              navigate={navigate}
              viewAll={canAdmins ? "/admin-management" : null}
              columns={["Code", "Name", "Company", "Setup", "Status"]}
              cell={(r) => [r.code, r.name, r.companyName || "—", r.setupCompleted ? "Done" : "Pending", cap(r.status)]}
            />
          </div>
        </>
      ) : null}
    </div>
  );
};

const TenantTable = ({ title, rows, empty, linkOf, navigate, viewAll, columns, cell, expiry }) => {
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className={`${panel} !p-7 mb-6`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
        {viewAll && (
          <button type="button" onClick={() => navigate(viewAll)} className="text-sm text-teal-600 dark:text-teal-400 hover:underline font-medium">
            View all
          </button>
        )}
      </div>
      {rows?.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500 dark:text-white/40 border-b border-slate-100 dark:border-white/10">
                {columns.map((c) => (
                  <th key={c} className="px-3 py-3 whitespace-nowrap">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const link = linkOf(r);
                const values = cell(r);
                // No date = no access (same as the login gate), so it reads as expired.
                const expired = expiry && (!r.portalExpiryDate || day(r.portalExpiryDate) < today);
                return (
                  <tr
                    key={r.id}
                    onClick={link ? () => navigate(link) : undefined}
                    className={`border-b border-slate-50 dark:border-white/5 ${link ? "hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer" : ""}`}
                  >
                    {values.map((v, i) => (
                      <td
                        key={i}
                        className={`px-3 py-3 ${i === 1 ? "min-w-[9rem] " : "whitespace-nowrap "}${i === 0 ? "font-mono text-xs text-slate-500" : i === 1 ? "font-medium text-slate-900 dark:text-white" : "text-slate-500 dark:text-white/60"} ${
                          expiry && i === values.length - 1 ? (expired ? "!text-red-600 font-semibold" : "!text-amber-600 font-semibold") : ""
                        }`}
                      >
                        {v || "—"}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-slate-500 dark:text-white/50">{empty}</p>
      )}
    </div>
  );
};

export default Dashboard;
