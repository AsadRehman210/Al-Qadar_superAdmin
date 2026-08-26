import { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { FiArrowLeft, FiPlus, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import SelectDropdown from "components/SelectDropdown";
import AdminMerchantFilter from "components/AdminMerchantFilter";
import { getWarehouses, getTransfers, createTransfer, approveTransfer, scopeOfWarehouse } from "../warehouseFakeData";
import { getStockRows } from "../../Inventory/Stock/stockFakeData";
import { matchesScope } from "global/scopeFilter";

const statusBadge = (s) => {
  if (s === "Completed") return "bg-emerald-100 text-emerald-700";
  if (s === "Pending")   return "bg-amber-100 text-amber-700";
  if (s === "Cancelled") return "bg-red-100 text-red-700";
  return "bg-slate-100 text-slate-500";
};

// ── Add Transfer Form ─────────────────────────────────────────────────────────
const AddTransferForm = ({ onSaved, onCancel }) => {
  const { t } = useTranslation("warehouse");
  const [searchParams] = useSearchParams();

  const warehouses = useMemo(() => getWarehouses().filter((w) => w.status === "Active"), []);
  const warehouseOpts = useMemo(() => warehouses.map((w) => ({ id: w.id, title: `${w.code} — ${w.name}` })), [warehouses]);
  const stockRows     = useMemo(() => getStockRows(), []);
  const productOpts   = useMemo(() => stockRows.map((r) => ({ id: r.id, title: `${r.sku} — ${r.productName}${r.variantName !== "—" ? ` (${r.variantName})` : ""}` })), [stockRows]);

  const defaultFromId = searchParams.get("from") || "";
  const [fromWh, setFromWh] = useState(() => warehouseOpts.find((w) => w.id === defaultFromId) || warehouseOpts[0]);
  const [toWh,   setToWh]   = useState(warehouseOpts[1] || warehouseOpts[0]);
  const [date,   setDate]   = useState(new Date().toISOString().split("T")[0]);
  const [notes,  setNotes]  = useState("");
  const [items,  setItems]  = useState([{ productId: "", qty: 1 }]);

  const addItem    = () => setItems((prev) => [...prev, { productId: "", qty: 1 }]);
  const removeItem = (i) => setItems((prev) => prev.filter((_, idx) => idx !== i));
  const updateItem = (i, field, value) => setItems((prev) => prev.map((it, idx) => idx === i ? { ...it, [field]: value } : it));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (fromWh?.id === toWh?.id) { toast.error(t("same_warehouse_error")); return; }
    const fromWH = warehouses.find((w) => w.id === fromWh?.id);
    const toWH   = warehouses.find((w) => w.id === toWh?.id);
    const resolvedItems = items.filter((it) => it.productId).map((it) => {
      const row = stockRows.find((r) => r.id === it.productId);
      return { productId: row?.id, productName: row?.productName, sku: row?.sku, variantName: row?.variantName, qty: Number(it.qty), unit: "pcs" };
    });
    createTransfer({ fromWarehouseId: fromWh.id, fromWarehouseName: fromWH?.name, toWarehouseId: toWh.id, toWarehouseName: toWH?.name, date, notes, items: resolvedItems });
    toast.success(t("transfer_created"));
    onSaved?.();
  };

  const inputCls = "w-full h-[40px] px-3 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 dark:text-white";
  const labelCls = "text-xs font-medium text-slate-600 dark:text-white/60 mb-1 block";

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-white/10 rounded-3xl border border-slate-200 dark:border-white/20 p-8 border-l-4 !border-l-[var(--color-btnPrimary)]">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 pb-2 border-b border-slate-200 dark:border-white/10">{t("transfer_details")}</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div>
          <label className={labelCls}>{t("from_warehouse")} *</label>
          <SelectDropdown data={warehouseOpts} selected={fromWh} setSelected={setFromWh} hideClear classes="!h-[46px] !rounded-lg" />
        </div>
        <div>
          <label className={labelCls}>{t("to_warehouse")} *</label>
          <SelectDropdown data={warehouseOpts} selected={toWh} setSelected={setToWh} hideClear classes="!h-[46px] !rounded-lg" />
        </div>
        <div>
          <label className={labelCls}>{t("transfer_date")} *</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} required />
        </div>
        <div className="md:col-span-3">
          <label className={labelCls}>{t("notes")}</label>
          <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} placeholder={t("notes_placeholder")} />
        </div>
      </div>

      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-200 dark:border-white/10">{t("items")}</h3>
      <div className="space-y-3 mb-6">
        {items.map((item, i) => (
          <div key={i} className="grid grid-cols-1 md:grid-cols-5 gap-3 p-3 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/10">
            <div className="md:col-span-3">
              <label className={labelCls}>{t("product")}</label>
              <SelectDropdown
                data={productOpts}
                selected={productOpts.find((p) => p.id === item.productId) || null}
                setSelected={(opt) => updateItem(i, "productId", opt?.id || "")}
                hideClear
                classes="!h-[40px] !rounded-lg"
              />
            </div>
            <div>
              <label className={labelCls}>{t("qty")}</label>
              <input type="number" min={1} value={item.qty} onChange={(e) => updateItem(i, "qty", e.target.value)} className={inputCls} />
            </div>
            <div className="flex items-end">
              <button type="button" onClick={() => removeItem(i)} disabled={items.length === 1} className="h-10 w-10 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-100 disabled:opacity-30">
                <FiTrash2 size={15} />
              </button>
            </div>
          </div>
        ))}
        <button type="button" onClick={addItem} className="flex items-center gap-2 text-sm text-teal-600 dark:text-teal-400 hover:underline font-medium">
          <FiPlus size={14} />{t("add_item")}
        </button>
      </div>

      <div className="flex flex-wrap gap-3 justify-end pt-6 border-t border-slate-200 dark:border-white/20">
        <Button type="button" title={t("cancel", { ns: "translation" })} onClick={onCancel} className="!rounded-md !bg-slate-200 dark:!bg-white/20 !text-slate-700 dark:!text-white" />
        <Button type="submit" title={t("create_transfer")} btn="primary" className="!rounded-md !bg-[var(--color-teal-500)] hover:!bg-[var(--color-teal-600)] !border-0" />
      </div>
    </form>
  );
};

