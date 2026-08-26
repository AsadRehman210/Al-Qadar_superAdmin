import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import SearchInput from "components/SearchInput";
import SelectDropdown from "components/SelectDropdown";
import { FAKE_FIN_INVOICES } from "../financeFakeData";
import FinancePage from "../FinancePage";

const fmt = (n) => (parseFloat(n) || 0).toLocaleString();

const FinanceInvoices = () => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [typeId, setTypeId] = useState("all");

  const typeOpts = useMemo(
    () => [
      { id: "all", title: t("finance:filter_all") },
      { id: "Sales", title: t("finance:type_sales") },
      { id: "Purchase", title: t("finance:type_purchase") },
    ],
    [t],
  );

  const selType = useMemo(
    () => typeOpts.find((o) => o.id === typeId) || typeOpts[0],
    [typeOpts, typeId],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAKE_FIN_INVOICES.filter((r) => {
      const matchQ =
        !q ||
        r.number?.toLowerCase().includes(q) ||
        r.party?.toLowerCase().includes(q);
      const matchT = typeId === "all" || r.type === typeId;
      return matchQ && matchT;
    });
  }, [search, typeId]);

  return (
    <FinancePage title={t("finance:inv_title")} description={t("finance:inv_desc")}>
      <div className="mb-6 flex flex-col sm:flex-row gap-4 flex-wrap">
        <div className="min-w-[180px]">
          <SelectDropdown
            data={typeOpts}
            selected={selType}
            setSelected={(o) => setTypeId(o?.id ?? "all")}
            hideClear
            classes="!h-11 !rounded-lg"
          />
        </div>
        <div className="flex-1 max-w-md min-h-[44px]">
          <SearchInput
            placeholder={t("finance:search_placeholder")}
            onSearch={setSearch}
            initialValue={search}
          />
        </div>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
        <table className="w-full text-sm min-w-[900px]">
          <thead>
            <tr className="bg-[var(--color-btnPrimary)] text-white">
              <th className="px-4 py-3 text-start font-semibold rounded-tl-2xl">
                {t("finance:inv_type")}
              </th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:invoice_number")}</th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:party")}</th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:posted_date")}</th>
              <th className="px-4 py-3 text-end font-semibold">{t("finance:inv_total")}</th>
              <th className="px-4 py-3 text-start font-semibold rounded-tr-2xl">
                {t("finance:status")}
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row.id}
                className="border-b border-slate-100 dark:border-white/5 hover:bg-teal-50 dark:hover:bg-teal-500/10"
              >
                <td className="px-4 py-3">
                  {row.type === "Sales"
                    ? t("finance:type_sales")
                    : t("finance:type_purchase")}
                </td>
                <td className="px-4 py-3 font-mono font-semibold">{row.number}</td>
                <td className="px-4 py-3">{row.party}</td>
                <td className="px-4 py-3">{row.date}</td>
                <td className="px-4 py-3 text-end tabular-nums">
                  {fmt(row.total)} {row.currency}
                </td>
                <td className="px-4 py-3">{row.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </FinancePage>
  );
};

export default FinanceInvoices;
