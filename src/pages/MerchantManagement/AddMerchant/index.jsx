import { askReason } from "global/askReason";
import { localTodayIso } from "global/today";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import PhoneNumberInput from "components/PhoneNumberInput";
import PaginatedSelectBox from "components/PaginatedSelectBox";
import CountryCitySelect from "components/CountryCitySelect";
import UploadSingleFile from "components/UploadSingleFile";
import { erpGet, buildQuery } from "api/erpClient";
import { erpUrls } from "global/config";
import { activeInactiveOptions, businessCategoryOptions } from "global/constant";
import { accountPayloadWithLogo, LOGO_MAX_BYTES, LOGO_MAX_MB } from "global/helper";
import {
  createMerchantErp,
  updateMerchantErp,
  activateMerchantErp,
  deactivateMerchantErp,
  linkAdminErp,
  unlinkAdminErp,
  fetchMerchantById,
  showCurrentMerchant,
} from "store/slices/merchantSlice";

const AddMerchant = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const isRTL = i18n.dir() === "rtl";
  const isEdit = Boolean(id);

  const existing = useSelector(showCurrentMerchant);

  useEffect(() => {
    if (isEdit) dispatch(fetchMerchantById(id));
  }, [dispatch, isEdit, id]);

  const [selStatus, setSelStatus] = useState(activeInactiveOptions[0]);
  const [selCategory, setSelCategory] = useState(null);
  const [showChangePw, setShowChangePw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // Set at creation, then only ever moved forward via Record Payment —
  // locked (disabled) in this form once editing, same as Currency.
  const [portalExpiry, setPortalExpiry] = useState("");
  // Left empty, this Merchant's portal falls back to its parent Admin's
  // color (or the platform default) — only set via this form at creation,
  // never editable by the Merchant themselves.
  const [themeColor, setThemeColor] = useState("");
  const DEFAULT_THEME_COLOR = "#3643AB";

  // Linked Admin, backed by the /admin endpoint via PaginatedSelectBox — no
  // admin pre-selected on Add (a merchant is "Superadmin's own" by default,
  // not silently assigned to whichever admin happened to load first).
  const [selAdminId, setSelAdminId] = useState(null);
  const [selAdminLabel, setSelAdminLabel] = useState(null);

  const handleAdminChange = (opt) => {
    setSelAdminId(opt?.value ?? null);
    setSelAdminLabel(opt?.label ?? null);
  };

  const loadAdminOptions = useCallback(async ({ page, size, search }) => {
    const query = buildQuery({ page, limit: size, search });
    const res = await erpGet(`${erpUrls.admins}?${query}`);
    if (!res?.success) return { options: [], hasNextPage: false };
    return {
      options: (res.result || []).map((a) => ({ value: a.id, label: `${a.code} — ${a.name}` })),
      hasNextPage: page < (res.total_pages || 0),
    };
  }, []);

  const [currencyId, setCurrencyId] = useState(null);
  // Set once the user tries to save, so every empty required field shows its own inline error.
  const [showReq, setShowReq] = useState(false);
  // ISO code of the picked country — drives the phone field's flag / dial code (new merchants only).
  const [currencyLabel, setCurrencyLabel] = useState(null);

  const handleCurrencyChange = (opt) => {
    setCurrencyId(opt?.value ?? null);
    setCurrencyLabel(opt?.label ?? null);
  };

  const loadCurrencyOptions = useCallback(async ({ page, size, search }) => {
    const query = buildQuery({ page, limit: size, search });
    const res = await erpGet(`${erpUrls.currencies}?${query}`);
    if (!res?.success) return { options: [], hasNextPage: false };
    return {
      options: (res.result || []).map((c) => ({ value: c.id, label: `${c.id} — ${c.name}` })),
      hasNextPage: page < (res.total_pages || 0),
    };
  }, []);

  useEffect(() => {
    if (!existing?.currency) return;
    let cancelled = false;
    const query = buildQuery({ search: existing.currency, limit: 5 });
    erpGet(`${erpUrls.currencies}?${query}`).then((res) => {
      if (cancelled || !res?.success) return;
      const match = (res.result || []).find((c) => c.id === existing.currency);
      setCurrencyId(existing.currency);
      setCurrencyLabel(match ? `${match.id} — ${match.name}` : existing.currency);
    });
    return () => {
      cancelled = true;
    };
  }, [existing]);


  useEffect(() => {
    if (existing?.adminId) {
      setSelAdminId(existing.adminId);
      setSelAdminLabel(existing.adminName || existing.adminId);
    }
  }, [existing]);

  const { register, handleSubmit, reset, watch, setValue, trigger, getValues, formState: { errors } } = useForm({
    defaultValues: {
      code: "", name: "", email: "", phone: "",
      country: "", city: "", address: "", taxNumber: "", website: "",
      password: "", confirm_password: "",
    },
  });
  // Country -> City: shared paginated + searchable picker (components/
  // CountryCitySelect). The form keeps the plain names in "country"/"city".
  const countryVal = watch("country");
  const cityVal = watch("city");
  const handleGeoChange = ({ country, city }) => {
    setValue("country", country, { shouldDirty: true });
    setValue("city", city, { shouldDirty: true });
  };


  const password = watch("password");

  useEffect(() => {
    if (existing && existing.id === id) {
      reset({
        code: existing.code || "",
        name: existing.name || "",
        email: existing.email || "",
        phone: existing.phone || "",
        country: existing.country || "",
        city: existing.city || "",
        address: existing.address || "",
        taxNumber: existing.taxNumber || "",
        website: existing.website || "",
        password: "", confirm_password: "",
      });
      const st = activeInactiveOptions.find((s) => s.id.toLowerCase() === existing.status);
      if (st) setSelStatus(st);
      // Category is optional: an existing merchant without one must stay empty,
      // not silently become the first option (Retail) on the next save.
      setSelCategory(businessCategoryOptions.find((c) => c.id === existing.businessCategory) || null);
      setPortalExpiry(existing.portalExpiryDate ? String(existing.portalExpiryDate).slice(0, 10) : "");
      setThemeColor(existing.themeColor || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existing, id, reset]);

  const today = localTodayIso();

  const onSubmit = async (data) => {
    if (!isEdit && data.password !== data.confirm_password) {
      toast.error(t("password_same"));
      return;
    }
    if (isEdit && showChangePw && data.password && data.password !== data.confirm_password) {
      toast.error(t("password_same"));
      return;
    }
    if (!data.phone) {
      toast.error(t("phone_number_required"));
      return;
    }
    if (!getValues("country")) {
      toast.error(t("merchant:select_country", { defaultValue: "Select country" }));
      return;
    }
    if (!getValues("city")) {
      toast.error(t("merchant:select_city", { defaultValue: "Select city" }));
      return;
    }
    // Currency is locked for good once the account exists, so never let the
    // backend silently default it — make the user pick one.
    if (!isEdit && !currencyId) {
      toast.error(t("merchant:select_currency", { defaultValue: "Select currency" }));
      return;
    }
    // No expiry date = no portal access, so the account could never log in.
    if (!isEdit && !portalExpiry) {
      toast.error(t("merchant:portal_expiry_required", { defaultValue: "Select a portal expiry date" }));
      return;
    }
    if (!isEdit && portalExpiry < today) {
      toast.error(t("merchant:portal_expiry_past", { defaultValue: "Portal expiry date cannot be in the past" }));
      return;
    }
    if (themeColor && !/^#?[0-9A-Fa-f]{6}$/.test(themeColor)) {
      toast.error(t("merchant:invalid_theme_color", { defaultValue: "Enter a valid hex color (e.g. #3643AB)." }));
      return;
    }

    setSubmitting(true);
    try {
      if (isEdit) {
        // Ask before saving anything, so cancelling leaves the account as it was.
        const newStatusId = selStatus?.id?.toLowerCase();
        const statusChanged = Boolean(newStatusId) && newStatusId !== existing?.status;
        const reason = statusChanged
          ? await askReason(t, t(newStatusId === "active" ? "merchant:history_reason_activate" : "merchant:history_reason_deactivate"))
          : null;
        if (statusChanged && !reason) return;
        const payload = accountPayloadWithLogo({
          name: data.name,
          phone: data.phone,
          businessCategory: selCategory?.id,
          country: data.country,
          city: data.city,
          address: data.address,
          taxNumber: data.taxNumber,
          website: data.website,
          themeColor: themeColor || null,
          ...(showChangePw && data.password ? { password: data.password } : {}),
        }, data.logo instanceof File ? data.logo : undefined);
        await dispatch(updateMerchantErp({ id, data: payload })).unwrap();

        if (statusChanged) {
          if (newStatusId === "active") await dispatch(activateMerchantErp({ id, reason })).unwrap();
          else await dispatch(deactivateMerchantErp({ id, reason })).unwrap();
        }

        const newAdminId = selAdminId || null;
        const prevAdminId = existing?.adminId || null;
        if (newAdminId !== prevAdminId) {
          if (newAdminId) await dispatch(linkAdminErp({ id, adminId: newAdminId })).unwrap();
          else await dispatch(unlinkAdminErp(id)).unwrap();
        }

        toast.success(t("merchant:update_success"));
        navigate(`/merchant-management/detail/${id}`);
      } else {
        const result = await dispatch(createMerchantErp(accountPayloadWithLogo({
          name: data.name,
          email: data.email,
          password: data.password,
          phone: data.phone,
          country: data.country,
          city: data.city,
          address: data.address,
          taxNumber: data.taxNumber,
          website: data.website,
          businessCategory: selCategory?.id,
          currency: currencyId,
          adminId: selAdminId || null,
          themeColor: themeColor || undefined,
          portalExpiryDate: portalExpiry || undefined,
        }, data.logo instanceof File ? data.logo : undefined))).unwrap();
        toast.success(t("merchant:save_success"));
        navigate(`/merchant-management/detail/${result.id}`);
      }
    } catch (err) {
      toast.error(err || t("merchant:save_failed", { defaultValue: "Something went wrong." }));
    } finally {
      setSubmitting(false);
    }
  };

  const labelCls = "text-sm font-medium text-linkText mb-1 block";
  const sectionTitle = "text-lg font-semibold text-slate-900 dark:text-white pb-2 mb-6 border-b border-slate-200 dark:border-white/10";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 flex flex-wrap items-center gap-4 dark:text-white">
          <Button
            type="button"
            onClick={() => navigate("/merchant-management")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 text-slate-700 dark:bg-white/10 dark:border-white/20 dark:text-white/90 transition-all"
            iconClass="!text-lg"
          />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isEdit ? t("merchant:edit_merchant") : t("merchant:add_merchant")}
            </h1>
            <p className="text-mutedForeground text-sm mt-1">{t("merchant:module_desc")}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit, () => { setShowReq(true); toast.error(t("fix_highlighted", "Please fix the highlighted fields.")); setTimeout(() => document.querySelector("form [class*=\"text-red\"], form [class*=\"error\"]")?.scrollIntoView({ block: "center", behavior: "smooth" }), 50); })} className="space-y-5">
          <div className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)]">
            <h3 className={sectionTitle}>{t("merchant:basic_info")}</h3>
            <div className="mb-6">
              <label className={labelCls}>{t("merchant:logo", { defaultValue: "Logo" })}</label>
              <UploadSingleFile
                name="logo"
                register={register}
                errors={errors}
                setValue={setValue}
                trigger={trigger}
                defaultValue={existing?.logoUrl}
                maxSizeBytes={LOGO_MAX_BYTES}
              />
              <p className="text-xs text-slate-400 dark:text-white/40 mt-1">
                {t("merchant:logo_hint", {
                  defaultValue: "PNG, JPG or JPEG. Max {{size}} MB.",
                  size: LOGO_MAX_MB,
                })}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isEdit && (
                <FormInput label={t("merchant:code")} name="code" register={register} errors={errors} disabled />
              )}
              <FormInput label={t("merchant:name")} name="name" register={register} errors={errors} required={t("merchant:name_required")} placeholder={t("merchant:name")} pattern={/[a-zA-Z0-9\s.'&,-]/} minLength={2} maxLength={100} />
              <FormInput
                label={t("merchant:email")}
                name="email"
                register={register}
                errors={errors}
                required={t("merchant:email_required")}
                type="email"
                placeholder="merchant@example.com"
                disabled={isEdit}
              />
              <PhoneNumberInput
                label={t("merchant:phone")}
                name="phone"
                register={register}
                setValue={setValue}
                trigger={trigger}
                errors={errors}
                required={t("phone_number_required")}
                defPhone={existing?.phone}
                labelClass="text-sm font-medium text-linkText mb-1"
              />
              <CountryCitySelect
                boxLabel
                ns="merchant"
                required
                country={countryVal}
                city={cityVal}
                onChange={handleGeoChange}
              />
              <input type="hidden" {...register("country")} />
              <input type="hidden" {...register("city")} />
              {showReq && (!countryVal || !cityVal) && (
                <p className="col-span-full -mt-2 text-xs text-red-500">
                  {!countryVal ? t("merchant:country_required", { defaultValue: "Country is required" }) : t("merchant:city_required", { defaultValue: "City is required" })}
                </p>
              )}
              <FormInput label={t("merchant:address")} name="address" register={register} errors={errors} placeholder={t("merchant:address")} pattern={/[a-zA-Z0-9\s.'-]/} minLength={5} maxLength={250} />
              <FormInput label={t("merchant:tax_number")} name="taxNumber" register={register} errors={errors} placeholder="TAX-XXXXXXX" pattern={/[A-Za-z0-9-]/} minLength={3} maxLength={50} />
              <FormInput label={t("merchant:website")} name="website" register={register} errors={errors} placeholder="https://example.com" pattern={/[a-zA-Z0-9:/.\-_?=&%]/} maxLength={200} />
              <SelectDropdown
                label={t("merchant:category")}
                data={businessCategoryOptions}
                selected={selCategory}
                setSelected={setSelCategory}
                hideClear
              />
              <div>
                <PaginatedSelectBox
                  label={t("merchant:currency")}
                  required
                  loadOptions={loadCurrencyOptions}
                  value={currencyId}
                  selectedOption={currencyId ? { value: currencyId, label: currencyLabel } : null}
                  onOptionChange={handleCurrencyChange}
                  disabled={isEdit}
                  placeholder={t("merchant:select_currency", { defaultValue: "Select currency" })}
                />
                {showReq && !isEdit && !currencyId && (
                  <p className="text-xs text-red-500 mt-1">{t("merchant:currency_required", { defaultValue: "Currency is required" })}</p>
                )}
                {isEdit && (
                  <p className="text-xs text-slate-400 dark:text-white/40 mt-1">{t("merchant:currency_locked_hint")}</p>
                )}
              </div>
              <div>
                <FormInput
                  label={t("merchant:payment_expiry")}
                  required={!isEdit}
                  type="date"
                  value={portalExpiry}
                  onValueChange={setPortalExpiry}
                  min={!isEdit ? today : undefined}
                  disabled={isEdit}
                  inputClass="!h-[46px] !rounded-lg"
                />
                {showReq && !isEdit && !portalExpiry && (
                  <p className="text-xs text-red-500 mt-1">{t("merchant:portal_expiry_required", { defaultValue: "Portal expiry date is required" })}</p>
                )}
                {isEdit && (
                  <p className="text-xs text-slate-400 dark:text-white/40 mt-1">
                    {t("merchant:portal_expiry_locked_hint", { defaultValue: "Only changes via Record Payment (Payments tab)." })}
                  </p>
                )}
              </div>
              {isEdit && (
                <SelectDropdown
                  label={t("merchant:status")}
                  data={activeInactiveOptions}
                  selected={selStatus}
                  setSelected={setSelStatus}
                  hideClear
                />
              )}
              <div>
                <label className={labelCls}>{t("merchant:theme_color", { defaultValue: "Theme color" })}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={themeColor || DEFAULT_THEME_COLOR}
                    onChange={(e) => setThemeColor(e.target.value.toUpperCase())}
                    className="h-10 w-14 rounded-md border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 p-1 cursor-pointer"
                  />
                  <FormInput
                    value={themeColor}
                    onValueChange={(v) => setThemeColor((v || "").toUpperCase())}
                    placeholder={DEFAULT_THEME_COLOR}
                    pattern={/[#0-9A-Fa-f]/}
                    maxLength={7}
                    wrapperClass="flex-1"
                    inputClass="!h-10 !rounded-md"
                  />
                  {themeColor && (
                    <button
                      type="button"
                      onClick={() => setThemeColor("")}
                      className="h-10 px-3 rounded-md border border-slate-200 dark:border-white/20 text-sm text-slate-600 dark:text-white/80 hover:bg-slate-50 dark:hover:bg-white/10"
                    >
                      {t("merchant:use_default", { defaultValue: "Use default" })}
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-400 dark:text-white/40">
                  {t("merchant:theme_color_hint", {
                    defaultValue: "Leave unset to inherit the linked admin's color (or the platform default, {{color}}).",
                    color: DEFAULT_THEME_COLOR,
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-8">
            {isEdit ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{t("admin:credentials")}</h3>
                  <button
                    type="button"
                    onClick={() => setShowChangePw(!showChangePw)}
                    className="text-sm text-teal-600 dark:text-teal-400 hover:underline font-medium"
                  >
                    {showChangePw ? t("admin:cancel_change_pw") : t("admin:change_password")}
                  </button>
                </div>
                {!showChangePw && (
                  <p className="text-sm text-slate-400 dark:text-white/40 py-2">{t("admin:pw_hidden_hint")}</p>
                )}
                {showChangePw && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormInput label={t("password")} name="password" type="password" register={register} errors={errors} getValues={getValues} placeholder={t("enter_password")} />
                    <FormInput label={t("confirm_password")} name="confirm_password" type="password" register={register} errors={errors} getValues={getValues} placeholder={t("enter_confirm_password")} />
                  </div>
                )}
              </>
            ) : (
              <>
                <h3 className={sectionTitle}>{t("admin:credentials")}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormInput
                    label={t("password")}
                    name="password"
                    type="password"
                    register={register}
                    errors={errors}
                    getValues={getValues}
                    required={t("enter_password")}
                    placeholder={t("enter_password")}
                  />
                  <FormInput
                    label={t("confirm_password")}
                    name="confirm_password"
                    type="password"
                    register={register}
                    errors={errors}
                    getValues={getValues}
                    required={t("enter_confirm_password")}
                    placeholder={t("enter_confirm_password")}
                    validate={(val) => val === password || t("password_same")}
                  />
                </div>
              </>
            )}
          </div>

          <div className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-8">
            <h3 className={sectionTitle}>{t("merchant:admin_linkage")}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <PaginatedSelectBox
                  label={t("merchant:linked_admin")}
                  loadOptions={loadAdminOptions}
                  value={selAdminId}
                  selectedOption={selAdminId ? { value: selAdminId, label: selAdminLabel } : null}
                  onOptionChange={handleAdminChange}
                  placeholder={t("merchant:select_admin", { defaultValue: "Select admin (optional)" })}
                />
                <p className="text-xs text-slate-400 mt-1">{t("merchant:admin_link_hint")}</p>
              </div>
              <div className="flex items-end">
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 w-full">
                  <p className="text-xs text-slate-500 mb-1">{t("merchant:linked_to")}</p>
                  <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                    {selAdminId ? selAdminLabel : t("merchant:superadmin_only")}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-end pt-2">
            <Button type="button" title={t("cancel")} onClick={() => navigate("/merchant-management")} className="!rounded-md !bg-slate-200 dark:!bg-white/20 !text-slate-700 dark:!text-white" />
            <Button type="submit" title={isEdit ? t("update") : t("save")} btn="primary" loading={submitting} disabled={submitting} className="!rounded-md !bg-[var(--color-teal-500)] hover:!bg-[var(--color-teal-600)] !border-0" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMerchant;
