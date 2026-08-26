import { useRef, useState, useMemo } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { FiPlus, FiEye, FiEdit2, FiSearch, FiArchive, FiPackage, FiTruck, FiRefreshCw, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";
import ActionPopup from "components/ActionPopup";
import AdminMerchantFilter from "components/AdminMerchantFilter";
import { getWarehouses, deleteWarehouse, hasWarehouseStock } from "./warehouseFakeData";
import { matchesScope } from "global/scopeFilter";

const statusBadge = (s) =>
  s === "Active"
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
    : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-white/40";

const SummaryCard = ({ icon: Icon, label, value, color }) => (
  <div className={`bg-white dark:bg-white/10 rounded-2xl border border-slate-200 dark:border-white/20 p-5 flex items-center gap-4`}>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
      <Icon size={20} className="text-white" />
    </div>
    <div>
      <p className="text-xs text-slate-500 dark:text-white/50">{label}</p>
      <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
    </div>
  </div>
);

const Warehouse = () => {
  const { t } = useTranslation("warehouse");
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [tick, setTick] = useState(0);
  const [scope, setScope] = useState({ adminId: null, merchantId: null });
  const popupRef = useRef();
  const pendingDelete = useRef(null);

  const warehouses = useMemo(() => getWarehouses(), [tick]);
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return warehouses.filter(
      (w) =>
        (w.name.toLowerCase().includes(q) || w.code.toLowerCase().includes(q) || w.location.toLowerCase().includes(q)) &&
        matchesScope(w, scope)
    );
  }, [warehouses, search, scope]);

  const handleDeleteClick = (wh) => {
    if (hasWarehouseStock(wh.id)) {
      toast.error(t("cannot_delete_has_stock"));
      return;
    }
    pendingDelete.current = wh.id;
    popupRef.current?.openModal?.();
  };
  const handleConfirmDelete = () => {
    if (pendingDelete.current) {
      deleteWarehouse(pendingDelete.current);
      toast.success(t("delete_success"));
      pendingDelete.current = null;
      setTick((n) => n + 1);
    }
    popupRef.current?.closeModal?.();
  };

  const activeCount = warehouses.filter((w) => w.status === "Active").length;
  const totalCapacity = warehouses.reduce((s, w) => s + (w.capacity || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{t("warehouses")}</h1>
          <p className="text-slate-500 dark:text-white/50 text-sm mt-1">{t("module_desc")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => navigate("/warehouse/transfers")} className="flex items-center gap-2 h-10 px-4 rounded-xl border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 text-slate-700 dark:text-white text-sm font-medium hover:bg-slate-50 dark:hover:bg-white/15 transition-colors">
            <FiTruck size={15} />{t("stock_transfers")}
          </button>
          <button onClick={() => navigate("/warehouse/grn")} className="flex items-center gap-2 h-10 px-4 rounded-xl border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 text-slate-700 dark:text-white text-sm font-medium hover:bg-slate-50 dark:hover:bg-white/15 transition-colors">
            <FiPackage size={15} />{t("goods_receipt")}
          </button>
          <button onClick={() => navigate("/warehouse/add")} className="flex items-center gap-2 h-10 px-4 rounded-xl bg-[var(--color-teal-500)] hover:bg-[var(--color-teal-600)] text-white text-sm font-medium transition-colors">
            <FiPlus size={15} />{t("add_warehouse")}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard icon={FiArchive}   label={t("total_warehouses")} value={warehouses.length} color="bg-teal-500" />
        <SummaryCard icon={FiRefreshCw} label={t("active")}           value={activeCount}        color="bg-emerald-500" />
        <SummaryCard icon={FiPackage}   label={t("total_capacity")}   value={`${totalCapacity.toLocaleString()} sqm`} color="bg-blue-500" />
        <SummaryCard icon={FiTruck}     label={t("total_stock_items")} value="—"                 color="bg-purple-500" />
      </div>

      {/* Search + Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative max-w-xs flex-1 min-w-[200px]">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("search_placeholder")}
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 dark:text-white"
          />
        </div>
        <AdminMerchantFilter onChange={setScope} />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((wh) => (
          <div key={wh.id} className="bg-white dark:bg-white/10 rounded-2xl border border-slate-200 dark:border-white/20 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/20 flex items-center justify-center">
                <FiArchive size={18} className="text-teal-600 dark:text-teal-400" />
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusBadge(wh.status)}`}>{wh.status}</span>
            </div>
            <p className="font-mono text-xs text-slate-400 mb-1">{wh.code}</p>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">{wh.name}</h3>
            <p className="text-xs text-slate-500 dark:text-white/50 mb-1 truncate">{wh.location}</p>
            <p className="text-xs text-slate-400">Manager: {wh.manager}</p>
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-between">
              <span className="text-xs text-slate-400">{wh.capacity?.toLocaleString()} {wh.unit} capacity</span>
              <div className="flex items-center gap-2">
                <button onClick={() => handleDeleteClick(wh)} className="text-slate-400 hover:text-red-500 transition-colors"><FiTrash2 size={15} /></button>
                <button onClick={() => navigate(`/warehouse/edit/${wh.id}`)} className="text-slate-400 hover:text-teal-500 transition-colors"><FiEdit2 size={15} /></button>
                <button onClick={() => navigate(`/warehouse/detail/${wh.id}`)} className="flex items-center gap-1 text-xs text-teal-600 dark:text-teal-400 hover:underline font-medium">
                  <FiEye size={13} />View
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
            <FiArchive size={36} />
            <p className="text-sm">{t("no_warehouses")}</p>
          </div>
        )}
      </div>

      <ActionPopup
        ref={popupRef}
        title={t("delete_warehouse")}
        description={t("confirm_delete_warehouse")}
        confirm={t("yes", { ns: "translation" })}
        cancel={t("cancel", { ns: "translation" })}
        onClick={handleConfirmDelete}
      />
    </div>
  );
};

export default Warehouse;
