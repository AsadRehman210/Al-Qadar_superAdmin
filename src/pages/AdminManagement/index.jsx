import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Button from "components/Button";
import SearchInput from "components/SearchInput";
import SelectDropdown from "components/SelectDropdown";
import { rows, adminMerchantListStatusFilterOptions } from "global/constant";
import { IoAdd } from "react-icons/io5";
import {
  fetchAdmins,
  fetchAdminsSummary,
  showAdmins,
  showAdminsTotal,
  showAdminsListLoading,
  showAdminsSummary,
} from "store/slices/adminSlice";
import AdminsTable from "./AdminsTable";
import Can from "components/Can";

const AdminManagement = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState(adminMerchantListStatusFilterOptions[0]);
  const [page, setPage] = useState(1);
  const [selRows, setSelRows] = useState(rows[0]);

  const admins = useSelector(showAdmins);
  const totalRecords = useSelector(showAdminsTotal);
  const loading = useSelector(showAdminsListLoading);
  const summary = useSelector(showAdminsSummary);

  const loadList = () =>
    dispatch(fetchAdmins({
      page,
      limit: selRows.id,
      search: search || undefined,
      status: filterStatus?.id && filterStatus.id !== "all" ? filterStatus.id : undefined,
    }));

  useEffect(() => {
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, page, selRows, search, filterStatus]);

  // After activate/deactivate: the row may no longer match the status filter
  // and the Active Admins count has changed, so reload both.
  const handleStatusChanged = () => {
    loadList();
    dispatch(fetchAdminsSummary());
  };

  useEffect(() => {
    dispatch(fetchAdminsSummary());
  }, [dispatch]);

  const totalPages = Math.ceil((totalRecords || 0) / selRows.id) || 1;
  const handleRowsChange = (v) => { setSelRows(v); setPage(1); };
  const handleSearch = (v) => { setSearch(v); setPage(1); };
  const handleStatusChange = (v) => { setFilterStatus(v || adminMerchantListStatusFilterOptions[0]); setPage(1); };

  const fmt = (n) => (n || 0).toLocaleString();

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 dark:text-white">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{t("admin:admins")}</h1>
            <p className="text-mutedForeground">{t("admin:module_desc")}</p>
          </div>
          <Can perm="add_admin_management">
            <Button
              className="!w-auto !rounded-lg !h-11 !px-5 flex-row rtl:flex-row-reverse !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600 hover:!from-teal-600 hover:!to-teal-700 hover:-translate-y-0.5 shrink-0"
              onClick={() => navigate("/admin-management/add")}
              type="button"
              title={t("admin:add_admin")}
              icon={IoAdd}
              btn="primary"
              iconClass="h-4 w-4 text-white"
            />
          </Can>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {[
            // Full class names so Tailwind generates them (no `text-${color}-700`).
            { label: t("admin:total_admins"), val: summary.totalAdmins, cls: "text-teal-700 dark:text-teal-300" },
            { label: t("admin:active_admins", { defaultValue: "Active Admins" }), val: summary.activeAdmins, cls: "text-emerald-700 dark:text-emerald-300" },
            { label: t("admin:total_merchants"), val: summary.totalMerchants, cls: "text-blue-700 dark:text-blue-300" },
          ].map(({ label, val, cls }) => (
            <div key={label} className="rounded-2xl border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 p-4">
              <p className="text-xs text-slate-500 dark:text-white/60 mb-1">{label}</p>
              <p className={`text-xl font-bold tabular-nums ${cls}`}>{fmt(val)}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-7">
          <div className="mb-6 flex flex-wrap gap-3 items-center">
            <div className="flex-1 min-w-[200px] max-w-xs">
              <SearchInput placeholder={t("admin:search_placeholder")} onSearch={handleSearch} initialValue={search} />
            </div>
            <div className="min-w-[160px]">
              <SelectDropdown data={adminMerchantListStatusFilterOptions} selected={filterStatus} setSelected={handleStatusChange} />
            </div>
          </div>

          <AdminsTable
            data={admins}
            loading={loading}
            page={page}
            setPage={setPage}
            selRows={selRows}
            setSelRows={handleRowsChange}
            totalPages={totalPages}
            onStatusChanged={handleStatusChanged}
          />
        </div>
      </div>
    </div>
  );
};

export default AdminManagement;
