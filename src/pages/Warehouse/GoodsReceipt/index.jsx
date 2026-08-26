import { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { FiArrowLeft, FiPlus, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import SelectDropdown from "components/SelectDropdown";
import AdminMerchantFilter from "components/AdminMerchantFilter";
import { getWarehouses, getGRNs, createGRN, updateGRNStatus, GRN_STATUS_OPTS, scopeOfWarehouse } from "../warehouseFakeData";
import { getStockRows } from "../../Inventory/Stock/stockFakeData";
import { matchesScope } from "global/scopeFilter";

const statusBadge = (s) => {
  if (s === "Received") return "bg-emerald-100 text-emerald-700";
  if (s === "Partial")  return "bg-amber-100 text-amber-700";
  if (s === "Pending")  return "bg-slate-100 text-slate-500";
  return "bg-slate-100 text-slate-500";
};

const AddGRNForm = ({ onSaved, onCancel }) => {
  const { t } = useTranslation("warehouse");
  const [searchParams] = useSearchParams();

  const warehouses    = useMemo(() => getWarehouses().filter((w) => w.status === "Active"), []);
  const warehouseOpts = useMemo(() => warehouses.map((w) => ({ id: w.id, title: `${w.code} — ${w.name}` })), [warehouses]);
  const stockRows     = useMemo(() => getStockRows(), []);
  const productOpts   = useMemo(() => stockRows.map((r) => ({ id: r.variantId, title: `${r.sku} — ${r.productName}${r.variantName !== "—" ? ` (${r.variantName})` : ""}` })), [stockRows]);
  const statusOpts    = GRN_STATUS_OPTS;

  const defaultWhId = searchParams.get("wh") || "";
  const [selWh,     setSelWh]     = useState(() => warehouseOpts.find((w) => w.id === defaultWhId) || warehouseOpts[0]);
  const [selStatus, setSelStatus] = useState(statusOpts[0]);
  const [date,      setDate]      = useState(new Date().toISOString().split("T")[0]);
  const [supplier,  setSupplier]  = useState("");
  const [poRef,     setPoRef]     = useState("");
  const [receivedBy, setReceivedBy] = useState("");
  const [notes,     setNotes]     = useState("");
  const [items,     setItems]     = useState([{ variantId: "", orderedQty: 1, receivedQty: 1, unitCost: 0 }]);

  const addItem    = () => setItems((prev) => [...prev, { variantId: "", orderedQty: 1, receivedQty: 1, unitCost: 0 }]);
  const removeItem = (i) => setItems((prev) => prev.filter((_, idx) => idx !== i));
  const updateItem = (i, field, value) => setItems((prev) => prev.map((it, idx) => idx === i ? { ...it, [field]: value } : it));

  const handleSubmit = (e) => {
    e.preventDefault();
    const wh = warehouses.find((w) => w.id === selWh?.id);
    const resolvedItems = items.filter((it) => it.variantId).map((it) => {
      const row = stockRows.find((r) => r.variantId === it.variantId);
      return { variantId: it.variantId, productId: it.variantId, productName: row?.productName, sku: row?.sku, variantName: row?.variantName, orderedQty: Number(it.orderedQty), receivedQty: Number(it.receivedQty), unitCost: Number(it.unitCost), unit: "pcs" };
    });
    createGRN({ warehouseId: selWh?.id, warehouseName: wh?.name, supplierName: supplier, poReference: poRef, date, receivedBy, notes, status: selStatus?.id, items: resolvedItems });
    toast.success(t("grn_created"));
    onSaved?.();
  };

  const inputCls = "w-full h-[40px] px-3 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 dark:text-white";
  const labelCls = "text-xs font-medium text-slate-600 dark:text-white/60 mb-1 block";

  return (
    <form onSubmit={handleSubmit} className="bg-white dark:bg-white/10 rounded-3xl border border-slate-200 dark:border-white/20 p-8 border-l-4 !border-l-[var(--color-btnPrimary)]">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 pb-2 border-b border-slate-200 dark:border-white/10">{t("grn_details")}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div>
          <label className={labelCls}>{t("warehouse")} *</label>
          <SelectDropdown data={warehouseOpts} selected={selWh} setSelected={setSelWh} hideClear classes="!h-[46px] !rounded-lg" />
        </div>
        <div>
          <label className={labelCls}>{t("date")} *</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${inputCls} h-[46px]`} required />
        </div>
        <div>
          <label className={labelCls}>{t("grn_status")}</label>
          <SelectDropdown data={statusOpts} selected={selStatus} setSelected={setSelStatus} hideClear classes="!h-[46px] !rounded-lg" />
        </div>
        <div>
          <label className={labelCls}>{t("supplier")}</label>
          <input type="text" value={supplier} onChange={(e) => setSupplier(e.target.value)} className={`${inputCls} h-[46px]`} placeholder="Supplier Name" />
        </div>
        <div>
          <label className={labelCls}>PO Reference</label>
          <input type="text" value={poRef} onChange={(e) => setPoRef(e.target.value)} className={`${inputCls} h-[46px]`} placeholder="PO-2025-XXX" />
        </div>
        <div>
          <label className={labelCls}>{t("received_by")}</label>
          <input type="text" value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} className={`${inputCls} h-[46px]`} placeholder="Receiver Name" />
        </div>
        <div className="md:col-span-2 lg:col-span-3">
          <label className={labelCls}>{t("notes")}</label>
          <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className={`${inputCls} h-[46px]`} placeholder="Optional notes..." />
        </div>
      </div>

      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-200 dark:border-white/10">{t("received_items")}</h3>
      <div className="space-y-3 mb-6">
        {items.map((item, i) => (
          <div key={i} className="grid grid-cols-2 md:grid-cols-6 gap-3 p-4 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/10">
            <div className="col-span-2 md:col-span-2">
              <label className={labelCls}>{t("product")} *</label>
              <SelectDropdown data={productOpts} selected={productOpts.find((p) => p.id === item.variantId) || null} setSelected={(opt) => updateItem(i, "variantId", opt?.id || "")} hideClear classes="!h-[40px] !rounded-lg" />
            </div>
            <div>
              <label className={labelCls}>{t("ordered_qty")}</label>
              <input type="number" min={0} value={item.orderedQty} onChange={(e) => updateItem(i, "orderedQty", e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>{t("received_qty")} *</label>
              <input type="number" min={0} value={item.receivedQty} onChange={(e) => updateItem(i, "receivedQty", e.target.value)} className={inputCls} required />
            </div>
            <div>
              <label className={labelCls}>{t("unit_cost")}</label>
              <input type="number" min={0} step="0.01" value={item.unitCost} onChange={(e) => updateItem(i, "unitCost", e.target.value)} className={inputCls} />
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
        <Button type="submit" title={t("create_grn")} btn="primary" className="!rounded-md !bg-[var(--color-teal-500)] hover:!bg-[var(--color-teal-600)] !border-0" />
      </div>
    </form>
  );
};

const GoodsReceipt = () => {
  const { t }    = useTranslation("warehouse");
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [grns, setGrns] = useState(() => getGRNs());
  const [scope, setScope] = useState({ adminId: null, merchantId: null });

  const refresh = () => setGrns(getGRNs());
  const visibleGrns = grns.filter((g) => matchesScope(scopeOfWarehouse(g.warehouseId), scope));

  const handleMarkReceived = (id) => {
    updateGRNStatus(id, "Received");
    toast.success(t("grn_marked_received"));
    refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button type="button" onClick={() => navigate("/warehouse")} icon={FiArrowLeft} className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md bg-white border border-slate-200 text-slate-700 dark:bg-white/10 dark:border-white/20 dark:text-white/90" iconClass="!text-lg" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight dark:text-white">{t("goods_receipt")}</h1>
            <p className="text-slate-500 dark:text-white/50 text-sm mt-1">{t("grn_desc")}</p>
          </div>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 h-10 px-4 rounded-xl bg-[var(--color-teal-500)] hover:bg-[var(--color-teal-600)] text-white text-sm font-medium transition-colors">
          <FiPlus size={15} />{t("new_grn")}
        </button>
      </div>

      <AdminMerchantFilter onChange={setScope} />

      {showForm && <AddGRNForm onSaved={() => { setShowForm(false); refresh(); }} onCancel={() => setShowForm(false)} />}

      <div className="bg-white dark:bg-white/10 rounded-2xl border border-slate-200 dark:border-white/20">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-500 dark:text-white/40 border-b border-slate-100 dark:border-white/10">
                <th className="px-6 py-3">GRN #</th>
                <th className="px-4 py-3">{t("date")}</th>
                <th className="px-4 py-3">{t("warehouse")}</th>
                <th className="px-4 py-3">{t("supplier")}</th>
                <th className="px-4 py-3">PO Ref</th>
                <th className="px-4 py-3">{t("items")}</th>
                <th className="px-4 py-3">{t("received_by")}</th>
                <th className="px-4 py-3">{t("status")}</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {visibleGrns.map((g) => (
                <tr key={g.id} className="border-b border-slate-50 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5">
                  <td className="px-6 py-3 font-mono text-xs text-blue-700 dark:text-blue-300">{g.grnNo}</td>
                  <td className="px-4 py-3 text-slate-500">{g.date}</td>
                  <td className="px-4 py-3 text-slate-700 dark:text-white/80">{g.warehouseName}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-white/70">{g.supplierName || "—"}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">{g.poReference || "—"}</td>
                  <td className="px-4 py-3 text-slate-500">{g.items?.length}</td>
                  <td className="px-4 py-3 text-slate-500">{g.receivedBy || "—"}</td>
                  <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge(g.status)}`}>{g.status}</span></td>
                  <td className="px-4 py-3">
                    {g.status === "Pending" && (
                      <button onClick={() => handleMarkReceived(g.id)} className="text-xs text-teal-600 dark:text-teal-400 hover:underline font-medium">{t("mark_received")}</button>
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

export default GoodsReceipt;
