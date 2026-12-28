import AccountHistory, { Paged } from "components/AccountHistory";
import { askReason } from "global/askReason";
import { localTodayIso } from "global/today";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams, Link } from "react-router";
import { useTranslation } from "react-i18next";
import { TabGroup, TabList, Tab, TabPanels, TabPanel } from "@headlessui/react";
import {
  FiArrowLeft, FiArrowRight, FiEdit2,
  FiUser, FiShoppingBag, FiSettings, FiCreditCard,
  FiAlertCircle, FiPlus, FiClock, FiLock, FiUnlock, FiX,
} from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import { formatImageUrl } from "global/helper";
import { erpGet } from "api/erpClient";
import { erpUrls } from "global/config";
import { billingPaymentMethodOptions } from "global/constant";
import { tenantCurrency } from "global/currency";
import ApiSelectDropdown from "components/ApiSelectDropdown";
import { loadBankAccounts } from "global/dropdownLoaders";
import { buildQuery, isEmptyListResponse } from "api/erpClient";
import {
  fetchAdminById,
  showAdminById,
  showAdminLoading,
  unlockAdminErp,
  unlockOpeningStockAdminErp,
  recordAdminPayment,
  fetchAdminPaymentHistory,
  showAdminPaymentHistory,
  clearAdminPaymentHistory,
} from "store/slices/adminSlice";
import Can from "components/Can";
import { t as i18nT } from "i18next";
import { tv } from "global/translateValue";

const formatTs = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const statusColor = (s) => {
  if (s === "active") return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300";
  if (s === "inactive") return "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-white/50";
  return "bg-slate-100 text-slate-600";
};

const InfoRow = ({ label, value }) => (
  <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-3 border-b border-slate-100 dark:border-white/10 last:border-0 min-w-0">
    <span className="text-sm text-slate-500 dark:text-white/50 sm:w-44 shrink-0">{label}</span>
    <span className="text-sm font-medium text-slate-900 dark:text-white min-w-0 flex-1 break-words">{value || "—"}</span>
  </div>
);

const LogoRow = ({ label, src }) => (
  <div className="flex flex-col sm:flex-row sm:items-center gap-1 py-3 border-b border-slate-100 dark:border-white/10 last:border-0">
    <span className="text-sm text-slate-500 dark:text-white/50 sm:w-44 shrink-0">{label}</span>
    {src ? (
      <img
        src={formatImageUrl(src)}
        alt=""
        className="h-12 w-12 object-contain rounded-md border border-slate-200 dark:border-white/20 bg-white"
      />
    ) : (
      <span className="text-sm font-medium text-slate-900 dark:text-white">—</span>
    )}
  </div>
);

const DEFAULT_THEME_COLOR = "#3643AB";

const ThemeColorRow = ({ label, color, defaultLabel }) => {
  const display = color || DEFAULT_THEME_COLOR;
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-1 py-3 border-b border-slate-100 dark:border-white/10 last:border-0">
      <span className="text-sm text-slate-500 dark:text-white/50 sm:w-44 shrink-0">{label}</span>
      <span className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white">
        <span
          className="inline-block w-6 h-6 rounded-md border border-slate-200 dark:border-white/20 shrink-0"
          style={{ backgroundColor: display }}
        />
        <span>{color || defaultLabel}</span>
      </span>
    </div>
  );
};

const SummaryCard = ({ label, value, color = "teal" }) => {
  const colors = {
    teal: "bg-teal-50 dark:bg-teal-500/10 border-teal-200 dark:border-teal-500/20 text-teal-700 dark:text-teal-300",
    blue: "bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/20 text-blue-700 dark:text-blue-300",
  };
  return (
    <div className={`rounded-2xl border p-4 ${colors[color]}`}>
      <p className="text-xs mb-1 opacity-70">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  );
};

const addMonths = (dateStr, months) => {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split("T")[0];
};

