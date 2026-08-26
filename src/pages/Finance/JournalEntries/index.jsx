import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Button from "components/Button";
import { IoAdd } from "react-icons/io5";
import SearchInput from "components/SearchInput";
import { FAKE_JOURNALS, accountLabel } from "../financeFakeData";
import FinancePage from "../FinancePage";
import { Link } from "react-router";
import { AiOutlineEdit } from "react-icons/ai";

const JournalEntries = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAKE_JOURNALS.filter(
      (r) =>
        !q ||
        r.journalNo?.toLowerCase().includes(q) ||
        r.memo?.toLowerCase().includes(q),
    );
  }, [search]);

  return (
    <FinancePage
      title={t("finance:journal_title")}
      description={t("finance:journal_desc")}
      action={
        <Button
          className="!w-auto !rounded-lg !h-11 !px-5 !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600"
          onClick={() => navigate("/finance/journal/add")}
          title={t("finance:add_journal")}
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
      <div className="space-y-4">
        {filtered.map((j) => (
          <div
            key={j.id}
            className="rounded-2xl border border-slate-200 dark:border-white/10 p-4"
          >
            <div className="flex flex-wrap justify-between gap-2 mb-3">
              <div>
                <span className="font-semibold text-slate-800 dark:text-white">
                  {j.journalNo}
                </span>
                <span className="text-mutedForeground text-sm ms-3">{j.date}</span>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    j.status === "Posted"
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20"
                      : "bg-slate-200 text-slate-700 dark:bg-white/10"
                  }`}
                >
                  {j.status === "Posted" ? t("finance:posted") : t("finance:draft")}
                </span>
                <Link
                  to={`/finance/journal/edit/${j.id}`}
                  className="text-slate-500 hover:text-teal-600"
                  title={t("edit")}
                >
                  <AiOutlineEdit className="h-4 w-4" />
                </Link>
              </div>
            </div>
            <p className="text-sm text-mutedForeground mb-3">{j.memo}</p>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-mutedForeground">
                  <th className="pb-1">{t("finance:account_name")}</th>
                  <th className="pb-1 text-end">{t("finance:debit")}</th>
                  <th className="pb-1 text-end">{t("finance:credit")}</th>
                </tr>
              </thead>
              <tbody>
                {j.lines.map((ln, idx) => (
                  <tr key={idx}>
                    <td className="py-1">{accountLabel(ln.accountId)}</td>
                    <td className="py-1 text-end tabular-nums">
                      {ln.debit || "—"}
                    </td>
                    <td className="py-1 text-end tabular-nums">
                      {ln.credit || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </FinancePage>
  );
};

export default JournalEntries;
