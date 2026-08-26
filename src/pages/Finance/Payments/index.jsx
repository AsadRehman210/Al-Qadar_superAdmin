import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Button from "components/Button";
import { IoAdd } from "react-icons/io5";
import SearchInput from "components/SearchInput";
import { FAKE_PAYMENTS } from "../financeFakeData";
import FinancePage from "../FinancePage";
import { Link } from "react-router";
import { AiOutlineEdit } from "react-icons/ai";

const fmt = (n) => (parseFloat(n) || 0).toLocaleString();

const Payments = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAKE_PAYMENTS.filter(
      (r) =>
        !q ||
        r.party?.toLowerCase().includes(q) ||
        r.ref?.toLowerCase().includes(q) ||
        r.method?.toLowerCase().includes(q),
    );
  }, [search]);

  return (
    <FinancePage
      title={t("finance:pay_title")}
      description={t("finance:pay_desc")}
      action={
        <Button
          className="!w-auto !rounded-lg !h-11 !px-5 !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600"
          onClick={() => navigate("/finance/payments/add")}
          title={t("finance:add_payment")}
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
        <table className="w-full text-sm min-w-[1000px]">
          <thead>
            <tr className="bg-[var(--color-btnPrimary)] text-white">
              <th className="px-4 py-3 text-start font-semibold rounded-tl-2xl">
                {t("finance:posted_date")}
              </th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:method")}</th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:party")}</th>
              <th className="px-4 py-3 text-end font-semibold">{t("finance:amount")}</th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:reference")}</th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:allocation")}</th>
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
                <td className="px-4 py-3">{row.method}</td>
                <td className="px-4 py-3">{row.party}</td>
                <td className="px-4 py-3 text-end tabular-nums font-medium">
                  {fmt(row.amount)} {row.currency}
                </td>
                <td className="px-4 py-3 font-mono text-xs">{row.ref}</td>
                <td className="px-4 py-3 text-xs">{row.allocation}</td>
                <td className="px-4 py-3">
                  <Link
                    to={`/finance/payments/edit/${row.id}`}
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

export default Payments;