// A payment extends access: the new period starts from the current expiry when
// that is still in the future, not from the payment date — otherwise paying
// early would silently cut the access already paid for.
const extendFrom = (paymentDate, currentExpiry) => {
  const cur = currentExpiry ? String(currentExpiry).slice(0, 10) : "";
  return cur && cur > paymentDate ? cur : paymentDate;
};

// The ledger can mix currencies (platform vs. Admin recordings), so each one is
// totalled on its own instead of being added together.
const totalsByCurrency = (payments) => {
  if (!payments.length) return `0 ${tenantCurrency()}`;
  const totals = {};
  payments.forEach((p) => {
    const c = p.currency || tenantCurrency();
    totals[c] = (totals[c] || 0) + Number(p.amount || 0);
  });
  return Object.entries(totals).map(([c, v]) => `${v.toLocaleString()} ${c}`).join(" + ");
};

const RecordPaymentForm = ({ admin, onClose }) => {
  const { t } = useTranslation("admin");
  const dispatch = useDispatch();
  const currentExpiry = admin.portalExpiryDate ? String(admin.portalExpiryDate).slice(0, 10) : "";
  const [date, setDate] = useState(localTodayIso());
  const [expiryDate, setExpiryDate] = useState(() => addMonths(extendFrom(localTodayIso(), currentExpiry), 1));
  const [expiryTouched, setExpiryTouched] = useState(false);
  const [amount, setAmount] = useState(0);
  const [selMethod, setSelMethod] = useState(null);
  // Platform Bank/Cash account that receives the money (empty = chosen from the method).
  const [selDeposit, setSelDeposit] = useState(null);
  const depositLoader = useMemo(() => loadBankAccounts({ status: "Active" }), []);
  const [ref, setRef] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleDateChange = (v) => {
    setDate(v);
    if (!expiryTouched) setExpiryDate(addMonths(extendFrom(v, currentExpiry), 1));
  };

  const shortensAccess = Boolean(currentExpiry && expiryDate && expiryDate < currentExpiry);

  const handleExpiryChange = (v) => {
    setExpiryDate(v);
    setExpiryTouched(true);
  };

  const today = localTodayIso();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (expiryDate && date && expiryDate < date) {
      toast.error(t("expiry_after_payment", { defaultValue: "Expiry date must be on or after the payment date." }));
      return;
    }
    if (!(Number(amount) > 0)) {
      toast.error(t("amount_positive", { defaultValue: "Amount must be greater than 0." }));
      return;
    }
    if (!selMethod?.id) {
      toast.error(t("select_payment_method", "Please select a payment method."));
      return;
    }
    if (
      shortensAccess &&
      !window.confirm(
        t("confirm_shorten_expiry", {
          defaultValue: "This sets the portal expiry to {{next}}, earlier than the current {{current}}. The admin will lose the access already paid for. Continue?",
          next: expiryDate,
          current: currentExpiry,
        })
      )
    ) {
      return;
    }
    setSubmitting(true);
    try {
      await dispatch(recordAdminPayment({
        id: admin.id,
        data: { amount: Number(amount), method: selMethod?.id, depositAccountId: selDeposit?.id || undefined, reference: ref, notes, date, expiryDate },
      })).unwrap();
      dispatch(fetchAdminPaymentHistory(admin.id));
      dispatch(fetchAdminById(admin.id));
      toast.success(t("payment_recorded"));
      onClose();
    } catch (err) {
      toast.error(err || t("save_failed", { defaultValue: "Something went wrong." }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/20 rounded-2xl p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-slate-900 dark:text-white">{t("record_payment_title")}</h4>
        <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600"><FiX size={18} /></button>
      </div>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <FormInput
          label={t("date")}
          labelClass="!text-xs font-medium text-slate-600 dark:text-white/60"
          type="date"
          required
          max={today}
          value={date}
          onValueChange={handleDateChange}
          inputClass="!h-10 !rounded-lg"
        />
        <FormInput
          label={t("expiry_date", { defaultValue: "Expiry Date" })}
          labelClass="!text-xs font-medium text-slate-600 dark:text-white/60"
          type="date"
          required
          min={date}
          value={expiryDate}
          onValueChange={handleExpiryChange}
          inputClass="!h-10 !rounded-lg"
          helperText={
            shortensAccess ? (
              <span className="text-amber-600 dark:text-amber-300 font-medium">
                {t("expiry_earlier_warning", { defaultValue: "Earlier than the current expiry ({{current}}) — this cuts access.", current: currentExpiry })}
              </span>
            ) : currentExpiry ? (
              t("expiry_current_hint", { defaultValue: "Current expiry: {{current}}", current: currentExpiry })
            ) : undefined
          }
        />
        <FormInput
          label={`${t("amount")} (${tenantCurrency()})`}
          labelClass="!text-xs font-medium text-slate-600 dark:text-white/60"
          type="number"
          decimal
          decimalPlaces={2}
          required
          min={0.01}
          maxLength={10}
          value={amount}
          onValueChange={setAmount}
          inputClass="!h-10 !rounded-lg"
        />
        <SelectDropdown
          label={t("method")}
          labelClass="!text-xs font-medium text-slate-600 dark:text-white/60"
          required
          data={billingPaymentMethodOptions}
          selected={selMethod || {}}
          setSelected={(o) => setSelMethod(o?.id ? o : null)}
          hideClear
          classes="!h-[40px] !rounded-lg"
        />
        <ApiSelectDropdown
          label={t("deposit_to", { defaultValue: "Deposit to (optional)" })}
          labelClass="!text-xs font-medium text-slate-600 dark:text-white/60"
          loadOptions={depositLoader}
          selected={selDeposit || {}}
          setSelected={(v) => setSelDeposit(v?.id ? v : null)}
          placeholder={t("deposit_auto", { defaultValue: "Auto — Cash for cash, otherwise Bank" })}
          classes="!h-[40px] !rounded-lg"
        />
        <FormInput
          label={t("reference")}
          labelClass="!text-xs font-medium text-slate-600 dark:text-white/60"
          value={ref}
          onValueChange={setRef}
          placeholder="TXN-XXXXXX"
          pattern={/[A-Za-z0-9\-/]/}
          minLength={2}
          maxLength={100}
          inputClass="!h-10 !rounded-lg"
        />
        <FormInput
          wrapperClass="sm:col-span-2"
          label={t("notes")}
          labelClass="!text-xs font-medium text-slate-600 dark:text-white/60"
          value={notes}
          onValueChange={setNotes}
          placeholder={i18nT("ui_optional_notes")}
          inputClass="!h-10 !rounded-lg"
        />
        <div className="flex items-end gap-2">
          <button type="submit" disabled={submitting} className="h-10 px-5 whitespace-nowrap rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-medium transition-colors">{t("record_payment")}</button>
          <button type="button" onClick={onClose} className="h-10 px-4 whitespace-nowrap rounded-lg bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-white text-sm font-medium">{t("cancel", { ns: "translation" })}</button>
        </div>
      </form>
    </div>
  );
};

const AdminDetail = () => {
  const { t, i18n } = useTranslation("admin");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const isRTL = i18n.dir() === "rtl";

  const admin = useSelector(showAdminById(id));
  const loading = useSelector(showAdminLoading);
  const payments = useSelector(showAdminPaymentHistory);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockingOpening, setUnlockingOpening] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);

  useEffect(() => {
    // Always fetch full detail — the list page's Redux cache only carries
    // the lighter list DTO (see admin-service.getAll), missing fields this
    // page needs (country, city, address, phone, etc).
    dispatch(fetchAdminById(id));
    return () => dispatch(clearAdminPaymentHistory());
  }, [dispatch, id]);

  useEffect(() => {
    if (admin?.id === id) dispatch(fetchAdminPaymentHistory(id));
  }, [dispatch, id, admin?.id]);

  const handleUnlock = async () => {
    setUnlocking(true);
    try {
      const reason = await askReason(t, t("merchant:history_reason_unlock"));
      if (!reason) return;
      await dispatch(unlockAdminErp({ id, reason })).unwrap();
      toast.success(t("account_unlocked", { defaultValue: "Account unlocked successfully." }));
    } catch (err) {
      toast.error(err || t("action_failed", { ns: "translation", defaultValue: "Action failed." }));
    } finally {
      setUnlocking(false);
    }
  };

  const handleUnlockOpeningStock = async () => {
    setUnlockingOpening(true);
    try {
      const reason = await askReason(t, t("merchant:history_reason_stock"));
      if (!reason) return;
      await dispatch(unlockOpeningStockAdminErp({ id, reason })).unwrap();
      toast.success(t("opening_stock_unlocked", { ns: "admin" }));
    } catch (err) {
      toast.error(err || t("action_failed", { ns: "translation", defaultValue: "Action failed." }));
    } finally {
      setUnlockingOpening(false);
    }
  };

  const [merchants, setMerchants] = useState([]);
  const [merchantsLoading, setMerchantsLoading] = useState(false);

  useEffect(() => {
    if (!admin?.id) return;
    setMerchantsLoading(true);
    const query = buildQuery({ adminId: admin.id, page: 1, limit: 50 });
    erpGet(`${erpUrls.merchants}?${query}`).then((response) => {
      setMerchantsLoading(false);
      if (isEmptyListResponse(response) || !response?.success) {
        setMerchants([]);
        return;
      }
      setMerchants(response.result || []);
    });
  }, [admin?.id]);

  if (!admin) {
    if (loading) {
      return <div className="flex items-center justify-center min-h-[40vh] text-slate-400">{t("loading", { ns: "translation", defaultValue: "Loading..." })}</div>;
    }
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
        <FiAlertCircle size={48} className="text-red-400" />
        <p className="text-lg font-medium text-slate-600 dark:text-white/60">{t("not_found")}</p>
        <Button type="button" title={t("back", { ns: "translation" })} onClick={() => navigate("/admin-management")} btn="primary" />
      </div>
    );
  }

  // Mirrors the backend's isPaymentExpired: no expiry date set counts as
  // expired too, not "never expires"; access is allowed through the end of
  // the expiry date itself (UTC), not just until midnight.
  const isAdminExpired = (() => {
    if (!admin.portalExpiryDate) return true;
    const end = new Date(admin.portalExpiryDate);
    end.setUTCHours(23, 59, 59, 999);
    return Date.now() > end.getTime();
  })();

  const tabCls = ({ selected }) =>
    `px-4 py-2.5 text-sm font-medium rounded-xl transition-all outline-none flex items-center gap-2 ${
      selected
        ? "bg-[var(--color-teal-500)] text-white shadow-sm"
        : "text-slate-600 dark:text-white/60 hover:bg-slate-100 dark:hover:bg-white/10"
    }`;

  return (
    <div className="relative min-h-[60vh]">
      <div className="mb-6 flex flex-wrap items-start gap-4 dark:text-white">
        <Button
          type="button"
          onClick={() => navigate("/admin-management")}
          icon={isRTL ? FiArrowRight : FiArrowLeft}
          className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 text-slate-700 dark:bg-white/10 dark:border-white/20 dark:text-white/90 mt-1"
          iconClass="!text-lg"
        />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight">{admin.name}</h1>
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${statusColor(admin.status)}`}>{tv(admin.status)}</span>
            {isAdminExpired && (
              <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300">
                {t("expired")}
              </span>
            )}
            {admin.isLocked && (
              <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300 flex items-center gap-1">
                <FiLock size={11} />{t("locked", { defaultValue: "Locked" })}
              </span>
            )}
          </div>
          <p className="text-slate-500 dark:text-white/50 text-sm">{admin.code} · {admin.companyName || "—"} · {admin.email}</p>
        </div>
        <Can perm="edit_admin_management">
          <Button
            type="button"
            title={t("edit_admin")}
            icon={FiEdit2}
            onClick={() => navigate(`/admin-management/edit/${id}`)}
            btn="primary"
            className="!rounded-md !bg-[var(--color-teal-500)] hover:!bg-[var(--color-teal-600)] !border-0"
          />
        </Can>
      </div>

      <TabGroup>
        <TabList className="flex flex-wrap gap-1 p-1.5 bg-white dark:bg-white/10 rounded-2xl border border-slate-200 dark:border-white/20 mb-6">
          <Tab className={tabCls}><FiUser size={14} />{t("tab_overview")}</Tab>
          <Tab className={tabCls}><FiShoppingBag size={14} />{t("tab_merchants")} <span className="ml-1 text-xs bg-white/20 px-1.5 py-0.5 rounded-full">{admin.merchantCount ?? merchants.length}</span></Tab>
          <Tab className={tabCls}><FiCreditCard size={14} />{t("tab_payments")}</Tab>
          <Tab className={tabCls}><FiSettings size={14} />{t("tab_account")}</Tab>
          <Tab className={tabCls}><FiClock size={14} />{t("merchant:tab_history")}</Tab>
        </TabList>

        <TabPanels>
          <TabPanel>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <SummaryCard label={t("tab_merchants")} value={admin.merchantCount ?? merchants.length} color="blue" />
              <SummaryCard label={t("total_paid")} value={totalsByCurrency(payments)} color="teal" />
            </div>
            <div className="bg-white dark:bg-white/10 rounded-2xl border border-slate-200 dark:border-white/20 p-6">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">{t("basic_info")}</h3>
              <InfoRow label={t("code")} value={admin.code} />
              <InfoRow label={t("name")} value={admin.name} />
              <InfoRow label={t("email")} value={admin.email} />
              <InfoRow label={t("phone")} value={admin.phone} />
              <InfoRow label={t("company")} value={admin.companyName} />
              <LogoRow label={t("logo", { defaultValue: "Logo" })} src={admin.logoUrl} />
              <InfoRow label={t("currency", { defaultValue: "Currency" })} value={admin.currency} />
              <InfoRow
                label={t("portal_expiry")}
                value={
                  admin.portalExpiryDate
                    ? `${String(admin.portalExpiryDate).slice(0, 10)}${isAdminExpired ? ` (${t("expired")})` : ""}`
                    : `— (${t("expired")})`
                }
              />
              <ThemeColorRow
                label={t("theme_color", { defaultValue: "Theme color" })}
                color={admin.themeColor}
                defaultLabel={`${DEFAULT_THEME_COLOR} (${t("use_default", { defaultValue: "Use default" })})`}
              />
              <InfoRow label={t("country")} value={admin.country} />
              <InfoRow label={t("city")} value={admin.city} />
              <InfoRow label={t("address")} value={admin.address} />
              <InfoRow label={t("tax_number", { defaultValue: "Tax Number" })} value={admin.taxNumber} />
              {admin.website && <InfoRow label={t("website", { defaultValue: "Website" })} value={admin.website} />}
            </div>
          </TabPanel>

          <TabPanel>
            <div className="bg-white dark:bg-white/10 rounded-2xl border border-slate-200 dark:border-white/20">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-white/10">
                <h3 className="font-semibold text-slate-900 dark:text-white">{t("merchants_list")}</h3>
                <Can perm="add_merchant_management">
                  <Link
                    to="/merchant-management/add"
                    className="flex items-center gap-1.5 text-sm text-teal-600 dark:text-teal-400 hover:underline font-medium"
                  >
                    <FiPlus size={14} />{t("add_merchant")}
                  </Link>
                </Can>
              </div>
              {merchantsLoading ? (
                <div className="flex items-center justify-center py-16 text-slate-400">{t("loading", { ns: "translation", defaultValue: "Loading..." })}</div>
              ) : merchants.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
                  <FiShoppingBag size={36} />
                  <p className="text-sm">{t("no_merchants")}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs font-medium text-slate-500 dark:text-white/40 border-b border-slate-100 dark:border-white/10">
                        <th className="px-6 py-3">{t("merchant_code")}</th>
                        <th className="px-4 py-3">{t("name")}</th>
                        <th className="px-4 py-3">{t("merchant_category")}</th>
                        <th className="px-4 py-3">{t("merchant_status")}</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {merchants.map((m) => (
                        <tr key={m.id} className="border-b border-slate-50 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5">
                          <td className="px-6 py-3 font-mono text-xs text-slate-500">{m.code}</td>
                          <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{m.name}</td>
                          <td className="px-4 py-3 text-slate-500">{m.businessCategory || "—"}</td>
                          <td className="px-4 py-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusColor(m.status)}`}>{tv(m.status)}</span>
                          </td>
                          <td className="px-4 py-3">
                            <Link to={`/merchant-management/detail/${m.id}`} className="text-teal-600 dark:text-teal-400 hover:underline text-xs font-medium">{t("view", { ns: "translation" })}</Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </TabPanel>

          {/* ── Payments ── */}
          <TabPanel>
            <div className="grid grid-cols-2 md:grid-cols-2 gap-4 mb-6">
              <SummaryCard label={t("total_paid")} value={totalsByCurrency(payments)} color="teal" />
              <SummaryCard label={t("portal_expiry")} value={admin.portalExpiryDate ? String(admin.portalExpiryDate).slice(0, 10) : "—"} color="blue" />
            </div>

            {!showRecordForm ? (
              <Can perm="add_admin_management">
                <div className="flex justify-end mb-4">
                  <button
                    type="button"
                    onClick={() => setShowRecordForm(true)}
                    className="flex items-center gap-2 h-9 px-4 rounded-xl bg-[var(--color-teal-500)] hover:bg-[var(--color-teal-600)] text-white text-sm font-medium transition-colors"
                  >
                    <FiPlus size={14} />{t("record_payment")}
                  </button>
                </div>
              </Can>
            ) : (
              <RecordPaymentForm admin={admin} onClose={() => setShowRecordForm(false)} />
            )}

            <div className="bg-white dark:bg-white/10 rounded-2xl border border-slate-200 dark:border-white/20 mb-5">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-white/10">
                <h3 className="font-semibold text-slate-900 dark:text-white">{t("received_payments")}</h3>
              </div>
              {payments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-2 text-slate-400">
                  <FiCreditCard size={32} />
                  <p className="text-sm">{t("no_payments", { defaultValue: "No payments recorded yet" })}</p>
                </div>
              ) : (
                <Paged items={payments}>
                {(visible) => (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs font-medium text-slate-500 dark:text-white/40 border-b border-slate-100 dark:border-white/10">
                        <th className="px-6 py-3">{t("date")}</th>
                        <th className="px-4 py-3">{t("expiry_date", { defaultValue: "Expiry Date" })}</th>
                        <th className="px-4 py-3">{t("amount")}</th>
                        <th className="px-4 py-3">{t("method")}</th>
                        <th className="px-4 py-3">{t("reference")}</th>
                        <th className="px-4 py-3">{t("notes")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((p) => (
                        <tr key={p.id} className="border-b border-slate-50 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5">
                          <td className="px-6 py-3 text-slate-600 dark:text-white/70">{p.periodStart ? String(p.periodStart).slice(0, 10) : "—"}</td>
                          <td className="px-4 py-3 text-slate-600 dark:text-white/70">{p.periodEnd ? String(p.periodEnd).slice(0, 10) : "—"}</td>
                          <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{p.amount?.toLocaleString()} {p.currency || admin.currency || "SAR"}</td>
                          <td className="px-4 py-3 text-slate-600 dark:text-white/70">{p.method || "—"}</td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-400">{p.reference || "—"}</td>
                          <td className="px-4 py-3 text-slate-400 text-xs">{p.notes || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                )}
                </Paged>
              )}
            </div>
          </TabPanel>

          <TabPanel>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white dark:bg-white/10 rounded-2xl border border-slate-200 dark:border-white/20 p-6">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">{t("account_info")}</h3>
                <InfoRow label={i18nT("ui_username")} value={admin.email} />
                <InfoRow label={t("status")} value={admin.status ? admin.status.charAt(0).toUpperCase() + admin.status.slice(1) : admin.status} />
                <InfoRow label={t("created_at")} value={formatTs(admin.createdAt)} />
                <InfoRow label={t("last_login")} value={admin.last_login ? String(admin.last_login).slice(0, 10) : "—"} />
                {admin.isLocked && (
                  <div className="mt-4 p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20">
                    <p className="text-sm text-red-700 dark:text-red-300 mb-3 flex items-center gap-2">
                      <FiLock size={14} />
                      {t("locked_hint", { defaultValue: "This account is locked after 5 failed login attempts (15 minutes)." })}
                    </p>
                    <Can perm="edit_admin_management">
                      <Button
                        type="button"
                        title={t("unlock_account", { defaultValue: "Unlock Account" })}
                        icon={FiUnlock}
                        onClick={handleUnlock}
                        loading={unlocking}
                        disabled={unlocking}
                        className="!w-auto !rounded-md !bg-red-600 hover:!bg-red-700 !border-0 !text-white"
                      />
                    </Can>
                  </div>
                )}
                {admin.openingStockImported && (
                  <div className="mt-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                    <p className="text-sm text-amber-800 dark:text-amber-200 mb-3">
                      {t("unlock_opening_stock_hint", { ns: "admin" })}
                    </p>
                    {admin.openingStockImportedAt && (
                      <p className="text-xs text-amber-700 dark:text-amber-300/80 mb-3">
                        {t("opening_imported_on", { ns: "admin", date: String(admin.openingStockImportedAt).slice(0, 10) })}
                      </p>
                    )}
                    <Can perm="edit_admin_management">
                      <Button
                        type="button"
                        title={t("unlock_opening_stock", { ns: "admin" })}
                        icon={FiUnlock}
                        onClick={handleUnlockOpeningStock}
                        loading={unlockingOpening}
                        disabled={unlockingOpening}
                        className="!w-auto !rounded-md !bg-amber-600 hover:!bg-amber-700 !border-0 !text-white"
                      />
                    </Can>
                  </div>
                )}
              </div>
              <div className="bg-white dark:bg-white/10 rounded-2xl border border-slate-200 dark:border-white/20 p-6">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">{t("credentials")}</h3>
                {/* Only what the system really tracks: there is no email
                    verification and no password-change date, so neither is shown. */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-white/5 rounded-xl">
                    <FiUser className="text-teal-500 shrink-0" size={18} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{t("login_email", { defaultValue: "Login email" })}</p>
                      <p className="text-xs text-slate-400 break-words">{admin.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-white/5 rounded-xl">
                    <FiLock className="text-slate-400 shrink-0" size={18} />
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{t("password", { defaultValue: "Password" })}</p>
                      <p className="text-xs text-slate-400">{t("password_hidden_hint", { defaultValue: "Hidden for security. Set a new one from Edit Admin." })}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-5 pt-5 border-t border-slate-100 dark:border-white/10">
                  <Can perm="edit_admin_management">
                    <Button
                      type="button"
                      title={t("change_password")}
                      onClick={() => navigate(`/admin-management/edit/${id}`)}
                      className="!rounded-md !bg-slate-100 dark:!bg-white/10 !text-slate-700 dark:!text-white !border-slate-200 dark:!border-white/20 text-sm"
                    />
                  </Can>
                </div>
              </div>
            </div>
          </TabPanel>
          <TabPanel>
            <AccountHistory baseUrl={erpUrls.admins} account={admin} />
          </TabPanel>
        </TabPanels>
      </TabGroup>
    </div>
  );
};

export default AdminDetail;
