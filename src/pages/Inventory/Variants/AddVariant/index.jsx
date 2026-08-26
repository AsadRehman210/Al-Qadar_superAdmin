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
import { FAKE_PRODUCTS } from "../../productFakeData";
import { FAKE_VARIANT_RECORDS } from "../../variantFakeData";


const buildAttributes = (data, t) => {
  const fromFields = {};
  if (data.attrSize?.trim()) fromFields.Size = data.attrSize.trim();
  if (data.attrColor?.trim()) fromFields.Color = data.attrColor.trim();
  if (data.attrMaterial?.trim()) fromFields.Material = data.attrMaterial.trim();
  const raw = data.attributesJson?.trim();
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return { ...fromFields, ...parsed };
      }
      toast.error(t("product:invalid_attributes_json"));
      return null;
    } catch {
      toast.error(t("product:invalid_attributes_json"));
      return null;
    }
  }
  return fromFields;
};

const AddVariant = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const existing = useMemo(
    () => FAKE_VARIANT_RECORDS.find((v) => v.id === id),
    [id],
  );

  const productOpts = useMemo(
    () =>
      FAKE_PRODUCTS.filter((p) => (p.productType || "Physical") === "Physical").map((p) => ({
        ...p,
        title: `${p.productName} (${p.sku})`,
      })),
    [],
  );

  const [selProduct, setSelProduct] = useState({});

  const { register, handleSubmit, reset, setValue, trigger } = useForm({
    mode: "onChange",
    defaultValues: {
      productId: "",
      variantName: "",
      sku: "",
      attrSize: "",
      attrColor: "",
      attrMaterial: "",
      attributesJson: "",
      costPrice: "",
      salePrice: "",
      stockQuantity: "",
    },
  });

  useEffect(() => {
    if (existing) {
      const attrs = existing.attributes || {};
      reset({
        productId: existing.productId || "",
        variantName: existing.variantName || "",
        sku: existing.sku || "",
        attrSize: attrs.Size ?? "",
        attrColor: attrs.Color ?? "",
        attrMaterial: attrs.Material ?? "",
        attributesJson: "",
        costPrice: existing.costPrice ?? "",
        salePrice: existing.salePrice ?? "",
        stockQuantity: existing.stockQuantity ?? "",
      });
      const pr = productOpts.find((p) => p.id === existing.productId);
      setSelProduct(pr || {});
    }
  }, [existing, reset, productOpts]);

  const onSubmit = (data) => {
    const skuTaken = FAKE_VARIANT_RECORDS.some(
      (v) =>
        v.sku.trim().toLowerCase() === String(data.sku).trim().toLowerCase() &&
        v.id !== id,
    );
    if (skuTaken) {
      toast.error(t("product:sku_variant_duplicate"));
      return;
    }
    const attributes = buildAttributes(data, t);
    if (attributes === null) return;
    const now = new Date().toISOString();
    console.log("Variant save:", {
      ...data,
      productId: selProduct?.id || data.productId,
      attributes,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    });
    navigate("/inventory/variants");
  };

  const handleProductSelect = (v) => {
    setSelProduct(v?.id ? v : {});
    setValue("productId", v?.id || "");
    trigger("productId");
  };

  if (!checkRoleAuth()) return null;

  const isRTL = i18n.language === "ar";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 relative flex flex-wrap items-center gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
          <Button
            type="button"
            onClick={() => navigate("/inventory/variants")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:text-teal-700 dark:bg-white/10 dark:border-white/20 dark:text-white/90 dark:hover:bg-white/20 dark:hover:text-teal-300 transition-all duration-250"
            iconClass="!text-lg"
          />
          <div className="flex flex-col space-y-2 min-w-0 flex-1">
            <h1 className="text-3xl font-bold tracking-tight">
              {id ? t("product:edit_variant") : t("product:add_variant")}
            </h1>
            <p className="text-mutedForeground">
              {t("product:variant_module_desc")}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)] dark:border-l-teal-500/60"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <SelectDropdown
                label="product:linked_product"
                data={productOpts}
                selected={selProduct}
                setSelected={handleProductSelect}
                name="productId"
                register={register}
                setValue={setValue}
                trigger={trigger}
                valueKey="id"
                required
                placeholder={t("product:select_product")}
              />
              <p className="text-xs text-slate-400 dark:text-white/40 mt-1">{t("product:variants_physical_only_hint")}</p>
            </div>
            <FormInput
              label={t("product:variant_name")}
              name="variantName"
              register={register}
            />
            <FormInput
              label={t("product:sku_barcode")}
              name="sku"
              register={register}
              required
            />
            <FormInput
              label={t("product:attr_size_short")}
              name="attrSize"
              register={register}
            />
            <FormInput
              label={t("product:attr_color_short")}
              name="attrColor"
              register={register}
            />
            <FormInput
              label={t("product:attr_material_short")}
              name="attrMaterial"
              register={register}
            />
            <FormInput
              label={t("product:cost_price")}
              name="costPrice"
              type="number"
              register={register}
            />
            <FormInput
              label={t("product:sale_price")}
              name="salePrice"
              type="number"
              register={register}
            />
            <FormInput
              label={t("product:stock_quantity")}
              name="stockQuantity"
              type="number"
              register={register}
            />
            <div className="lg:col-span-3">
              <label className="text-sm font-medium text-linkText leading-6 mb-1 block">
                {t("product:attributes_json")}
              </label>
              <textarea
                rows={3}
                {...register("attributesJson")}
                placeholder='{"Custom":"value"}'
                className="w-full rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 p-3 text-sm font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-teal-500 focus:outline-0"
              />
              <p className="text-xs text-slate-500 dark:text-white/50 mt-1">
                {t("product:variant_row_hint")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-end mt-7 pt-6 border-t border-slate-200 dark:border-white/20">
            <Button
              type="button"
              title={t("cancel")}
              onClick={() => navigate("/inventory/variants")}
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

export default AddVariant;
