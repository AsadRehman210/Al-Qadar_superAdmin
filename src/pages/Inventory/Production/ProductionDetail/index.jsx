import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { FiArrowLeft, FiArrowRight, FiCheck, FiX, FiEdit2, FiAlertTriangle } from "react-icons/fi";
import { FaRegEdit } from "react-icons/fa";
import Button from "components/Button";
import {
  getProductionOrderById,
  findVariant,
  variantOptionLabel,
  rawLineDisplay,
  updateActualConsumption,
  updateProductionStatus,
  PRODUCTION_STATUS,
} from "../productionFakeData";
import { checkRoleAuth } from "global/helper";


const STATUS_BADGE = {
  Draft:        "bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300",
  "In progress":"bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  Completed:    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  Cancelled:    "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",
};

const varKey = (s) => `production:st_${s.toLowerCase().replace(" ", "_")}`;

const fmtNum = (n) => (n == null || n === "") ? "—" : Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });

const varianceClass = (planned, actual) => {
  if (actual == null || actual === "") return "";
  const pct = Math.abs((Number(actual) - Number(planned)) / (Number(planned) || 1)) * 100;
  if (pct > 10) return "text-rose-600 dark:text-rose-400";
  if (pct > 0)  return "text-amber-600 dark:text-amber-400";
  return "text-emerald-600 dark:text-emerald-400";
};

