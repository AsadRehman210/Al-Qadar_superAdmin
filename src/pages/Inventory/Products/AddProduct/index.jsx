import { useEffect, useMemo, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { FiArrowLeft, FiArrowRight, FiPlus, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import { checkRoleAuth } from "global/helper";
import {
  FAKE_PRODUCTS,
  FAKE_BRANDS,
  UNIT_OPTIONS,
  STATUS_OPTIONS,
  OTHER_BRAND_ID,
  PRODUCT_TYPE_OPTIONS,
  BILLING_UNIT_OPTIONS,
  DELIVERY_METHOD_OPTIONS,
} from "../../productFakeData";
import { childCategories, rootCategories } from "../../categoryFakeData";


const emptyVariant = () => ({
  size: "",
  color: "",
  attributes: "",
});

const AddProduct = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const existing = useMemo(
    () => FAKE_PRODUCTS.find((p) => p.id === id),
    [id],
  );

  const categoryOpts = useMemo(
    () => rootCategories().map((c) => ({ ...c, title: c.name })),
    [],
  );

  const [selCategory, setSelCategory] = useState({});
  const [selSubcategory, setSelSubcategory] = useState({});
  const [selBrand, setSelBrand] = useState({});
  const [selUnit, setSelUnit] = useState(UNIT_OPTIONS[0]);
  const [selStatus, setSelStatus] = useState(STATUS_OPTIONS[0]);
  const [selType, setSelType] = useState(PRODUCT_TYPE_OPTIONS[0]);
  const [selBillingUnit, setSelBillingUnit] = useState(BILLING_UNIT_OPTIONS[0]);
  const [selDeliveryMethod, setSelDeliveryMethod] = useState(DELIVERY_METHOD_OPTIONS[0]);

  const isPhysical = selType?.id === "Physical";
  const isService = selType?.id === "Service";
  const isDigital = selType?.id === "Digital";

  const subcategoryOpts = useMemo(() => {
    const cid = selCategory?.id;
    if (!cid) return [];
    return childCategories(cid).map((s) => ({ ...s, title: s.name }));
  }, [selCategory?.id]);

  const brandOpts = useMemo(
    () => FAKE_BRANDS.map((b) => ({ ...b, title: b.name })),
    [],
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    trigger,
  } = useForm({
    mode: "onChange",
    defaultValues: {
      productName: "",
      sku: "",
      categoryId: "",
      subcategoryId: "",
      brandId: "",
      brandCustom: "",
      unit: "pcs",
      description: "",
      baseCostPrice: "",
      baseSalePrice: "",
      reorderLevel: "",
      supplierName: "",
      status: "Active",
      variants: [],
      estimatedDuration: "",
      serviceProvider: "",
      licenseSeats: "",
      downloadUrl: "",
      isRawMaterial: false,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "variants",
  });

  useEffect(() => {
    if (existing) {
      reset({
        productName: existing.productName || "",
        sku: existing.sku || "",
        categoryId: existing.categoryId || "",
        subcategoryId: existing.subcategoryId || "",
        brandId: existing.brandId || "",
        brandCustom: existing.brandCustom || "",
        unit: existing.unit || "pcs",
        description: existing.description || "",
        baseCostPrice: existing.baseCostPrice ?? "",
        baseSalePrice: existing.baseSalePrice ?? "",
        reorderLevel: existing.reorderLevel ?? "",
        supplierName: existing.supplierName || "",
        status: existing.status || "Active",
        variants:
          existing.variants?.length > 0
            ? existing.variants.map((v) => ({
                size: v.size || "",
                color: v.color || "",
                attributes: v.attributes || "",
              }))
            : [],
        estimatedDuration: existing.estimatedDuration || "",
        serviceProvider: existing.serviceProvider || "",
        licenseSeats: existing.licenseSeats ?? "",
        downloadUrl: existing.downloadUrl || "",
        isRawMaterial: !!existing.isRawMaterial,
      });
      const cat = categoryOpts.find((c) => c.id === existing.categoryId);
      setSelCategory(cat || {});
      const sub = childCategories(existing.categoryId)
        .map((s) => ({ ...s, title: s.name }))
        .find((s) => s.id === existing.subcategoryId);
      setSelSubcategory(sub || {});
      const br = brandOpts.find((b) => b.id === existing.brandId);
      setSelBrand(br || {});
      const u = UNIT_OPTIONS.find((x) => x.id === existing.unit);
      setSelUnit(u || UNIT_OPTIONS[0]);
      const st = STATUS_OPTIONS.find((x) => x.id === existing.status);
      setSelStatus(st || STATUS_OPTIONS[0]);
      const ty = PRODUCT_TYPE_OPTIONS.find((x) => x.id === existing.productType);
      setSelType(ty || PRODUCT_TYPE_OPTIONS[0]);
      const bu = BILLING_UNIT_OPTIONS.find((x) => x.id === existing.billingUnit);
      setSelBillingUnit(bu || BILLING_UNIT_OPTIONS[0]);
      const dm = DELIVERY_METHOD_OPTIONS.find((x) => x.id === existing.deliveryMethod);
      setSelDeliveryMethod(dm || DELIVERY_METHOD_OPTIONS[0]);
    }
  }, [existing, reset, categoryOpts, brandOpts]);

  const onSubmit = (data) => {
    const skuClash = FAKE_PRODUCTS.some(
      (p) =>
        p.sku.trim().toLowerCase() === String(data.sku).trim().toLowerCase() &&
        p.id !== id,
    );
    if (skuClash) {
      toast.error(t("product:sku_duplicate"));
      return;
    }
    const now = new Date().toISOString();
    const payload = {
      ...data,
      categoryId: selCategory?.id || data.categoryId,
      subcategoryId: selSubcategory?.id || "",
      brandId: selBrand?.id || data.brandId,
      unit: isPhysical ? selUnit?.id || data.unit : "",
      status: selStatus?.id || data.status,
      productType: selType?.id || "Physical",
      billingUnit: isService ? selBillingUnit?.id : undefined,
      deliveryMethod: isDigital ? selDeliveryMethod?.id : undefined,
      reorderLevel: isPhysical ? data.reorderLevel : null,
      supplierName: isPhysical ? data.supplierName : "",
      variants: isPhysical ? data.variants : [],
      isRawMaterial: isPhysical ? !!data.isRawMaterial : false,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    console.log("Product save:", payload);
    navigate("/inventory/products");
  };

  const handleCategorySelect = (v) => {
    setSelCategory(v?.id ? v : {});
    setValue("categoryId", v?.id || "");
    setSelSubcategory({});
    setValue("subcategoryId", "");
    trigger("categoryId");
  };

  const handleSubcategorySelect = (v) => {
    setSelSubcategory(v?.id ? v : {});
    setValue("subcategoryId", v?.id || "");
  };

  const handleBrandSelect = (v) => {
    setSelBrand(v?.id ? v : {});
    setValue("brandId", v?.id || "");
    if (v?.id !== OTHER_BRAND_ID) setValue("brandCustom", "");
    trigger("brandId");
  };

  if (!checkRoleAuth()) return null;

  const isRTL = i18n.language === "ar";
  const showBrandCustom = selBrand?.id === OTHER_BRAND_ID;

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 relative flex flex-wrap items-center gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
          <Button
            type="button"
            onClick={() => navigate("/inventory/products")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:text-teal-700 dark:bg-white/10 dark:border-white/20 dark:text-white/90 dark:hover:bg-white/20 dark:hover:text-teal-300 transition-all duration-250"
            iconClass="!text-lg"
          />
          <div className="flex flex-col space-y-2 min-w-0 flex-1">
            <h1 className="text-3xl font-bold tracking-tight">
              {id ? t("product:edit_product") : t("product:add_product")}
            </h1>
            <p className="text-mutedForeground">{t("product:module_desc")}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-6 border-l-4 !border-l-purple-400 mb-6">
          <label className="text-sm font-medium text-linkText block mb-3">{t("product:product_type")} *</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PRODUCT_TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelType(opt)}
                className={`p-4 rounded-xl border-2 text-start transition-all ${
                  selType?.id === opt.id
                    ? "border-teal-500 bg-teal-50 dark:bg-teal-500/10"
                    : "border-slate-200 dark:border-white/15 hover:border-slate-300"
                }`}
              >
                <p className={`font-semibold text-sm ${selType?.id === opt.id ? "text-teal-700 dark:text-teal-300" : "text-slate-700 dark:text-white/80"}`}>
                  {t(opt.title)}
                </p>
                <p className="text-xs text-slate-500 dark:text-white/50 mt-0.5">
                  {t(`product:type_${opt.id.toLowerCase()}_hint`)}
                </p>
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)] dark:border-l-teal-500/60"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label={t("product:product_name")}
              name="productName"
              register={register}
              required
            />
            <FormInput
              label={t("product:sku")}
              name="sku"
              register={register}
              required
            />
            <SelectDropdown
              label="product:category"
              data={categoryOpts}
              selected={selCategory}
              setSelected={handleCategorySelect}
              name="categoryId"
              register={register}
              setValue={setValue}
              trigger={trigger}
              valueKey="id"
              required
              placeholder={t("product:select_category")}
            />
            <SelectDropdown
              label="product:subcategory"
              data={subcategoryOpts}
              selected={selSubcategory}
              setSelected={handleSubcategorySelect}
              name="subcategoryId"
              register={register}
              setValue={setValue}
              trigger={trigger}
              valueKey="id"
              hideClear={false}
              placeholder={t("product:select_subcategory")}
            />
            <SelectDropdown
              label="product:brand"
              data={brandOpts}
              selected={selBrand}
              setSelected={handleBrandSelect}
              name="brandId"
              register={register}
              setValue={setValue}
              trigger={trigger}
              valueKey="id"
            />
            {showBrandCustom && (
              <FormInput
                label={t("product:brand_custom")}
                name="brandCustom"
                register={register}
              />
            )}
            {isPhysical && (
              <SelectDropdown
                label="product:unit"
                data={UNIT_OPTIONS}
                selected={selUnit}
                setSelected={(v) => {
                  setSelUnit(v);
                  setValue("unit", v?.id);
                  trigger("unit");
                }}
                name="unit"
                register={register}
                setValue={setValue}
                trigger={trigger}
                valueKey="id"
              />
            )}
            <FormInput
              label={t("product:base_cost_price")}
              name="baseCostPrice"
              type="number"
              register={register}
            />
            <FormInput
              label={t("product:base_sale_price")}
              name="baseSalePrice"
              type="number"
              register={register}
            />
            {isPhysical && (
              <>
                <FormInput
                  label={t("product:reorder_level")}
                  name="reorderLevel"
                  type="number"
                  register={register}
                  placeholder="0"
                />
                <FormInput
                  label={t("product:supplier_name")}
                  name="supplierName"
                  register={register}
                  placeholder={t("product:supplier_name_hint")}
                />
                <label className="flex items-center gap-2 h-[46px] mt-1 md:mt-6 cursor-pointer select-none">
                  <input type="checkbox" {...register("isRawMaterial")} className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500" />
                  <span className="text-sm text-slate-700 dark:text-white/85">{t("product:is_raw_material")}</span>
                </label>
              </>
            )}
            {isService && (
              <>
                <SelectDropdown
                  label="product:billing_unit"
                  data={BILLING_UNIT_OPTIONS}
                  selected={selBillingUnit}
                  setSelected={setSelBillingUnit}
                  hideClear
                />
                <FormInput
                  label={t("product:estimated_duration")}
                  name="estimatedDuration"
                  type="number"
                  register={register}
                  placeholder={t("product:estimated_duration_hint")}
                />
                <FormInput
                  label={t("product:service_provider")}
                  name="serviceProvider"
                  register={register}
                />
              </>
            )}
            {isDigital && (
              <>
                <SelectDropdown
                  label="product:delivery_method"
                  data={DELIVERY_METHOD_OPTIONS}
                  selected={selDeliveryMethod}
                  setSelected={setSelDeliveryMethod}
                  hideClear
                />
                <FormInput
                  label={t("product:license_seats")}
                  name="licenseSeats"
                  type="number"
                  register={register}
                  placeholder="1"
                />
                <FormInput
                  label={t("product:download_url")}
                  name="downloadUrl"
                  register={register}
                  placeholder="https://…"
                />
              </>
            )}
            <SelectDropdown
              label="product:status"
              data={STATUS_OPTIONS}
              selected={selStatus}
              setSelected={(v) => {
                setSelStatus(v);
                setValue("status", v?.id);
                trigger("status");
              }}
              name="status"
              register={register}
              setValue={setValue}
              trigger={trigger}
              valueKey="id"
            />
            <div className="lg:col-span-3">
              <label className="text-sm font-medium text-linkText leading-6 mb-1 block">
                {t("product:description")}
              </label>
              <textarea
                rows={3}
                {...register("description")}
                className="w-full rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 p-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-teal-500 focus:outline-0"
              />
            </div>
          </div>

          {isPhysical && (
          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/20">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {t("product:variants")}
                </h2>
                <p className="text-sm text-slate-500 dark:text-white/60">
                  {t("product:variant_row_hint")}
                </p>
              </div>
              <Button
                type="button"
                title={t("product:add_variant_row")}
                icon={FiPlus}
                onClick={() => append(emptyVariant())}
                className="!rounded-lg !border border-teal-500/40 !text-teal-700 dark:!text-teal-300 !bg-teal-50 dark:!bg-teal-500/10"
              />
            </div>
            {fields.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-white/50 mb-4">
                —
              </p>
            ) : (
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end p-4 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/80 dark:bg-white/5"
                  >
                    <div className="md:col-span-3">
                      <FormInput
                        label={t("product:size")}
                        name={`variants.${index}.size`}
                        register={register}
                      />
                    </div>
                    <div className="md:col-span-3">
                      <FormInput
                        label={t("product:color")}
                        name={`variants.${index}.color`}
                        register={register}
                      />
                    </div>
                    <div className="md:col-span-5">
                      <FormInput
                        label={t("product:attributes")}
                        name={`variants.${index}.attributes`}
                        register={register}
                      />
                    </div>
                    <div className="md:col-span-1 flex justify-end pb-1">
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/20"
                        title={t("product:remove_variant_row")}
                      >
                        <FiTrash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          )}

          <div className="flex flex-wrap gap-3 justify-end mt-8 pt-6 border-t border-slate-200 dark:border-white/20">
            <Button
              type="button"
              title={t("cancel")}
              onClick={() => navigate("/inventory/products")}
              className="!rounded-md !bg-slate-200 dark:!bg-white/20 !text-slate-700 dark:!text-white"
            />
            <Button
              type="submit"
              title={t("product:save")}
              btn="primary"
              className="!rounded-md !bg-[var(--color-teal-500)] hover:!bg-[var(--color-teal-600)] !border-0"
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
