import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Button from "components/Button";
import SearchInput from "components/SearchInput";
import SelectDropdown from "components/SelectDropdown";
import AdminMerchantFilter from "components/AdminMerchantFilter";
import { IoAdd } from "react-icons/io5";
import { matchesScope } from "global/scopeFilter";
import { FAKE_DESIGNATIONS, DESIGNATION_LEVELS } from "./designationFakeData";
import DesignationsTable from "./DesignationsTable";

const Designations = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState(null);
  const [filterStatus, setFilterStatus] = useState(null);
  const [scope, setScope] = useState({ adminId: null, merchantId: null });

  const levelOpts = [{ id: "", title: "All Levels" }, ...DESIGNATION_LEVELS];
  const statusOpts = [
    { id: "", title: "All Statuses" },
    { id: "Active", title: "Active" },
    { id: "Inactive", title: "Inactive" },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAKE_DESIGNATIONS.filter((d) => {
      const matchQ = !q || d.title.toLowerCase().includes(q) || d.code.toLowerCase().includes(q) || d.department.toLowerCase().includes(q);
      const matchLevel = !filterLevel?.id || d.level === filterLevel.id;
      const matchStatus = !filterStatus?.id || d.status === filterStatus.id;
      return matchQ && matchLevel && matchStatus && matchesScope(d, scope);
    });
  }, [search, filterLevel, filterStatus, scope]);

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
          <div className="flex flex-col space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">{t("designation:designations")}</h1>
            <p className="text-mutedForeground">{t("designation:module_desc")}</p>
          </div>
          <div className="relative z-10 shrink-0">
            <Button
              className="!w-auto !rounded-lg !h-11 !px-5 flex-row rtl:flex-row-reverse !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600 hover:!from-teal-600 hover:!to-teal-700 hover:-translate-y-0.5"
              onClick={() => navigate("/designations/add")}
              type="button"
              title={t("designation:add_designation")}
              icon={IoAdd}
              btn="primary"
              iconClass="h-4 w-4 text-white"
            />
          </div>
        </div>

        <div className="mt-6 bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-7 animate-[partners-cardIn_0.5s_ease-out_0.1s_both]">
          <div className="mb-5 flex flex-wrap gap-3 items-center">
            <div className="flex-1 min-w-[200px] max-w-xs">
              <SearchInput
                placeholder={t("designation:search_placeholder")}
                onSearch={setSearch}
                initialValue={search}
              />
            </div>
            <div className="min-w-[160px]">
              <SelectDropdown
                data={levelOpts}
                selected={filterLevel || levelOpts[0]}
                setSelected={setFilterLevel}
                classes="!h-[40px] !rounded-lg"
              />
            </div>
            <div className="min-w-[160px]">
              <SelectDropdown
                data={statusOpts}
                selected={filterStatus || statusOpts[0]}
                setSelected={setFilterStatus}
                classes="!h-[40px] !rounded-lg"
              />
            </div>
            <AdminMerchantFilter onChange={setScope} />
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
            <DesignationsTable data={filtered} />
          </div>

          <p className="text-xs text-slate-400 mt-3">
            {t("designation:showing")} {filtered.length} {t("designation:of")} {FAKE_DESIGNATIONS.length}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Designations;