// ── Transfers List Page ───────────────────────────────────────────────────────
const StockTransfer = () => {
  const { t }    = useTranslation("warehouse");
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [transfers, setTransfers] = useState(() => getTransfers());
  const [scope, setScope] = useState({ adminId: null, merchantId: null });

  const refresh = () => setTransfers(getTransfers());
  const visibleTransfers = transfers.filter((tr) => matchesScope(scopeOfWarehouse(tr.fromWarehouseId), scope));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button type="button" onClick={() => navigate("/warehouse")} icon={FiArrowLeft} className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md bg-white border border-slate-200 text-slate-700 dark:bg-white/10 dark:border-white/20 dark:text-white/90" iconClass="!text-lg" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight dark:text-white">{t("stock_transfers")}</h1>
            <p className="text-slate-500 dark:text-white/50 text-sm mt-1">{t("transfers_desc")}</p>
          </div>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 h-10 px-4 rounded-xl bg-[var(--color-teal-500)] hover:bg-[var(--color-teal-600)] text-white text-sm font-medium transition-colors">
          <FiPlus size={15} />{t("new_transfer")}
        </button>
      </div>

      <AdminMerchantFilter onChange={setScope} />

      {showForm && <AddTransferForm onSaved={() => { setShowForm(false); refresh(); }} onCancel={() => setShowForm(false)} />}

      <div className="bg-white dark:bg-white/10 rounded-2xl border border-slate-200 dark:border-white/20">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500 dark:text-white/40 border-b border-slate-100 dark:border-white/10">
                <th className="px-6 py-3">{t("transfer_no")}</th>
                <th className="px-4 py-3">{t("date")}</th>
                <th className="px-4 py-3">{t("from")}</th>
                <th className="px-4 py-3">{t("to")}</th>
                <th className="px-4 py-3">{t("items")}</th>
                <th className="px-4 py-3">{t("status")}</th>
                <th className="px-4 py-3">{t("approved_by")}</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {visibleTransfers.map((tr) => (
                <tr key={tr.id} className="border-b border-slate-50 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5">
                  <td className="px-6 py-3 font-mono text-xs text-teal-700 dark:text-teal-300">{tr.transferNo}</td>
                  <td className="px-4 py-3 text-slate-500">{tr.date}</td>
                  <td className="px-4 py-3 text-slate-700 dark:text-white/80">{tr.fromWarehouseName}</td>
                  <td className="px-4 py-3 text-slate-700 dark:text-white/80">{tr.toWarehouseName}</td>
                  <td className="px-4 py-3 text-slate-500">{tr.items?.length}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge(tr.status)}`}>{tr.status}</span></td>
                  <td className="px-4 py-3 text-slate-400">{tr.approvedBy || "—"}</td>
                  <td className="px-4 py-3">
                    {tr.status === "Pending" && (
                      <button onClick={() => { approveTransfer(tr.id, "Warehouse Manager"); refresh(); toast.success(t("transfer_approved")); }} className="text-xs text-teal-600 dark:text-teal-400 hover:underline font-medium">{t("approve")}</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StockTransfer;
