import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { FiSave } from "react-icons/fi";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import FormInput from "components/FormInput";
import { checkRoleAuth } from "global/helper";
import { alqadar_role_ids } from "global/alqadarRoles";
import { erpGet, erpPut } from "api/erpClient";
import { erpUrls } from "global/config";
import { refreshSession } from "store/slices/authSlice";
import { fiscalYearRange } from "global/fiscalYear";
import { localTodayIso } from "global/today";

const { view_settings, edit_settings } = alqadar_role_ids;

const inputCls = "w-full h-[46px] px-3 rounded-xl border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-900 dark:text-white";
const formInputCls = "!h-[46px] !rounded-xl";
const labelCls = "text-sm font-medium text-slate-700 dark:text-white/70 mb-1.5 block";
const sectionHead = "text-base font-semibold text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-100 dark:border-white/10";
const cardCls = "bg-white dark:bg-white/10 rounded-2xl border border-slate-200 dark:border-white/20 p-6";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const fyEndIndex = (m) => ((m + 10) % 12) + 1;
// Business time zones offered for the books' calendar (journals posted
// "now" are booked on this zone's date).
const TIMEZONES = [
  "Asia/Riyadh", "Asia/Dubai", "Asia/Qatar", "Asia/Bahrain", "Asia/Kuwait", "Asia/Muscat",
  "Asia/Karachi", "Asia/Kolkata", "Africa/Cairo", "Europe/London", "UTC",
];

// Settings for the Super Admin's own platform books: fiscal year (default
// period of Financial Reports / Budget vs Actual), the books' time zone and
// the closing date. The currency is fixed and shown read-only. Daily alerts
// (stock, leave, payroll...) belong to admin/merchant companies, so there is
// no Notifications section here.
const Settings = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const canEdit = checkRoleAuth(edit_settings);
  const [data, setData] = useState(null);
  const [month, setMonth] = useState(1);
  const [timezone, setTimezone] = useState("Asia/Riyadh");
  const [lockedUntil, setLockedUntil] = useState("");
  const [saving, setSaving] = useState(false);

  const applyData = (d) => {
    setData(d);
    setMonth(d.fiscalYearStartMonth || 1);
    setTimezone(d.timezone || "Asia/Riyadh");
    setLockedUntil(d.booksLockedUntil || "");
  };

  useEffect(() => {
    erpGet(erpUrls.tenantSettings).then((res) => {
      if (res?.success) applyData(res.result);
      else toast.error(res?.message || t("set_load_failed", "Could not load settings."));
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    setSaving(true);
    try {
      const res = await erpPut(erpUrls.tenantSettings, {
        fiscalYearStartMonth: month,
        timezone,
        booksLockedUntil: lockedUntil || null,
      });
      if (!res?.success) {
        toast.error(res?.message || t("set_save_financial_failed", "Could not save financial settings."));
        return;
      }
      applyData(res.result);
      dispatch(refreshSession());
      toast.success(t("set_financial_saved", "Financial settings saved."));
    } finally {
      setSaving(false);
    }
  };

  if (!checkRoleAuth(view_settings)) return null;

  // From the month picked below (updates before saving), on today's local date.
  const fy = fiscalYearRange(localTodayIso(), month);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{t("sidebar_settings", "Settings")}</h1>
        <p className="text-slate-500 dark:text-white/50 text-sm mt-1">
          {t("set_sa_subtitle", "Fiscal year, time zone and period closing for the platform's own books.")}
        </p>
      </div>

      {!data ? (
        <div className="h-48 rounded-2xl bg-slate-200/60 dark:bg-white/10 animate-pulse" />
      ) : (
        <>
          <div className={cardCls}>
            <h3 className={sectionHead}>{t("set_account", "Account")}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormInput label={t("set_login_email", "Login email")} disabled value={data.ownerEmail || ""} inputClass={formInputCls} labelClass={labelCls} />
              <FormInput label={t("set_currency_locked", "Currency (locked)")} disabled value={data.currency || ""} inputClass={formInputCls} labelClass={labelCls} />
            </div>
          </div>

          <div className={cardCls}>
            <h3 className={sectionHead}>{t("set_fiscal_year", "Fiscal Year")}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>{t("set_fy_starts", "Fiscal Year Starts In")}</label>
                <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className={inputCls} disabled={!canEdit}>
                  {MONTHS.map((m, i) => <option key={m} value={i + 1}>{t(`set_month_${i + 1}`, m)}</option>)}
                </select>
              </div>
              <FormInput label={t("set_fy_ends", "Fiscal Year Ends In")} disabled value={t(`set_month_${fyEndIndex(month)}`, MONTHS[fyEndIndex(month) - 1])} inputClass={formInputCls} labelClass={labelCls} />
            </div>
            <p className="text-sm text-slate-500 dark:text-white/50 mt-4">
              {t("set_current_fy", "Current fiscal year:")} <span className="font-medium text-slate-700 dark:text-white/80">{fy.label}</span> ({fy.from} → {fy.to}).{" "}
              {t("set_fy_hint", "Financial Reports open on this period and Budget vs Actual uses these 12 months.")}
            </p>
          </div>

          <div className={cardCls}>
            <h3 className={sectionHead}>{t("set_books_heading", "Books calendar & closing")}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>{t("set_timezone", "Business time zone")}</label>
                <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className={inputCls} disabled={!canEdit}>
                  {[...new Set([timezone, ...TIMEZONES])].filter(Boolean).map((z) => <option key={z} value={z}>{z}</option>)}
                </select>
              </div>
              <FormInput
                label={t("set_books_locked", "Books closed up to")}
                type="date"
                name="booksLockedUntil"
                value={lockedUntil}
                max={localTodayIso()}
                onValueChange={setLockedUntil}
                disabled={!canEdit}
                inputClass={formInputCls}
                labelClass={labelCls}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-white/50 mt-3">
              {t("set_books_hint_sa", "Entries are booked on this time zone's date. Nothing can be posted on or before the closing date — corrections go on a later date. Leave it empty to keep every period open.")}
            </p>
          </div>

          {canEdit && (
            <div className="flex justify-end">
              <button onClick={save} disabled={saving} className="flex items-center gap-2 h-10 px-5 rounded-lg bg-[var(--color-teal-500)] hover:bg-[var(--color-teal-600)] text-white text-sm font-medium transition-colors disabled:opacity-60">
                <FiSave size={14} />{saving ? t("set_saving", "Saving...") : t("set_save_financial", "Save Financial Settings")}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Settings;
