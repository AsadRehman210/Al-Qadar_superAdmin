import { useMemo, useState } from "react";
import Button from "components/Button";
import SearchInput from "components/SearchInput";
import AdminMerchantFilter from "components/AdminMerchantFilter";
import { IoAdd } from "react-icons/io5";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { matchesScope } from "global/scopeFilter";
import DepartmentsTable from "./DepartmentsTable";
import { FAKE_DEPARTMENTS } from "./departmentFakeData";

const Departments = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [scope, setScope] = useState({ adminId: null, merchantId: null });
  const [, forceRefresh] = useState(0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAKE_DEPARTMENTS.filter(
      (d) =>
        (!q || d.name.toLowerCase().includes(q) || d.departmentCode.toLowerCase().includes(q)) &&
        matchesScope(d, scope),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, scope, FAKE_DEPARTMENTS.length]);

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
          <div className="flex flex-col space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">
              {t("department:departments")}
            </h1>
            <p className="text-mutedForeground">
              {t("department:module_desc")}
            </p>
          </div>
          <div className="relative z-10 shrink-0">
            <Button
              className="!w-auto !rounded-lg !h-11 !px-5 flex-row rtl:flex-row-reverse !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600 hover:!from-teal-600 hover:!to-teal-700 hover:-translate-y-0.5"
              onClick={() => navigate("/departments/add")}
              type="button"
              title={t("department:add_department")}
              icon={IoAdd}
              btn="primary"
              iconClass="h-4 w-4 text-white"
            />
          </div>
        </div>
        <div className="mt-6 bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-7 animate-[partners-cardIn_0.5s_ease-out_0.1s_both]">
          <div className="mb-5 flex flex-wrap gap-3 items-center">
            <div className="flex-1 min-w-[200px] max-w-xs">
              <SearchInput placeholder={t("department:search_placeholder")} onSearch={setSearch} initialValue={search} />
            </div>
            <AdminMerchantFilter onChange={setScope} />
          </div>
          <DepartmentsTable
            data={filtered}
            page={page}
            setPage={setPage}
            onChange={() => forceRefresh((n) => n + 1)}
          />
        </div>
      </div>
    </div>
  );
};

export default Departments;
