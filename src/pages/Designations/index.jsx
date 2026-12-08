import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Button from "components/Button";
import SearchInput from "components/SearchInput";
import SelectDropdown from "components/SelectDropdown";
import LiveAdminMerchantFilter from "components/LiveAdminMerchantFilter";
import { IoAdd } from "react-icons/io5";
import { tableRows, statusFilterOptions, designationLevelFilterOptions } from "global/constant";
import {
  fetchDesignations,
  showDesignations,
  showDesignationsTotal,
  showDesignationsLoading,
} from "store/slices/designationSlice";
import DesignationsTable from "./DesignationsTable";

const Designations = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [page, setPage] = useState(1);
  const [selRows, setSelRows] = useState(tableRows[0]);
  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState(designationLevelFilterOptions[0]);
  const [filterStatus, setFilterStatus] = useState(statusFilterOptions[0]);
  const [scope, setScope] = useState({ adminId: null, merchantId: null });

  const designations = useSelector(showDesignations);
  const totalRecords = useSelector(showDesignationsTotal);
  const loading = useSelector(showDesignationsLoading);

  useEffect(() => {
    dispatch(
      fetchDesignations({
        page,
        limit: selRows.id,
        search: search || undefined,
        level: filterLevel?.id || undefined,
        status: filterStatus?.id || undefined,
        adminId: scope.adminId || undefined,
        merchantId: scope.merchantId || undefined,
      }),
    );
  }, [dispatch, page, selRows, search, filterLevel, filterStatus, scope]);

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
                onSearch={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                initialValue={search}
              />
            </div>
            <div className="min-w-[160px]">
              <SelectDropdown
                data={designationLevelFilterOptions}
                selected={filterLevel}
                setSelected={(v) => {
                  setFilterLevel(v?.id !== undefined ? v : designationLevelFilterOptions[0]);
                  setPage(1);
                }}
                hideClear
                classes="!h-[40px] !rounded-lg"
              />
            </div>
            <div className="min-w-[160px]">
              <SelectDropdown
                data={statusFilterOptions}
                selected={filterStatus}
                setSelected={(v) => {
                  setFilterStatus(v?.id !== undefined ? v : statusFilterOptions[0]);
                  setPage(1);
                }}
                hideClear
                classes="!h-[40px] !rounded-lg"
              />
            </div>
            <LiveAdminMerchantFilter
              onChange={(next) => {
                setScope(next);
                setPage(1);
              }}
            />
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
            <DesignationsTable
              data={designations}
              loading={loading}
              page={page}
              setPage={setPage}
              selRows={selRows}
              setSelRows={(v) => {
                setSelRows(v);
                setPage(1);
              }}
              totalPages={totalPages}
            />
          </div>

          <p className="text-xs text-slate-400 mt-3">
            {t("designation:showing")} {designations.length} {t("designation:of")} {totalRecords}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Designations;
