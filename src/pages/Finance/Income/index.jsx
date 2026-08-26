import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Button from "components/Button";
import { IoAdd } from "react-icons/io5";
import SearchInput from "components/SearchInput";
import { FAKE_INCOME, accountLabel } from "../financeFakeData";
import FinancePage from "../FinancePage";
import { Link } from "react-router";
import { AiOutlineEdit } from "react-icons/ai";

const fmt = (n) => (parseFloat(n) || 0).toLocaleString();

const Income = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAKE_INCOME.filter(
      (r) =>
        !q ||
        r.source?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q),
    );
  }, [search]);

  return (
    <FinancePage
      title={t("finance:income_title")}
      description={t("finance:income_desc")}
      action={
        <Button
          className="!w-auto !rounded-lg !h-11 !px-5 !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600"
          onClick={() => navigate("/finance/income/add")}
          title={t("finance:add_income")}
          icon={IoAdd}
          btn="primary"
          iconClass="h-4 w-4 text-white"
        />
      }
    >
      <div className="mb-6 max-w-md">
        <SearchInput
          placeholder={t("finance:search_placeholder")}
          onSearch={setSearch}
          initialValue={search}
        />
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[var(--color-btnPrimary)] text-white">
              <th className="px-4 py-3 text-start font-semibold rounded-tl-2xl">
                {t("finance:posted_date")}
              </th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:source_label")}</th>
              <th className="px-4 py-3 text-start font-semibold">{t("product:description")}</th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:account_name")}</th>
              <th className="px-4 py-3 text-end font-semibold">{t("finance:amount")}</th>
              <th className="w-12 rounded-tr-2xl" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row.id}
                className="border-b border-slate-100 dark:border-white/5 hover:bg-teal-50 dark:hover:bg-teal-500/10"
              >
                <td className="px-4 py-3">{row.date}</td>
                <td className="px-4 py-3">{row.source}</td>
                <td className="px-4 py-3 max-w-[200px] truncate">{row.description}</td>
                <td className="px-4 py-3 text-xs">{accountLabel(row.accountId)}</td>
                <td className="px-4 py-3 text-end tabular-nums">
                  {fmt(row.amount)} {row.currency}
                </td>
                <td className="px-4 py-3">
                  <Link
                    to={`/finance/income/edit/${row.id}`}
                    className="text-slate-500 hover:text-teal-600"
                    title={t("edit")}
                  >
                    <AiOutlineEdit className="h-4 w-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </FinancePage>
  );
};

export default Income;
