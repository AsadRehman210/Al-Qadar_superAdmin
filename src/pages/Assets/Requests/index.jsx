import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { FiArrowLeft, FiArrowRight, FiPlus, FiCheck, FiX, FiPackage } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import SelectDropdown from "components/SelectDropdown";
import AdminMerchantFilter from "components/AdminMerchantFilter";
import { matchesScope } from "global/scopeFilter";
import { checkRoleAuth } from "global/helper";
import { FAKE_EMPLOYEES } from "pages/Employees/employeesFakeData";
import {
  getAssetRequests,
  createAssetRequest,
  decideAssetRequest,
  fulfillAssetRequest,
  getAssets,
  categoryNameById,
  FAKE_ASSET_CATEGORIES,
  REQUEST_STATUS_OPTIONS,
  REQUEST_PRIORITY_OPTIONS,
} from "../assetFakeData";


const statusClass = (s) => {
  const m = {
    Pending: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
    Approved: "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300",
    Rejected: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
    Fulfilled: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  };
  return m[s] || m.Pending;
};

const priorityClass = (p) => {
  const m = {
    Low: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-white/60",
    Normal: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
    High: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
    Urgent: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  };
  return m[p] || m.Normal;
};

const AssetRequests = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isRTL = i18n.language === "ar";
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const [statusFilter, setStatusFilter] = useState("all");
  const [scope, setScope] = useState({ adminId: null, merchantId: null });
  const [showForm, setShowForm] = useState(false);
  const [emp, setEmp] = useState(null);
  const [category, setCategory] = useState(null);
  const [priority, setPriority] = useState({ id: "Normal", title: "Normal" });
  const [justification, setJustification] = useState("");

  const [fulfillingId, setFulfillingId] = useState(null);
  const [fulfillAsset, setFulfillAsset] = useState(null);
  const [decidingId, setDecidingId] = useState(null);
  const [decisionNotes, setDecisionNotes] = useState("");

  const requests = useMemo(() => getAssetRequests(), [tick]);
  const allAssets = useMemo(() => getAssets(), [tick]);

  const statusOptions = useMemo(
    () => [{ id: "all", title: t("asset:filter_all") }, ...REQUEST_STATUS_OPTIONS.map((s) => ({ id: s, title: s }))],
    [t],
  );
  const empOptions = useMemo(
    () => FAKE_EMPLOYEES.filter((e) => e.status === "active").map((e) => ({ id: e._id, title: `${e.name} (${e.employee_id})` })),
    [],
  );
  const categoryOptions = useMemo(
    () => FAKE_ASSET_CATEGORIES.filter((c) => c.status === "Active").map((c) => ({ id: c.id, title: `${c.code} — ${c.name}` })),
    [],
  );
  const priorityOptions = useMemo(() => REQUEST_PRIORITY_OPTIONS.map((p) => ({ id: p, title: p })), []);

  const filteredRequests = requests.filter(
    (r) => (statusFilter === "all" || r.status === statusFilter) && matchesScope(r, scope),
  );

  const availableAssetsFor = (categoryId) =>
    allAssets
      .filter((a) => a.categoryId === categoryId && !a.assignedToId && a.status !== "Disposed")
      .map((a) => ({ id: a.id, title: `${a.name} (${a.assetTag})` }));

  const resetForm = () => {
    setEmp(null); setCategory(null); setPriority({ id: "Normal", title: "Normal" }); setJustification("");
  };

  const handleCreate = () => {
    if (!emp || !category) { toast.error(t("asset:request_fields_required")); return; }
    createAssetRequest({
      employeeId: emp.id,
      employeeName: FAKE_EMPLOYEES.find((e) => e._id === emp.id)?.name || "",
      categoryId: category.id,
      justification,
      priority: priority?.id || "Normal",
    });
    toast.success(t("asset:request_submitted"));
    resetForm();
    setShowForm(false);
    refresh();
  };

  const openDecide = (id) => { setDecidingId(id); setDecisionNotes(""); };
  const handleDecide = (id, status) => {
    decideAssetRequest(id, { status, decidedBy: "Admin", decisionNotes });
    toast.success(status === "Approved" ? t("asset:request_approved") : t("asset:request_rejected"));
    setDecidingId(null);
    refresh();
  };

  const openFulfill = (id) => { setFulfillingId(id); setFulfillAsset(null); };
  const handleFulfill = (id) => {
    if (!fulfillAsset) return;
    fulfillAssetRequest(id, fulfillAsset.id);
    toast.success(t("asset:request_fulfilled"));
    setFulfillingId(null);
    refresh();
  };

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 flex flex-wrap items-center gap-4 dark:text-white">
          <Button type="button" onClick={() => navigate("/assets")} icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 dark:bg-white/10 dark:border-white/20" iconClass="!text-lg" />
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-bold">{t("asset:requests_title")}</h1>
            <p className="text-mutedForeground">{t("asset:requests_desc")}</p>
          </div>
          {checkRoleAuth() && (
            <Button type="button" title={t("asset:new_request")} icon={FiPlus} onClick={() => setShowForm((v) => !v)}
              className="!w-auto !rounded-lg !h-11 !px-5 !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600" />
          )}
        </div>

        {showForm && (
          <div className="mb-6 bg-white dark:bg-white/10 border border-slate-200 dark:border-white/20 rounded-3xl p-7 space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">{t("asset:new_request")}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-linkText block mb-1">{t("asset:employee")} *</label>
                <SelectDropdown data={empOptions} selected={emp} setSelected={setEmp} />
              </div>
              <div>
                <label className="text-xs font-medium text-linkText block mb-1">{t("asset:category")} *</label>
                <SelectDropdown data={categoryOptions} selected={category} setSelected={setCategory} />
              </div>
              <div>
                <label className="text-xs font-medium text-linkText block mb-1">{t("asset:priority")}</label>
                <SelectDropdown data={priorityOptions} selected={priority} setSelected={setPriority} hideClear />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="text-xs font-medium text-linkText block mb-1">{t("asset:justification")}</label>
                <input value={justification} onChange={(e) => setJustification(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-3 text-sm focus:outline-0 focus:border-teal-500" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="button" title={t("asset:submit_request")} onClick={handleCreate}
                className="!w-auto !rounded-lg !h-10 !px-4 !border-0 !text-white !bg-teal-500 hover:!bg-teal-600" />
              <Button type="button" title={t("cancel")} onClick={() => setShowForm(false)}
                className="!w-auto !rounded-lg !h-10 !px-4 !bg-slate-100 dark:!bg-white/10 !text-slate-600 dark:!text-white" />
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-7">
          <div className="mb-5 flex flex-wrap gap-3 items-start">
            <div className="w-full sm:w-[220px]">
              <SelectDropdown
                data={statusOptions}
                selected={statusOptions.find((o) => o.id === statusFilter) || statusOptions[0]}
                setSelected={(opt) => setStatusFilter(opt?.id ?? "all")}
                hideClear
                classes="!h-11 !rounded-lg"
              />
            </div>
            <AdminMerchantFilter onChange={setScope} />
          </div>

          {!filteredRequests.length ? (
            <p className="text-slate-400 text-sm py-10 text-center">{t("asset:no_requests")}</p>
          ) : (
            <div className="space-y-3">
              {filteredRequests.map((r) => (
                <div key={r.id} className="p-5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-slate-800 dark:text-white">{r.employeeName}</p>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusClass(r.status)}`}>{r.status}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${priorityClass(r.priority)}`}>{r.priority}</span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-white/60 mt-1">
                        {categoryNameById(r.categoryId)} · {t("asset:requested_on")} {r.requestedDate}
                      </p>
                      {r.justification && <p className="text-sm text-slate-600 dark:text-white/70 mt-1">{r.justification}</p>}
                      {r.decidedBy && (
                        <p className="text-xs text-slate-400 mt-1">
                          {r.status} {t("asset:by")} {r.decidedBy} · {r.decidedDate}{r.decisionNotes ? ` · ${r.decisionNotes}` : ""}
                        </p>
                      )}
                    </div>
                    {checkRoleAuth() && r.status === "Pending" && (
                      <div className="flex gap-2 shrink-0">
                        <button type="button" onClick={() => openDecide(r.id)}
                          className="px-3 py-1.5 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/20 text-sm font-semibold text-slate-700 dark:text-white hover:bg-slate-100">
                          {t("asset:review")}
                        </button>
                      </div>
                    )}
                    {checkRoleAuth() && r.status === "Approved" && (
                      <button type="button" onClick={() => openFulfill(r.id)}
                        className="px-3 py-1.5 rounded-lg bg-teal-500 text-white text-sm font-semibold hover:bg-teal-600 shrink-0 flex items-center gap-1.5">
                        <FiPackage className="h-3.5 w-3.5" /> {t("asset:fulfill_request")}
                      </button>
                    )}
                  </div>

                  {decidingId === r.id && (
                    <div className="mt-4 p-4 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3">
                      <input value={decisionNotes} onChange={(e) => setDecisionNotes(e.target.value)}
                        placeholder={t("asset:decision_notes")}
                        className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-3 text-sm focus:outline-0 focus:border-teal-500" />
                      <div className="flex gap-2">
                        <button type="button" onClick={() => handleDecide(r.id, "Approved")}
                          className="px-4 py-1.5 rounded-lg bg-emerald-500 text-white text-sm font-semibold hover:bg-emerald-600 flex items-center gap-1.5">
                          <FiCheck className="h-3.5 w-3.5" /> {t("asset:approve")}
                        </button>
                        <button type="button" onClick={() => handleDecide(r.id, "Rejected")}
                          className="px-4 py-1.5 rounded-lg bg-rose-500 text-white text-sm font-semibold hover:bg-rose-600 flex items-center gap-1.5">
                          <FiX className="h-3.5 w-3.5" /> {t("asset:reject")}
                        </button>
                        <button type="button" onClick={() => setDecidingId(null)}
                          className="px-4 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-sm font-semibold text-slate-600 dark:text-white">
                          {t("cancel")}
                        </button>
                      </div>
                    </div>
                  )}

                  {fulfillingId === r.id && (
                    <div className="mt-4 p-4 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3">
                      <label className="text-xs font-medium text-linkText block mb-1">{t("asset:select_asset_to_assign")}</label>
                      <SelectDropdown
                        data={availableAssetsFor(r.categoryId)}
                        selected={fulfillAsset}
                        setSelected={setFulfillAsset}
                        emptyMessage={t("asset:no_available_assets")}
                      />
                      <div className="flex gap-2">
                        <Button type="button" title={t("asset:confirm_assign")} onClick={() => handleFulfill(r.id)} disabled={!fulfillAsset}
                          className="!w-auto !rounded-lg !h-9 !px-4 !border-0 !text-white !bg-teal-500 hover:!bg-teal-600 disabled:opacity-40" />
                        <Button type="button" title={t("cancel")} onClick={() => setFulfillingId(null)}
                          className="!w-auto !rounded-lg !h-9 !px-4 !bg-slate-100 dark:!bg-white/10 !text-slate-600 dark:!text-white" />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssetRequests;
