import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FAKE_BANK_ACCOUNTS,
  getBankTransactionsWithRunning,
  getReconciliationItems,
  markReconciled,
} from "../financeFakeData";
import FinancePage from "../FinancePage";
import SelectDropdown from "components/SelectDropdown";
import { toast } from "react-toastify";

const fmt = (n) => (parseFloat(n) || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

const BankReconciliation = () => {
  const { t } = useTranslation();
  const [selAccount, setSelAccount] = useState({ id: "ba1", title: "Main operating account" });
  const [items, setItems] = useState(() => getReconciliationItems("ba1"));

  const accountOpts = FAKE_BANK_ACCOUNTS.map((a) => ({ id: a.id, title: a.name }));

  const handleAccountChange = (opt) => {
    setSelAccount(opt);
    setItems(getReconciliationItems(opt?.id || "ba1"));
  };

  const toggleMatch = (id, current) => {
    markReconciled(id, !current);
    setItems(getReconciliationItems(selAccount?.id));
    toast.success(!current ? t("finance:recon_matched") : t("finance:recon_unmatched"));
  };

  const bookTxs = useMemo(() => getBankTransactionsWithRunning(selAccount?.id || "ba1"), [selAccount]);
  const account = FAKE_BANK_ACCOUNTS.find((a) => a.id === (selAccount?.id || "ba1"));

  const totalBankCleared  = items.filter((i) => i.matched).reduce((s, i) => s + i.bankAmount, 0);
  const totalUncleared    = items.filter((i) => !i.matched).reduce((s, i) => s + i.bankAmount, 0);
  const difference        = items.reduce((s, i) => s + (i.bankAmount - i.bookAmount), 0);

  return (
    <FinancePage title={t("finance:recon_title")} description={t("finance:recon_desc")}>
      {/* Account selector */}
      <div className="mb-6 flex flex-wrap gap-4 items-end">
        <div className="min-w-[260px]">
          <label className="text-xs font-medium text-slate-500 mb-1 block">{t("finance:bank_account")}</label>
          <SelectDropdown data={accountOpts} selected={selAccount} setSelected={handleAccountChange} hideClear classes="!h-[46px] !rounded-lg" />
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: t("finance:recon_book_balance"),    val: account?.balance || 0,   color: "teal" },
          { label: t("finance:recon_cleared"),         val: totalBankCleared,          color: "emerald" },
          { label: t("finance:recon_uncleared"),       val: totalUncleared,            color: "amber" },
          { label: t("finance:recon_difference"),      val: difference,                color: difference === 0 ? "emerald" : "red" },
        ].map(({ label, val, color }) => (
          <div key={label} className={`rounded-2xl border border-${color}-200 dark:border-${color}-500/20 bg-${color}-50/50 dark:bg-${color}-500/10 p-4`}>
            <p className="text-xs text-slate-500 dark:text-white/60 mb-1">{label}</p>
            <p className={`text-xl font-bold tabular-nums text-${color}-700 dark:text-${color}-300`}>{fmt(val)} SAR</p>
          </div>
        ))}
      </div>

      {difference === 0 && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium flex items-center gap-2">
          ✓ {t("finance:recon_balanced")}
        </div>
      )}

      {/* Reconciliation table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10 mb-8">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[var(--color-btnPrimary)] text-white">
              <th className="px-4 py-3 text-start rounded-tl-2xl">{t("finance:recon_date")}</th>
              <th className="px-4 py-3 text-start">{t("finance:recon_description")}</th>
              <th className="px-4 py-3 text-start">{t("finance:reference")}</th>
              <th className="px-4 py-3 text-end">{t("finance:recon_bank_amt")}</th>
              <th className="px-4 py-3 text-end">{t("finance:recon_book_amt")}</th>
              <th className="px-4 py-3 text-end">{t("finance:recon_diff")}</th>
              <th className="px-4 py-3 text-center rounded-tr-2xl">{t("finance:recon_matched")}</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">{t("finance:empty_list")}</td></tr>
            ) : items.map((row) => {
              const diff = row.bankAmount - row.bookAmount;
              return (
                <tr key={row.id} className={`border-b border-slate-100 dark:border-white/5 ${row.matched ? "bg-emerald-50/40 dark:bg-emerald-500/5" : ""}`}>
                  <td className="px-4 py-3 text-slate-500">{row.date}</td>
                  <td className="px-4 py-3">{row.description}</td>
                  <td className="px-4 py-3 font-mono text-xs">{row.reference}</td>
                  <td className="px-4 py-3 text-end tabular-nums">{fmt(row.bankAmount)}</td>
                  <td className="px-4 py-3 text-end tabular-nums">{fmt(row.bookAmount)}</td>
                  <td className={`px-4 py-3 text-end tabular-nums font-medium ${diff !== 0 ? "text-red-500" : "text-slate-400"}`}>
                    {diff !== 0 ? fmt(diff) : "—"}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => toggleMatch(row.id, row.matched)}
                      className={`w-8 h-5 rounded-full transition-all ${row.matched ? "bg-emerald-500" : "bg-slate-300 dark:bg-white/20"}`}>
                      <span className={`block w-4 h-4 rounded-full bg-white mx-auto transition-transform ${row.matched ? "translate-x-1.5" : "-translate-x-1.5"}`} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Book transactions */}
      <h3 className="font-semibold text-slate-700 dark:text-white mb-3">{t("finance:recon_book_txs")}</h3>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100 dark:bg-white/5 text-left">
              <th className="px-4 py-2 font-semibold">{t("finance:recon_date")}</th>
              <th className="px-4 py-2 font-semibold">{t("finance:recon_description")}</th>
              <th className="px-4 py-2 font-semibold">{t("finance:tx_type")}</th>
              <th className="px-4 py-2 font-semibold text-end">{t("finance:amount")}</th>
              <th className="px-4 py-2 font-semibold text-end">{t("finance:running_balance")}</th>
            </tr>
          </thead>
          <tbody>
            {bookTxs.map((tx) => (
              <tr key={tx.id} className="border-t border-slate-100 dark:border-white/10">
                <td className="px-4 py-2 text-slate-500">{tx.date}</td>
                <td className="px-4 py-2">{tx.description}</td>
                <td className="px-4 py-2 capitalize text-xs">{tx.type.replace("_", " ")}</td>
                <td className={`px-4 py-2 text-end tabular-nums ${tx.type === "deposit" ? "text-emerald-600" : "text-red-500"}`}>{fmt(tx.amount)}</td>
                <td className="px-4 py-2 text-end tabular-nums font-medium">{fmt(tx.runningBalance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </FinancePage>
  );
};

export default BankReconciliation;
