import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import SearchInput from "components/SearchInput";
import SelectDropdown from "components/SelectDropdown";
import { FAKE_LEDGER_LINES, accountLabel } from "../financeFakeData";
import { FAKE_ADMINS } from "../../AdminManagement/adminFakeData";
import FinancePage from "../FinancePage";

const fmt = (n) => (parseFloat(n) || 0).toLocaleString();

const Ledger = () => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [filterAdmin, setFilterAdmin] = useState(null);

  const adminOpts = [
    { id: "", title: "All Admins" },
    ...FAKE_ADMINS.map((a) => ({ id: a.id, title: a.name })),
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAKE_LEDGER_LINES.filter(
      (r) =>
        (!q ||
          r.ref?.toLowerCase().includes(q) ||
          r.source?.toLowerCase().includes(q) ||
          accountLabel(r.accountId).toLowerCase().includes(q)) &&
        (!filterAdmin?.id || r.adminId === filterAdmin.id),
    );
  }, [search, filterAdmin]);

  return (
    <FinancePage
      title={t("finance:ledger_title")}
      description={t("finance:ledger_desc")}
    >
      <div className="mb-6 flex flex-wrap gap-3 items-center">
        <div className="max-w-md flex-1 min-w-[200px]">
          <SearchInput
            placeholder={t("finance:search_placeholder")}
            onSearch={setSearch}
            initialValue={search}
          />
        </div>
        <div className="min-w-[200px]">
          <SelectDropdown data={adminOpts} selected={filterAdmin || adminOpts[0]} setSelected={setFilterAdmin} classes="!h-[40px] !rounded-lg" />
        </div>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
        <table className="w-full text-sm min-w-[900px]">
          <thead>
            <tr className="bg-[var(--color-btnPrimary)] text-white">
              <th className="px-4 py-3 text-start font-semibold rounded-tl-2xl">
                {t("finance:posted_date")}
              </th>
              <th className="px-4 py-3 text-start font-semibold">
                {t("finance:account_name")}
              </th>
              <th className="px-4 py-3 text-end font-semibold">{t("finance:debit")}</th>
              <th className="px-4 py-3 text-end font-semibold">{t("finance:credit")}</th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:reference")}</th>
              <th className="px-4 py-3 text-start font-semibold rounded-tr-2xl">
                {t("finance:source")}
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row.id}
                className="border-b border-slate-100 dark:border-white/5 hover:bg-teal-50 dark:hover:bg-teal-500/10"
              >
                <td className="px-4 py-3 whitespace-nowrap">{row.date}</td>
                <td className="px-4 py-3">{accountLabel(row.accountId)}</td>
                <td className="px-4 py-3 text-end tabular-nums">
                  {row.debit ? fmt(row.debit) : "—"}
                </td>
                <td className="px-4 py-3 text-end tabular-nums">
                  {row.credit ? fmt(row.credit) : "—"}
                </td>
                <td className="px-4 py-3 font-mono text-xs">{row.ref}</td>
                <td className="px-4 py-3 text-xs text-mutedForeground">{row.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </FinancePage>
  );
};

export default Ledger;
