import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "components/Button";
import SearchInput from "components/SearchInput";
import SelectDropdown from "components/SelectDropdown";
import LiveAdminMerchantFilter from "components/LiveAdminMerchantFilter";
import { IoAdd } from "react-icons/io5";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { tableRows, statusFilterOptions } from "global/constant";
import {
  fetchDepartments,
  showDepartments,
  showDepartmentsTotal,
  showDepartmentsLoading,
} from "store/slices/departmentSlice";
import DepartmentsTable from "./DepartmentsTable";

const Departments = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [page, setPage] = useState(1);
  const [selRows, setSelRows] = useState(tableRows[0]);
  const [search, setSearch] = useState("");
  const [selStatus, setSelStatus] = useState(statusFilterOptions[0]);
  const [scope, setScope] = useState({ adminId: null, merchantId: null });

  const departments = useSelector(showDepartments);
  const totalRecords = useSelector(showDepartmentsTotal);
  const loading = useSelector(showDepartmentsLoading);

  const refreshList = () =>
    dispatch(
      fetchDepartments({
        page,
        limit: selRows.id,
        search: search || undefined,
        status: selStatus?.id || undefined,
        adminId: scope.adminId || undefined,
        merchantId: scope.merchantId || undefined,
      }),
    );

  useEffect(() => {
    refreshList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, page, selRows, search, selStatus, scope]);

  const totalPages = useMemo(
    () => Math.ceil((totalRecords || 0) / selRows.id) || 1,
    [totalRecords, selRows],
  );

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
              <SearchInput
                placeholder={t("department:search_placeholder")}
                onSearch={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                initialValue={search}
              />
            </div>
            <div className="w-full sm:w-48">
              <SelectDropdown
                data={statusFilterOptions}
                selected={selStatus}
                setSelected={(v) => {
                  setSelStatus(v?.id !== undefined ? v : statusFilterOptions[0]);
                  setPage(1);
                }}
                hideClear
                classes="!h-10 !rounded-lg"
              />
            </div>
            <LiveAdminMerchantFilter
              onChange={(next) => {
                setScope(next);
                setPage(1);
              }}
            />
          </div>
          <DepartmentsTable
            data={departments}
            loading={loading}
            page={page}
            setPage={setPage}
            selRows={selRows}
            setSelRows={(v) => {
              setSelRows(v);
              setPage(1);
            }}
            totalPages={totalPages}
            onDeleted={refreshList}
          />
        </div>
      </div>
    </div>
  );
};

export default Departments;
