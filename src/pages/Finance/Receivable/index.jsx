import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import SearchInput from "components/SearchInput";
import { FAKE_AR } from "../financeFakeData";
import FinancePage from "../FinancePage";

const fmt = (n) => (parseFloat(n) || 0).toLocaleString();

const Receivable = () => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAKE_AR.filter(
      (r) =>
        !q ||
        r.customerName?.toLowerCase().includes(q) ||
        r.invoiceRef?.toLowerCase().includes(q),
    );
  }, [search]);

  return (
    <FinancePage title={t("finance:ar_title")} description={t("finance:ar_desc")}>
      <div className="mb-6 max-w-md">
        <SearchInput
          placeholder={t("finance:search_placeholder")}
          onSearch={setSearch}
          initialValue={search}
        />
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
        <table className="w-full text-sm min-w-[800px]">
          <thead>
            <tr className="bg-[var(--color-btnPrimary)] text-white">
              <th className="px-4 py-3 text-start font-semibold rounded-tl-2xl">
                {t("finance:customer")}
              </th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:reference")}</th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:due_date")}</th>
              <th className="px-4 py-3 text-end font-semibold rounded-tr-2xl">
                {t("finance:balance_due")}
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row.id}
                className="border-b border-slate-100 dark:border-white/5 hover:bg-teal-50 dark:hover:bg-teal-500/10"
              >
                <td className="px-4 py-3 font-medium">{row.customerName}</td>
                <td className="px-4 py-3 font-mono text-xs">{row.invoiceRef}</td>
                <td className="px-4 py-3">{row.dueDate}</td>
                <td className="px-4 py-3 text-end tabular-nums font-semibold">
                  {fmt(row.balanceDue)} {row.currency}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </FinancePage>
  );
};

export default Receivable;