const ProductionDetail = () => {
  const { t, i18n } = useTranslation();
  const navigate    = useNavigate();
  const { id }      = useParams();
  const isRTL       = i18n.language === "ar";

  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  // Inline editing state for actual consumption
  const [editingLine, setEditingLine]   = useState(null); // line id
  const [editingVal,  setEditingVal]    = useState("");

  // Status change state
  const [showStatusForm, setShowStatusForm] = useState(false);
  const [newStatus,      setNewStatus]      = useState("");
  const [completedDate,  setCompletedDate]  = useState(new Date().toISOString().split("T")[0]);

  const order = getProductionOrderById(id);
  const v     = order ? findVariant(order.outputVariantId) : null;

  if (!order) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-600 dark:text-white/70">{t("production:no_record")}</p>
        <Button title={t("back")} onClick={() => navigate("/inventory/production")} className="mt-4" />
      </div>
    );
  }

  const canEdit = checkRoleAuth() && order.status !== "Completed" && order.status !== "Cancelled";

  const handleSaveActual = (lineId) => {
    updateActualConsumption(id, lineId, editingVal);
    setEditingLine(null);
    refresh();
  };

  const handleStatusUpdate = () => {
    updateProductionStatus(id, newStatus, newStatus === "Completed" ? completedDate : null);
    setShowStatusForm(false);
    refresh();
  };

  const allActualEntered = (order.rawLines || []).every((l) => l.actualQuantity !== null && l.actualQuantity !== "");

  const panelCls = "bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-7 border-l-4 !border-l-[var(--color-btnPrimary)]";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center gap-4 dark:text-white">
          <Button type="button" onClick={() => navigate("/inventory/production")} icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 dark:bg-white/10 dark:border-white/20" iconClass="!text-lg" />
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold">{order.orderNumber}</h1>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_BADGE[order.status]}`}>
                {t(varKey(order.status))}
              </span>
            </div>
            {order.scheduledDate && (
              <p className="text-mutedForeground text-sm mt-1">{t("production:scheduled_date")}: {order.scheduledDate}</p>
            )}
          </div>
          <div className="flex gap-2">
            {canEdit && (
              <button type="button" onClick={() => { setNewStatus(order.status); setShowStatusForm(!showStatusForm); }}
                className="px-4 py-2 rounded-xl bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 text-sm font-semibold hover:bg-blue-200 transition-colors">
                {t("production:update_status")}
              </button>
            )}
            {checkRoleAuth() && (
              <Button title={t("edit")} icon={FaRegEdit} type="button"
                onClick={() => navigate(`/inventory/production/edit/${order.id}`)}
                className="!w-auto !rounded-md !h-11 !px-5 !border-0 !text-white !bg-teal-500" />
            )}
          </div>
        </div>

        {/* Status update form */}
        {showStatusForm && (
          <div className="mb-5 p-5 rounded-2xl border-2 border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-500/5">
            <h4 className="font-semibold text-slate-800 dark:text-white mb-3">{t("production:update_status")}</h4>
            <div className="flex flex-wrap gap-2 items-end">
              <div>
                <label className="text-xs font-medium text-linkText block mb-1">{t("production:new_status")}</label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-3 text-sm focus:outline-0">
                  {PRODUCTION_STATUS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              {newStatus === "Completed" && (
                <div>
                  <label className="text-xs font-medium text-linkText block mb-1">{t("production:completed_date")}</label>
                  <input type="date" value={completedDate} onChange={(e) => setCompletedDate(e.target.value)}
                    className="h-9 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-3 text-sm focus:outline-0" />
                </div>
              )}
              <button type="button" onClick={handleStatusUpdate}
                className="h-9 px-4 rounded-lg bg-teal-500 text-white text-sm font-semibold hover:bg-teal-600">
                <FiCheck className="inline h-4 w-4 mr-1" />{t("save")}
              </button>
              <button type="button" onClick={() => setShowStatusForm(false)}
                className="h-9 px-3 rounded-lg bg-slate-200 dark:bg-white/20 text-slate-600 dark:text-white text-sm">
                {t("cancel")}
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          {/* Output info */}
          <div className={panelCls}>
            <h2 className="text-base font-bold text-slate-800 dark:text-white mb-4">{t("production:preview_output")}</h2>
            <dl className="space-y-3 text-sm">
              {[
                { label: t("production:finished_output"), value: v ? variantOptionLabel(v) : "—" },
                { label: t("production:output_quantity"),  value: order.outputQuantity ?? "—" },
                { label: t("production:completed_date"),   value: order.completedDate || "—" },
              ].map((f) => (
                <div key={f.label} className="flex justify-between gap-4">
                  <dt className="text-mutedForeground">{f.label}</dt>
                  <dd className="font-medium text-slate-800 dark:text-white/90 text-end">{f.value}</dd>
                </div>
              ))}
            </dl>
            {order.notes && (
              <div className="mt-5 pt-5 border-t border-slate-200 dark:border-white/15">
                <p className="text-sm text-mutedForeground mb-1">{t("production:notes")}</p>
                <p className="text-slate-700 dark:text-white/85 text-sm whitespace-pre-wrap">{order.notes}</p>
              </div>
            )}
          </div>

          {/* Consumption summary */}
          <div className={panelCls.replace("!border-l-[var(--color-btnPrimary)]", "!border-l-purple-400")}>
            <h2 className="text-base font-bold text-slate-800 dark:text-white mb-4">{t("production:consumption_summary")}</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">{t("production:total_materials")}</span>
                <span className="font-semibold">{(order.rawLines || []).length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t("production:actual_entered")}</span>
                <span className={`font-semibold ${allActualEntered ? "text-emerald-600" : "text-amber-600"}`}>
                  {(order.rawLines || []).filter((l) => l.actualQuantity !== null && l.actualQuantity !== "").length} / {(order.rawLines || []).length}
                </span>
              </div>
              {!allActualEntered && order.status === "In progress" && (
                <p className="text-xs text-amber-600 flex items-center gap-1 mt-2">
                  <FiAlertTriangle className="h-3.5 w-3.5" />{t("production:enter_actual_hint")}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Raw materials: planned vs actual */}
        <div className={panelCls}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-slate-800 dark:text-white">
              {t("production:raw_materials")} ({(order.rawLines || []).length})
            </h2>
            {canEdit && (
              <p className="text-xs text-slate-400">{t("production:click_pencil_to_enter")}</p>
            )}
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="bg-[var(--color-btnPrimary)]">
                  {[t("production:material_name"), t("production:material_sku"), t("production:planned_qty"), t("product:unit"), t("production:actual_qty"), t("production:variance"), ""].map((h) => (
                    <th key={h} className="px-3 py-2.5 text-start text-xs font-semibold text-white/90">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(order.rawLines || []).map((line) => {
                  const disp = rawLineDisplay(line);
                  const isEditing = editingLine === line.id;
                  const variance = line.actualQuantity !== null && line.actualQuantity !== ""
                    ? Number(line.actualQuantity) - Number(line.quantity)
                    : null;
                  const varPct = variance !== null && Number(line.quantity)
                    ? ((variance / Number(line.quantity)) * 100).toFixed(1)
                    : null;

                  return (
                    <tr key={line.id} className="border-t border-slate-100 dark:border-white/5">
                      <td className="px-3 py-2.5 font-medium">{disp.materialName}</td>
                      <td className="px-3 py-2.5 font-mono text-xs text-slate-500">{disp.sku}</td>
                      <td className="px-3 py-2.5 tabular-nums text-slate-700 dark:text-white">{fmtNum(line.quantity)}</td>
                      <td className="px-3 py-2.5 text-slate-500">{disp.unit}</td>
                      {/* Actual qty */}
                      <td className="px-3 py-2.5">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <input type="number" min="0" step="any" value={editingVal}
                              onChange={(e) => setEditingVal(e.target.value)} autoFocus
                              className="w-20 h-7 rounded border border-teal-300 bg-teal-50 dark:bg-teal-500/10 px-1.5 text-xs focus:outline-0" />
                            <button type="button" onClick={() => handleSaveActual(line.id)} className="text-emerald-600"><FiCheck className="h-3.5 w-3.5" /></button>
                            <button type="button" onClick={() => setEditingLine(null)} className="text-slate-400"><FiX className="h-3.5 w-3.5" /></button>
                          </div>
                        ) : (
                          <span className={`font-semibold ${line.actualQuantity != null && line.actualQuantity !== "" ? varianceClass(line.quantity, line.actualQuantity) : "text-slate-400"}`}>
                            {line.actualQuantity != null && line.actualQuantity !== "" ? fmtNum(line.actualQuantity) : t("production:not_entered")}
                          </span>
                        )}
                      </td>
                      {/* Variance */}
                      <td className="px-3 py-2.5">
                        {variance !== null ? (
                          <div className="text-xs">
                            <span className={`font-semibold ${varianceClass(line.quantity, line.actualQuantity)}`}>
                              {variance >= 0 ? "+" : ""}{fmtNum(variance)}
                            </span>
                            {varPct !== null && <span className="ml-1 text-slate-400">({varPct >= 0 ? "+" : ""}{varPct}%)</span>}
                          </div>
                        ) : <span className="text-slate-300">—</span>}
                      </td>
                      {/* Edit button */}
                      <td className="px-3 py-2.5">
                        {canEdit && !isEditing && (
                          <button type="button" onClick={() => { setEditingLine(line.id); setEditingVal(String(line.actualQuantity ?? "")); }}
                            className="text-slate-400 hover:text-teal-600 transition-colors">
                            <FiEdit2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            {t("production:variance_note")}
          </p>
        </div>

        {order.costCalculation && (
          <div className={`${panelCls.replace("!border-l-[var(--color-btnPrimary)]", "!border-l-emerald-400")} mt-6`}>
            <h2 className="text-base font-bold text-slate-800 dark:text-white mb-1">{t("production:cost_calculation")}</h2>
            <p className="text-sm text-slate-500 dark:text-white/60 mb-5">{t("production:cost_calculation_desc")}</p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: t("production:total_raw_cost"), value: fmtNum(order.costCalculation.totalRawCost) },
                { label: t("production:batch_unit_cost"), value: fmtNum(order.costCalculation.unitCostThisBatch) },
                { label: t("production:previous_stock_qty"), value: fmtNum(order.costCalculation.previousQty) },
                { label: t("production:new_average_cost"), value: fmtNum(order.costCalculation.newAverageCost) },
              ].map((c) => (
                <div key={c.label} className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-500/20 bg-emerald-50 dark:bg-emerald-500/10">
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">{c.label}</p>
                  <p className="font-bold text-lg text-slate-900 dark:text-white mt-0.5">{c.value}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-3">{t("production:cost_calculation_note")}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductionDetail;
