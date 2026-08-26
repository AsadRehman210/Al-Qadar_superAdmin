import { useMemo } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import Button from "components/Button";
import { HiOutlinePlusCircle, HiOutlineTrash } from "react-icons/hi2";
import { getFinishedGoodVariants, getRawMaterialVariants } from "../../variantFakeData";
import {
  defaultRawLine,
  variantOptionLabel,
} from "../productionFakeData";

const ProductionOrderForm = () => {
  const { t } = useTranslation();
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "rawLines",
  });

  const statusOpts = useMemo(
    () => [
      { id: "Draft", title: "production:st_draft" },
      { id: "In progress", title: "production:st_in_progress" },
      { id: "Completed", title: "production:st_completed" },
      { id: "Cancelled", title: "production:st_cancelled" },
    ],
    [],
  );

  const variantOpts = useMemo(
    () =>
      getFinishedGoodVariants().map((v) => ({
        id: v.id,
        title: variantOptionLabel(v),
      })),
    [],
  );

  const rawMaterialOpts = useMemo(
    () =>
      getRawMaterialVariants().map((v) => ({
        id: v.id,
        title: variantOptionLabel(v),
      })),
    [],
  );

  const statusId = watch("status");
  const variantId = watch("outputVariantId");

  const selStatus = useMemo(
    () => statusOpts.find((o) => o.id === statusId) || statusOpts[0],
    [statusOpts, statusId],
  );

  const selVariant = useMemo(
    () => variantOpts.find((o) => o.id === variantId) || {},
    [variantOpts, variantId],
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormInput
          label={t("production:order_number")}
          name="orderNumber"
          register={register}
          errors={errors}
          required
          placeholder="MO-2025-001"
        />
        <div>
          <label className="text-sm font-medium text-linkText mb-1 block">
            {t("production:status")}
          </label>
          <SelectDropdown
            data={statusOpts}
            selected={selStatus}
            setSelected={(opt) =>
              setValue("status", opt?.id ?? "Draft", { shouldValidate: true })
            }
            hideClear
            classes="!h-[46px] !rounded-lg"
          />
        </div>
        <FormInput
          label={t("production:scheduled_date")}
          name="scheduledDate"
          type="date"
          register={register}
          errors={errors}
        />
        <FormInput
          label={t("production:completed_date")}
          name="completedDate"
          type="date"
          register={register}
          errors={errors}
        />
        <div className="md:col-span-2">
          <label className="text-sm font-medium text-linkText mb-1 block">
            {t("production:finished_output")}
          </label>
          <SelectDropdown
            data={variantOpts}
            selected={selVariant}
            setSelected={(opt) =>
              setValue("outputVariantId", opt?.id ?? "", {
                shouldValidate: true,
              })
            }
            placeholder={t("product:select_product")}
            hideClear
            classes="!h-[46px] !rounded-lg"
          />
        </div>
        <FormInput
          label={t("production:output_quantity")}
          name="outputQuantity"
          type="number"
          register={register}
          errors={errors}
          placeholder="0"
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white/95">
            {t("production:raw_materials")}
          </h3>
          <Button
            type="button"
            title={t("production:add_raw_line")}
            icon={HiOutlinePlusCircle}
            onClick={() => append(defaultRawLine())}
            className="!w-auto !rounded-lg !h-10 !px-4 !border border-teal-600 !text-teal-700 !bg-teal-50 hover:!bg-teal-100 dark:!border-teal-500/50 dark:!text-teal-200 dark:!bg-teal-500/10"
            iconClass="h-5 w-5"
          />
        </div>

        <p className="text-xs text-slate-400 dark:text-white/40 -mt-2 mb-3">{t("production:raw_materials_hint")}</p>
        <div className="space-y-4">
          {fields.map((field, index) => (
            <RawLineRow
              key={field.id}
              index={index}
              rawMaterialOpts={rawMaterialOpts}
              watch={watch}
              setValue={setValue}
              register={register}
              errors={errors}
              showLabels={index === 0}
              canRemove={fields.length > 1}
              onRemove={() => remove(index)}
              t={t}
            />
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-linkText mb-1 block">
          {t("production:notes")}
        </label>
        <textarea
          {...register("notes")}
          rows={4}
          className="w-full rounded-lg border border-[#E0E5F2] bg-white px-3 py-2 text-sm text-black transition duration-300 hover:border-[#ffba32] focus:border-[#ffba32] focus:outline-0 dark:bg-white/10 dark:border-white/20 dark:text-white"
        />
      </div>
    </div>
  );
};

function RawLineRow({ index, rawMaterialOpts, watch, setValue, register, errors, showLabels, canRemove, onRemove, t }) {
  const variantId = watch(`rawLines.${index}.variantId`);
  const selVariant = useMemo(
    () => rawMaterialOpts.find((o) => o.id === variantId) || null,
    [rawMaterialOpts, variantId],
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 p-4 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50/80 dark:bg-white/5">
      <div className="sm:col-span-7">
        {showLabels && (
          <label className="text-sm font-medium text-linkText mb-1 block">{t("production:raw_material")}</label>
        )}
        <SelectDropdown
          data={rawMaterialOpts}
          selected={selVariant}
          setSelected={(opt) => setValue(`rawLines.${index}.variantId`, opt?.id ?? "", { shouldValidate: true })}
          placeholder={t("production:select_raw_material")}
          emptyMessage={t("production:no_raw_materials")}
          hideClear
          classes="!h-[46px] !rounded-lg"
        />
      </div>
      <div className="sm:col-span-4">
        <FormInput
          label={showLabels ? t("production:planned_qty") : ""}
          name={`rawLines.${index}.quantity`}
          type="number"
          register={register}
          errors={errors}
          placeholder="0"
        />
      </div>
      <div className="sm:col-span-1 flex items-end justify-end pb-1">
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
            title={t("production:remove_line")}
          >
            <HiOutlineTrash className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}

export default ProductionOrderForm;
