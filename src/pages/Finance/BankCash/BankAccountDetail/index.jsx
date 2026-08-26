import { useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { IoAdd } from "react-icons/io5";
import { AiOutlineEdit } from "react-icons/ai";
import Button from "components/Button";
import {
  FAKE_BANK_ACCOUNTS,
  getBankTransactionsWithRunning,
} from "../../financeFakeData";
import FinancePage from "../../FinancePage";

const fmt = (n) => (parseFloat(n) || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });

const txTypeKey = (type) => {
  if (type === "deposit") return "finance:tx_deposit";
  if (type === "withdrawal") return "finance:tx_withdrawal";
  if (type === "bank_charge") return "finance:tx_bank_charge";
  return type;
};

const methodKey = (m) => {
  if (!m) return "finance:pm_na";
  if (m === "cash") return "finance:pm_cash";
  if (m === "cheque") return "finance:pm_cheque";
  if (m === "transfer") return "finance:pm_transfer";
  if (m === "card") return "finance:pm_card";
  return m;
};

const BankAccountDetail = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { accountId } = useParams();

  const account = useMemo(
    () => FAKE_BANK_ACCOUNTS.find((a) => a.id === accountId),
    [accountId],
  );

  const rows = useMemo(
    () => (accountId ? getBankTransactionsWithRunning(accountId) : []),
    [accountId],
  );

  if (!account) {
    return (
      <FinancePage title={t("finance:bank_title")} description="">
        <p className="text-mutedForeground">{t("finance:empty_list")}</p>
        <Button type="button" title={t("back")} onClick={() => navigate("/finance/bank-cash")} />
      </FinancePage>
    );
  }

  return (
    <FinancePage
      title={account.name}
      description={`${account.bankName} · ${account.iban}`}
      action={
        <Button
          className="!w-auto !rounded-lg !h-11 !px-5 !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600"
          onClick={() => navigate(`/finance/bank-cash/account/${accountId}/entry/add`)}
          title={t("finance:add_bank_entry")}
          icon={IoAdd}
          btn="primary"
          iconClass="h-4 w-4 text-white"
        />
      }
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-white/15 px-5 py-4 bg-teal-50/80 dark:bg-teal-500/10">
          <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-white/60">
            {t("finance:current_balance")}
          </p>
          <p className="text-2xl font-bold tabular-nums text-[var(--color-btnPrimary)]">
            {fmt(account.balance)} {account.currency}
          </p>
          <p className="text-sm text-mutedForeground mt-1">
            {account.type} · {t("finance:bank_ledger_hint")}
          </p>
        </div>
        <Button
          type="button"
          title={t("back")}
          onClick={() => navigate("/finance/bank-cash")}
          className="!rounded-md"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
        <table className="w-full text-sm min-w-[960px]">
          <thead>
            <tr className="bg-[var(--color-btnPrimary)] text-white">
              <th className="px-3 py-3 text-start font-semibold rounded-tl-2xl">
                {t("finance:posted_date")}
              </th>
              <th className="px-3 py-3 text-start font-semibold">{t("finance:tx_type")}</th>
              <th className="px-3 py-3 text-start font-semibold">{t("description")}</th>
              <th className="px-3 py-3 text-start font-semibold">{t("finance:payment_method")}</th>
              <th className="px-3 py-3 text-start font-semibold">{t("finance:cheque_no")}</th>
              <th className="px-3 py-3 text-start font-semibold">{t("finance:reference")}</th>
              <th className="px-3 py-3 text-end font-semibold">{t("finance:in_out")}</th>
              <th className="px-3 py-3 text-end font-semibold rounded-tr-2xl">
                {t("finance:running_balance")}
              </th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-mutedForeground">
                  {t("finance:empty_list")}
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const sign = row.type === "deposit" ? 1 : -1;
                const inOut = sign * row.amount;
                return (
                  <tr
                    key={row.id}
                    className="border-b border-slate-100 dark:border-white/5 hover:bg-teal-50 dark:hover:bg-teal-500/10"
                  >
                    <td className="px-3 py-3 whitespace-nowrap">{row.date}</td>
                    <td className="px-3 py-3">{t(txTypeKey(row.type))}</td>
                    <td className="px-3 py-3 max-w-[220px]">{row.description}</td>
                    <td className="px-3 py-3">{t(methodKey(row.paymentMethod))}</td>
                    <td className="px-3 py-3 font-mono text-xs">{row.chequeNumber || "—"}</td>
                    <td className="px-3 py-3 font-mono text-xs">{row.reference || "—"}</td>
                    <td
                      className={`px-3 py-3 text-end tabular-nums font-medium ${
                        inOut >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {inOut >= 0 ? "+" : ""}
                      {fmt(inOut)}
                    </td>
                    <td className="px-3 py-3 text-end tabular-nums font-semibold">
                      {fmt(row.runningBalance)}
                    </td>
                    <td className="px-2 py-3">
                      <Link
                        to={`/finance/bank-cash/account/${accountId}/entry/edit/${row.id}`}
                        className="text-slate-500 hover:text-teal-600 inline-flex"
                        title={t("edit")}
                      >
                        <AiOutlineEdit className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </FinancePage>
  );
};

export default BankAccountDetail;
