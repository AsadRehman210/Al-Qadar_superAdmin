import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import { checkRoleAuth } from "global/helper";
import {
  getAssets,
  FAKE_ASSET_CATEGORIES,
  ASSET_STATUS_OPTIONS,
} from "../assetFakeData";


const STATUS_OPTS = ASSET_STATUS_OPTIONS.map((s) => ({
  id: s,
  title: s === "In use" ? "asset:st_in_use" : s === "In storage" ? "asset:st_storage" : s === "Maintenance" ? "asset:st_maintenance" : "asset:st_disposed",
}));

const DEPR_METHOD_OPTS = [
  { id: "straight_line", title: "asset:straight_line" },
  { id: "declining",     title: "asset:declining_balance" },
];

const AddAsset = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isRTL = i18n.language === "ar";

  const existing = useMemo(() => getAssets().find((a) => a.id === id), [id]);

  const categoryOpts = useMemo(
    () => FAKE_ASSET_CATEGORIES.filter((c) => c.status === "Active").map((c) => ({ id: c.id, title: `${c.code} — ${c.name}` })),
    [],
  );

  const [selCategory, setSelCategory] = useState(categoryOpts[0] || {});
  const [selStatus, setSelStatus] = useState(STATUS_OPTS[0]);
  const [selDeprMethod, setSelDeprMethod] = useState(DEPR_METHOD_OPTS[0]);

  const { register, handleSubmit, reset, setValue } = useForm({
    mode: "onChange",
    defaultValues: {
      assetTag: "", name: "", categoryId: "", serialNumber: "", location: "",
      purchaseDate: "", warrantyUntil: "",
      purchaseCost: "", currentValue: "", currency: "SAR",
      usefulLifeYears: 5, salvageValue: 0,
      insPolicyNo: "", insProvider: "", insStartDate: "", insExpiryDate: "", insPremium: "", insCoverage: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        assetTag: existing.assetTag || "",
        name: existing.name || "",
        categoryId: existing.categoryId || "",
        serialNumber: existing.serialNumber || "",
        location: existing.location || "",
        purchaseDate: existing.purchaseDate || "",
        warrantyUntil: existing.warrantyUntil || "",
        purchaseCost: existing.purchaseCost ?? "",
        currentValue: existing.currentValue ?? "",
        currency: existing.currency || "SAR",
        usefulLifeYears: existing.usefulLifeYears ?? 5,
        salvageValue: existing.salvageValue ?? 0,
        insPolicyNo: existing.insurance?.policyNo || "",
        insProvider: existing.insurance?.provider || "",
        insStartDate: existing.insurance?.startDate || "",
        insExpiryDate: existing.insurance?.expiryDate || "",
        insPremium: existing.insurance?.premiumAmount || "",
        insCoverage: existing.insurance?.coverageAmount || "",
        notes: existing.notes || "",
      });
      setSelCategory(categoryOpts.find((o) => o.id === existing.categoryId) || categoryOpts[0] || {});
      setSelStatus(STATUS_OPTS.find((o) => o.id === existing.status) || STATUS_OPTS[0]);
      setSelDeprMethod(DEPR_METHOD_OPTS.find((o) => o.id === existing.depreciationMethod) || DEPR_METHOD_OPTS[0]);
    }
  }, [existing, reset, categoryOpts]);

  useEffect(() => {
    if (id && !checkRoleAuth()) { toast.error(t("asset:not_authorized")); navigate("/assets"); }
    else if (!id && !checkRoleAuth()) { toast.error(t("asset:not_authorized")); navigate("/assets"); }
  }, [id, navigate, t]);

  const onSubmit = (data) => {
    if (!selCategory?.id) { toast.error(t("asset:category_required")); return; }
    if (!String(data.name || "").trim()) { toast.error(t("asset:name_required")); return; }
    toast.success(id ? t("asset:update_success") : t("asset:save_success"));
    navigate("/assets");
  };

  if (id && !checkRoleAuth()) return null;
  if (!id && !checkRoleAuth()) return null;

  const sectionCls = "bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-7 border-l-4 !border-l-[var(--color-btnPrimary)]";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 flex flex-wrap items-center gap-4 dark:text-white">
          <Button type="button" onClick={() => navigate("/assets")} icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 dark:bg-white/10 dark:border-white/20" iconClass="!text-lg" />
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-bold">{id ? t("asset:edit_asset") : t("asset:add_asset")}</h1>
            <p className="text-mutedForeground">{t("asset:assets_desc")}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Info */}
          <div className={sectionCls}>
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-5">{t("asset:basic_info")}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormInput label={t("asset:asset_tag")} name="assetTag" register={register} placeholder="AST-2025-001" />
              <FormInput label={t("asset:asset_name")} name="name" register={register} required />
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-linkText mb-1 block">{t("asset:category")}</label>
                <SelectDropdown data={categoryOpts} selected={selCategory}
                  setSelected={(opt) => { setSelCategory(opt || {}); setValue("categoryId", opt?.id ?? ""); }}
                  placeholder={t("asset:select_category")} hideClear classes="!h-[46px] !rounded-lg" />
              </div>
              <FormInput label={t("asset:serial_number")} name="serialNumber" register={register} />
              <FormInput label={t("asset:location")} name="location" register={register} />
              <FormInput label={t("asset:purchase_date")} name="purchaseDate" type="date" register={register} />
              <FormInput label={t("asset:warranty_until")} name="warrantyUntil" type="date" register={register} />
              <div>
                <label className="text-sm font-medium text-linkText mb-1 block">{t("asset:status")}</label>
                <SelectDropdown data={STATUS_OPTS} selected={selStatus} setSelected={setSelStatus} hideClear classes="!h-[46px] !rounded-lg" />
              </div>
              <FormInput label={t("asset:currency")} name="currency" register={register} placeholder="SAR" />
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-linkText mb-1 block">{t("asset:notes")}</label>
                <textarea {...register("notes")} rows={3}
                  className="w-full rounded-lg border border-[#E0E5F2] bg-white px-3 py-2 text-sm text-black focus:border-[#ffba32] focus:outline-0 dark:bg-white/10 dark:border-white/20 dark:text-white" />
              </div>
            </div>
          </div>

          {/* Valuation & Depreciation */}
          <div className={sectionCls.replace("!border-l-[var(--color-btnPrimary)]", "!border-l-purple-500")}>
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-5">{t("asset:valuation_depreciation")}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <FormInput label={t("asset:purchase_cost")} name="purchaseCost" type="number" register={register} placeholder="0" />
              <FormInput label={t("asset:current_value")} name="currentValue" type="number" register={register} placeholder="0" />
              <div>
                <label className="text-sm font-medium text-linkText mb-1 block">{t("asset:depr_method")}</label>
                <SelectDropdown data={DEPR_METHOD_OPTS} selected={selDeprMethod} setSelected={setSelDeprMethod} hideClear classes="!h-[46px] !rounded-lg" />
              </div>
              <FormInput label={t("asset:useful_life")} name="usefulLifeYears" type="number" register={register} placeholder="5" />
              <FormInput label={t("asset:salvage_value")} name="salvageValue" type="number" register={register} placeholder="0" />
            </div>
            <div className="mt-4 p-3 rounded-xl bg-purple-50 dark:bg-purple-500/10 border border-purple-200 text-xs text-purple-700 dark:text-purple-300">
              {t("asset:depr_hint")}
            </div>
          </div>

          {/* Insurance */}
          <div className={sectionCls.replace("!border-l-[var(--color-btnPrimary)]", "!border-l-blue-500")}>
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-1">{t("asset:insurance")}</h3>
            <p className="text-sm text-mutedForeground mb-5">{t("asset:insurance_optional")}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <FormInput label={t("asset:policy_no")}      name="insPolicyNo"  register={register} />
              <FormInput label={t("asset:insurer")}         name="insProvider"  register={register} />
              <FormInput label={t("asset:policy_start")}    name="insStartDate" type="date" register={register} />
              <FormInput label={t("asset:policy_expiry")}   name="insExpiryDate" type="date" register={register} />
              <FormInput label={t("asset:premium_amount")}  name="insPremium"   type="number" register={register} />
              <FormInput label={t("asset:coverage_amount")} name="insCoverage"  type="number" register={register} />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-end pt-2">
            <Button type="button" title={t("cancel")} onClick={() => navigate("/assets")}
              className="!rounded-md !bg-slate-200 dark:!bg-white/20 !text-slate-700 dark:!text-white" />
            <Button type="submit" title={id ? t("update") : t("save")} btn="primary"
              className="!rounded-md !bg-[var(--color-teal-500)] hover:!bg-[var(--color-teal-600)] !border-0" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAsset;
