import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { FiArrowLeft, FiArrowRight, FiAlertTriangle } from "react-icons/fi";
import Button from "components/Button";
import SelectDropdown from "components/SelectDropdown";
import { toast } from "react-toastify";
import { getStockTrackedVariants, productNameById } from "pages/Inventory/variantFakeData";
import { getStockRows, adjustStock, getAdjustmentHistory } from "../stockFakeData";
import { getWarehouses, getPrimaryWarehouseForVariant, warehouseNameById } from "pages/Warehouse/warehouseFakeData";

const ADJ_TYPES = [
  { id: "add",      title: "product:adj_add" },
  { id: "subtract", title: "product:adj_subtract" },
  { id: "set",      title: "product:adj_set" },
];

const TYPE_COLORS = {
  add:      "text-emerald-600 dark:text-emerald-400",
  subtract: "text-rose-600 dark:text-rose-400",
  set:      "text-blue-600 dark:text-blue-400",
};

const StockAdjust = () => {
  const { t, i18n } = useTranslation();
  const navigate    = useNavigate();
  const isRTL       = i18n.language === "ar";
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const [selVariant, setSelVariant]   = useState(null);
  const [selWarehouse, setSelWarehouse] = useState(null);
  const [selType,    setSelType]      = useState(ADJ_TYPES[0]);
  const [qty,        setQty]          = useState("");
  const [reason,     setReason]       = useState("");
  const [adjustedBy, setAdjustedBy]   = useState("Warehouse Manager");

  const variantOptions = useMemo(
    () =>
      getStockTrackedVariants().map((v) => ({
        id: v.id,
        title: `${productNameById(v.productId)} — ${v.variantName} (${v.sku})`,
        sku: v.sku,
      })),
    [],
  );

  const warehouseOptions = useMemo(
    () => getWarehouses().filter((w) => w.status === "Active").map((w) => ({ id: w.id, title: `${w.code} — ${w.name}` })),
    [],
  );

  const stockRows = useMemo(() => getStockRows(), [tick]);
  const history   = useMemo(() => getAdjustmentHistory(), [tick]);

  const currentRow = selVariant ? stockRows.find((r) => r.variantId === selVariant.id) : null;

  useEffect(() => {
    if (selVariant) {
      const primary = getPrimaryWarehouseForVariant(selVariant.id);
      setSelWarehouse(warehouseOptions.find((w) => w.id === primary) || warehouseOptions[0] || null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selVariant]);

  const previewBalance = () => {
    if (!currentRow || !qty) return null;
    const n = Number(qty);
    if (selType.id === "add")      return currentRow.quantity + n;
    if (selType.id === "subtract") return Math.max(0, currentRow.quantity - n);
    return Math.max(0, n);
  };
  const preview = previewBalance();

  const handleSubmit = () => {
    if (!selVariant)   { toast.error(t("product:adj_select_variant")); return; }
    if (!qty || Number(qty) < 0) { toast.error(t("product:adj_qty_required")); return; }
    if (!reason.trim()) { toast.error(t("product:adj_reason_required")); return; }

    adjustStock(selVariant.id, selType.id, Number(qty), reason, adjustedBy, selWarehouse?.id);
    toast.success(t("product:adj_saved"));
    setSelVariant(null); setQty(""); setReason("");
    refresh();
  };

  const panelCls = "bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-7 border-l-4 !border-l-[var(--color-btnPrimary)]";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center gap-4 dark:text-white">
          <Button type="button" onClick={() => navigate("/inventory/stock")} icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 dark:bg-white/10 dark:border-white/20" iconClass="!text-lg" />
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{t("product:stock_adjustment")}</h1>
            <p className="text-mutedForeground text-sm mt-1">{t("product:stock_adjustment_desc")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Form */}
          <div className={`${panelCls} lg:col-span-2`}>
            <h2 className="text-base font-bold text-slate-800 dark:text-white mb-5">{t("product:adj_form_title")}</h2>
            <div className="space-y-4">
              {/* Variant selector */}
              <div>
                <label className="text-sm font-medium text-linkText block mb-1">{t("product:adj_variant")} *</label>
                <SelectDropdown data={variantOptions} selected={selVariant} setSelected={setSelVariant}
                  placeholder={t("product:adj_select_variant")} classes="!rounded-lg" />
              </div>

              {/* Warehouse selector */}
              {selVariant && (
                <div>
                  <label className="text-sm font-medium text-linkText block mb-1">{t("product:adj_warehouse")} *</label>
                  <SelectDropdown data={warehouseOptions} selected={selWarehouse} setSelected={setSelWarehouse}
                    hideClear classes="!rounded-lg" />
                </div>
              )}

              {/* Current balance preview */}
              {currentRow && (
                <div className={`p-3 rounded-xl border text-sm ${currentRow.stockStatus === "out_of_stock" ? "border-rose-300 bg-rose-50 dark:bg-rose-500/10" : currentRow.stockStatus === "low_stock" ? "border-amber-300 bg-amber-50 dark:bg-amber-500/10" : "border-teal-200 bg-teal-50 dark:bg-teal-500/10"}`}>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 dark:text-white/70">{t("product:adj_current_qty")}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{currentRow.quantity} {t("product:adj_units")}</span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-slate-600 dark:text-white/70">{t("product:stock_min_level")}</span>
                    <span className="text-xs font-medium text-amber-600">{currentRow.minStock} {t("product:adj_units")}</span>
                  </div>
                  {currentRow.stockStatus !== "in_stock" && (
                    <p className="text-xs flex items-center gap-1 mt-1 text-amber-600"><FiAlertTriangle className="h-3 w-3" />
                      {currentRow.stockStatus === "out_of_stock" ? t("product:stock_status_out_of_stock") : t("product:stock_status_low_stock")}
                    </p>
                  )}
                </div>
              )}

              {/* Adjustment type */}
              <div>
                <label className="text-sm font-medium text-linkText block mb-1">{t("product:adj_type")} *</label>
                <div className="flex gap-2">
                  {ADJ_TYPES.map((opt) => (
                    <button key={opt.id} type="button" onClick={() => setSelType(opt)}
                      className={`flex-1 py-2 rounded-lg border text-sm font-semibold transition-all ${selType.id === opt.id ? "border-teal-400 bg-teal-50 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300" : "border-slate-200 dark:border-white/20 text-slate-500 dark:text-white/60 hover:border-slate-300"}`}>
                      {t(opt.title)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div>
                <label className="text-sm font-medium text-linkText block mb-1">{t("product:adj_qty")} *</label>
                <input type="number" min="0" value={qty} onChange={(e) => setQty(e.target.value)}
                  placeholder="0"
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-3 text-sm focus:outline-0 focus:border-teal-500" />
                {/* Preview new balance */}
                {preview !== null && (
                  <p className="text-xs mt-1">
                    {t("product:adj_new_balance")}: <span className={`font-bold ${TYPE_COLORS[selType.id]}`}>{preview} {t("product:adj_units")}</span>
                  </p>
                )}
              </div>

              {/* Reason */}
              <div>
                <label className="text-sm font-medium text-linkText block mb-1">{t("product:adj_reason")} *</label>
                <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2}
                  placeholder={t("product:adj_reason_placeholder")}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-3 py-2 text-sm focus:outline-0 focus:border-teal-500" />
              </div>

              {/* Adjusted by */}
              <div>
                <label className="text-sm font-medium text-linkText block mb-1">{t("product:adj_by")}</label>
                <input value={adjustedBy} onChange={(e) => setAdjustedBy(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-3 text-sm focus:outline-0 focus:border-teal-500" />
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="button" title={t("product:adj_confirm")} onClick={handleSubmit}
                  className="flex-1 !rounded-md !border-0 !text-white !bg-teal-500 hover:!bg-teal-600 !h-11" />
                <Button type="button" title={t("cancel")} onClick={() => navigate("/inventory/stock")}
                  className="!rounded-md !h-11 !px-5 !bg-slate-100 dark:!bg-white/10 !text-slate-600 dark:!text-white" />
              </div>
            </div>
          </div>

          {/* History */}
          <div className={`${panelCls.replace("!border-l-[var(--color-btnPrimary)]", "!border-l-slate-300")} lg:col-span-3`}>
            <h2 className="text-base font-bold text-slate-800 dark:text-white mb-5">{t("product:adj_history")} ({history.length})</h2>
            {history.length === 0 ? (
              <p className="text-slate-400 text-sm py-8 text-center">{t("product:adj_no_history")}</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                <table className="w-full text-sm min-w-[560px]">
                  <thead>
                    <tr className="bg-[var(--color-btnPrimary)]">
                      {[t("product:adj_date"), t("product:adj_variant"), t("product:adj_warehouse"), t("product:adj_type"), t("product:adj_qty"), t("product:adj_before"), t("product:adj_after"), t("product:adj_reason")].map((h) => (
                        <th key={h} className="px-3 py-2.5 text-start text-xs font-semibold text-white/90">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((r) => (
                      <tr key={r.id} className="border-t border-slate-100 dark:border-white/5">
                        <td className="px-3 py-2 text-xs text-slate-500">{r.date}</td>
                        <td className="px-3 py-2">
                          <p className="font-medium text-slate-800 dark:text-white text-xs">{r.productName}</p>
                          <p className="text-xs font-mono text-slate-400">{r.sku}</p>
                        </td>
                        <td className="px-3 py-2 text-xs text-slate-500">{warehouseNameById(r.warehouseId)}</td>
                        <td className="px-3 py-2">
                          <span className={`text-xs font-bold ${TYPE_COLORS[r.type]}`}>{t(`product:adj_${r.type}`)}</span>
                        </td>
                        <td className="px-3 py-2 font-semibold tabular-nums">{r.qty}</td>
                        <td className="px-3 py-2 tabular-nums text-slate-500">{r.balanceBefore}</td>
                        <td className={`px-3 py-2 font-bold tabular-nums ${TYPE_COLORS[r.type]}`}>{r.balanceAfter}</td>
                        <td className="px-3 py-2 text-xs text-slate-500 max-w-[160px] truncate" title={r.reason}>{r.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockAdjust;
