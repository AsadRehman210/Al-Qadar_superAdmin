import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { FAKE_REPORTS, computeTrialBalance, FAKE_BUDGETS, FAKE_ACTUALS } from "../financeFakeData";
import FinancePage from "../FinancePage";

const TAB = "min-w-[120px] whitespace-nowrap cursor-pointer py-3 px-4 rounded-lg h-11 flex justify-center items-center font-medium text-sm text-slate-500 dark:text-white/70 transition-all outline-none data-[selected]:bg-[var(--color-btnPrimary)] data-[selected]:text-white data-[selected]:font-semibold hover:bg-teal-500/10 dark:hover:bg-teal-500/20";

const fmt = (n) => (parseFloat(n) || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });
const fmtC = (n) => { const v = parseFloat(n) || 0; return `${v >= 0 ? "" : "-"}${Math.abs(v).toLocaleString(undefined, { minimumFractionDigits: 2 })}`; };

const MONTHS = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
const MONTH_LABELS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const FinancialReports = () => {
  const { t } = useTranslation();
  const today = new Date().toISOString().slice(0, 10);
  const firstOfYear = today.slice(0, 4) + "-01-01";

  const [fromDate, setFromDate] = useState(firstOfYear);
  const [toDate, setToDate]     = useState(today);

  const { pl, balanceSheet, cashFlow } = FAKE_REPORTS;

  const trialBalance = useMemo(() => computeTrialBalance(fromDate, toDate), [fromDate, toDate]);
  const tbTotalDebit  = useMemo(() => trialBalance.reduce((s, r) => s + r.debit, 0),  [trialBalance]);
  const tbTotalCredit = useMemo(() => trialBalance.reduce((s, r) => s + r.credit, 0), [trialBalance]);

  const cashFlowTotal = (section) =>
    (cashFlow[section] || []).reduce((s, i) => s + i.amount, 0);

  const budget = FAKE_BUDGETS[0];
  const actuals = FAKE_ACTUALS[budget?.year] || {};

  return (
    <FinancePage title={t("finance:reports_title")} description={t("finance:reports_desc")}>
      {/* Date range filter */}
      <div className="flex flex-wrap gap-4 items-end mb-6 bg-slate-50 dark:bg-white/5 rounded-2xl p-4 border border-slate-200 dark:border-white/10">
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">{t("finance:from_date")}</label>
          <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">{t("finance:to_date")}</label>
          <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
        </div>
        <button onClick={() => { setFromDate(firstOfYear); setToDate(today); }}
          className="h-10 px-4 rounded-lg bg-slate-200 dark:bg-white/20 text-sm font-medium hover:bg-slate-300 transition-colors">
          {t("finance:reset_filter")}
        </button>
      </div>

      <TabGroup>
        <TabList className="flex flex-wrap gap-2 mb-6">
          <Tab className={TAB}>{t("finance:tab_trial")}</Tab>
          <Tab className={TAB}>{t("finance:tab_pl")}</Tab>
          <Tab className={TAB}>{t("finance:tab_bs")}</Tab>
          <Tab className={TAB}>{t("finance:tab_cashflow")}</Tab>
          <Tab className={TAB}>{t("finance:tab_budget")}</Tab>
        </TabList>
        <TabPanels>
          {/* Trial Balance */}
          <TabPanel>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-white/5 text-left">
                    <th className="px-4 py-2 font-semibold">{t("finance:account_code")}</th>
                    <th className="px-4 py-2 font-semibold">{t("finance:account_name")}</th>
                    <th className="px-4 py-2 font-semibold text-end">{t("finance:debit")}</th>
                    <th className="px-4 py-2 font-semibold text-end">{t("finance:credit")}</th>
                  </tr>
                </thead>
                <tbody>
                  {trialBalance.length === 0 ? (
                    <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">{t("finance:empty_list")}</td></tr>
                  ) : trialBalance.map((row) => (
                    <tr key={row.accountId} className="border-t border-slate-100 dark:border-white/10">
                      <td className="px-4 py-2 font-mono text-xs">{row.code}</td>
                      <td className="px-4 py-2">{row.name}</td>
                      <td className="px-4 py-2 text-end tabular-nums">{fmt(row.debit)}</td>
                      <td className="px-4 py-2 text-end tabular-nums">{fmt(row.credit)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 dark:bg-white/5 font-bold border-t-2 border-slate-200 dark:border-white/20">
                    <td colSpan={2} className="px-4 py-2">{t("finance:totals")}</td>
                    <td className="px-4 py-2 text-end tabular-nums">{fmt(tbTotalDebit)}</td>
                    <td className="px-4 py-2 text-end tabular-nums">{fmt(tbTotalCredit)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </TabPanel>

          {/* P&L */}
          <TabPanel>
            <dl className="grid sm:grid-cols-2 gap-4 max-w-lg">
              {[
                { key: "revenue",    label: t("finance:revenue"),    color: "emerald", value: pl.revenue },
                { key: "cogs",       label: t("finance:cogs"),       color: "slate",   value: pl.cogs },
                { key: "expenses",   label: t("finance:expenses"),   color: "slate",   value: pl.expenses },
              ].map(({ key, label, value }) => (
                <div key={key} className="rounded-xl border border-slate-200 dark:border-white/10 p-4">
                  <dt className="text-sm text-mutedForeground">{label}</dt>
                  <dd className="text-2xl font-bold tabular-nums mt-1">{fmt(value)} SAR</dd>
                </div>
              ))}
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-500/10 p-4 sm:col-span-2">
                <dt className="text-sm text-mutedForeground">{t("finance:net_income")}</dt>
                <dd className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-1">{fmt(pl.netIncome)} SAR</dd>
              </div>
            </dl>
          </TabPanel>

          {/* Balance Sheet */}
          <TabPanel>
            <dl className="grid sm:grid-cols-3 gap-4">
              {[
                { label: t("finance:total_assets"),      val: balanceSheet.assets },
                { label: t("finance:total_liabilities"), val: balanceSheet.liabilities },
                { label: t("finance:equity"),            val: balanceSheet.equity },
              ].map(({ label, val }) => (
                <div key={label} className="rounded-xl border border-slate-200 dark:border-white/10 p-4">
                  <dt className="text-sm text-mutedForeground">{label}</dt>
                  <dd className="text-xl font-bold tabular-nums mt-1">{fmt(val)} SAR</dd>
                </div>
              ))}
            </dl>
          </TabPanel>

          {/* Cash Flow Statement */}
          <TabPanel>
            <div className="space-y-6 max-w-2xl">
              {[
                { key: "operating", label: t("finance:cf_operating"), color: "teal" },
                { key: "investing", label: t("finance:cf_investing"), color: "blue" },
                { key: "financing", label: t("finance:cf_financing"), color: "purple" },
              ].map(({ key, label, color }) => {
                const total = cashFlowTotal(key);
                return (
                  <div key={key} className={`rounded-2xl border border-${color}-200 dark:border-${color}-500/20 overflow-hidden`}>
                    <div className={`bg-${color}-50 dark:bg-${color}-500/10 px-5 py-3 flex justify-between items-center`}>
                      <h3 className="font-semibold text-slate-800 dark:text-white">{label}</h3>
                      <span className={`font-bold tabular-nums text-sm ${total >= 0 ? "text-emerald-700" : "text-red-600"}`}>
                        {fmtC(total)} SAR
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-white/5">
                      {(cashFlow[key] || []).map((item, i) => (
                        <div key={i} className="flex justify-between items-center px-5 py-2 text-sm">
                          <span className="text-slate-600 dark:text-white/70">{item.label}</span>
                          <span className={`tabular-nums font-medium ${item.amount >= 0 ? "text-emerald-700" : "text-red-600"}`}>{fmtC(item.amount)} SAR</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
              <div className="rounded-xl border border-slate-200 dark:border-white/10 px-5 py-3 flex justify-between items-center bg-slate-50 dark:bg-white/5">
                <span className="font-semibold">{t("finance:cf_net_change")}</span>
                <span className={`font-bold tabular-nums ${(cashFlowTotal("operating") + cashFlowTotal("investing") + cashFlowTotal("financing")) >= 0 ? "text-emerald-700" : "text-red-600"}`}>
                  {fmtC(cashFlowTotal("operating") + cashFlowTotal("investing") + cashFlowTotal("financing"))} SAR
                </span>
              </div>
            </div>
          </TabPanel>

          {/* Budget vs Actual */}
          <TabPanel>
            <div className="mb-4">
              <p className="text-sm text-slate-500 dark:text-white/60">{budget?.name} — {budget?.year}</p>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
              <table className="w-full text-xs min-w-[900px]">
                <thead>
                  <tr className="bg-[var(--color-btnPrimary)] text-white">
                    <th className="px-3 py-2 text-start font-semibold rounded-tl-xl">{t("finance:account_name")}</th>
                    <th className="px-3 py-2 text-end font-semibold">{t("finance:budget_annual")}</th>
                    {MONTH_LABELS.map((m) => (
                      <th key={m} className="px-2 py-2 text-end font-semibold">{m}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(budget?.items || []).map((item) => {
                    const act = actuals[item.accountId] || {};
                    return (
                      <tr key={item.accountId} className="border-b border-slate-100 dark:border-white/5 hover:bg-teal-50/40">
                        <td className="px-3 py-2 font-medium">{item.accountName}</td>
                        <td className="px-3 py-2 text-end tabular-nums">{fmt(item.budget)}</td>
                        {MONTHS.map((m) => {
                          const budVal = item[m] || 0;
                          const actVal = act[m] || 0;
                          const diff = item.type === "Revenue" ? actVal - budVal : budVal - actVal;
                          return (
                            <td key={m} className="px-2 py-2 text-end tabular-nums">
                              {budVal > 0 ? (
                                <div>
                                  <div className="text-slate-600 dark:text-white/70">{fmt(actVal)}</div>
                                  <div className={`text-[10px] ${diff >= 0 ? "text-emerald-600" : "text-red-500"}`}>
                                    {diff >= 0 ? "▲" : "▼"} {fmt(Math.abs(diff))}
                                  </div>
                                </div>
                              ) : <span className="text-slate-300">—</span>}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-400 mt-2">{t("finance:budget_legend")}</p>
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </FinancePage>
  );
};

export default FinancialReports;
