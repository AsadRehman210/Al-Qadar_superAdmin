import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Button from "components/Button";
import { IoAdd } from "react-icons/io5";
import SearchInput from "components/SearchInput";
import { FAKE_BANK_ACCOUNTS } from "../financeFakeData";
import FinancePage from "../FinancePage";
import { Link } from "react-router";
import { AiOutlineEdit } from "react-icons/ai";
import { IoEyeOutline } from "react-icons/io5";

const fmt = (n) => (parseFloat(n) || 0).toLocaleString();

const BankCash = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAKE_BANK_ACCOUNTS.filter(
      (r) =>
        !q ||
        r.name?.toLowerCase().includes(q) ||
        r.bankName?.toLowerCase().includes(q),
    );
  }, [search]);

  return (
    <FinancePage
      title={t("finance:bank_title")}
      description={t("finance:bank_desc")}
      action={
        <Button
          className="!w-auto !rounded-lg !h-11 !px-5 !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600"
          onClick={() => navigate("/finance/bank-cash/add")}
          title={t("finance:add_bank")}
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
        <table className="w-full text-sm min-w-[900px]">
          <thead>
            <tr className="bg-[var(--color-btnPrimary)] text-white">
              <th className="px-4 py-3 text-start font-semibold rounded-tl-2xl">
                {t("finance:account_name")}
              </th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:bank_name")}</th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:iban")}</th>
              <th className="px-4 py-3 text-start font-semibold">{t("finance:acct_type")}</th>
              <th className="px-4 py-3 text-end font-semibold">{t("finance:balance")}</th>
              <th className="w-24 rounded-tr-2xl text-end">{t("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr
                key={row.id}
                className="border-b border-slate-100 dark:border-white/5 hover:bg-teal-50 dark:hover:bg-teal-500/10"
              >
                <td className="px-4 py-3 font-medium">
                  <Link
                    to={`/finance/bank-cash/account/${row.id}`}
                    className="text-teal-700 hover:underline dark:text-teal-400"
                  >
                    {row.name}
                  </Link>
                </td>
                <td className="px-4 py-3">{row.bankName}</td>
                <td className="px-4 py-3 font-mono text-xs max-w-[200px] truncate">
                  {row.iban}
                </td>
                <td className="px-4 py-3">{row.type}</td>
                <td className="px-4 py-3 text-end tabular-nums font-semibold">
                  {fmt(row.balance)} {row.currency}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <Link
                      to={`/finance/bank-cash/account/${row.id}`}
                      className="text-slate-500 hover:text-teal-600 inline-flex"
                      title={t("finance:ledger_title")}
                    >
                      <IoEyeOutline className="h-4 w-4" />
                    </Link>
                    <Link
                      to={`/finance/bank-cash/edit/${row.id}`}
                      className="text-slate-500 hover:text-teal-600 inline-flex"
                      title={t("edit")}
                    >
                      <AiOutlineEdit className="h-4 w-4" />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </FinancePage>
  );
};

export default BankCash;
