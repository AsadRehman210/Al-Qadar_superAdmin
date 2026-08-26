import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { FiArrowLeft } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import { getWarehouseById, createWarehouse, updateWarehouse, WAREHOUSE_STATUS_OPTS } from "../warehouseFakeData";
import { useState } from "react";

const AddWarehouse = () => {
  const { t } = useTranslation("warehouse");
  const navigate = useNavigate();
  const { id }   = useParams();
  const isEdit   = Boolean(id);

  const existing = useMemo(() => id ? getWarehouseById(id) : null, [id]);
  const [selStatus, setSelStatus] = useState(WAREHOUSE_STATUS_OPTS[0]);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { code: "", name: "", location: "", manager: "", capacity: "", unit: "sqm", description: "" },
  });

  useEffect(() => {
    if (existing) {
      reset({ code: existing.code, name: existing.name, location: existing.location, manager: existing.manager, capacity: existing.capacity, unit: existing.unit || "sqm", description: existing.description || "" });
      const s = WAREHOUSE_STATUS_OPTS.find((o) => o.id === existing.status);
      if (s) setSelStatus(s);
    }
  }, [existing, reset]);

  const onSubmit = (data) => {
    const payload = { ...data, status: selStatus?.id };
    if (isEdit) updateWarehouse(id, payload);
    else        createWarehouse(payload);
    toast.success(isEdit ? t("update_success") : t("save_success"));
    navigate("/warehouse");
  };

  const labelCls    = "text-sm font-medium text-linkText mb-1 block";
  const sectionHead = "text-lg font-semibold text-slate-900 dark:text-white pb-2 mb-6 border-b border-slate-200 dark:border-white/10";

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-center gap-4 dark:text-white">
        <Button type="button" onClick={() => navigate("/warehouse")} icon={FiArrowLeft} className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 text-slate-700 dark:bg-white/10 dark:border-white/20 dark:text-white/90" iconClass="!text-lg" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{isEdit ? t("edit_warehouse") : t("add_warehouse")}</h1>
          <p className="text-mutedForeground text-sm mt-1">{t("module_desc")}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-white/10 rounded-3xl border border-slate-200 dark:border-white/20 p-8 border-l-4 !border-l-[var(--color-btnPrimary)]">
        <h3 className={sectionHead}>{t("warehouse_info")}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <FormInput label={t("code")}     name="code"     register={register} errors={errors} placeholder="WH-001" />
          <FormInput label={t("name")}     name="name"     register={register} errors={errors} required={t("name_required")} placeholder={t("name")} />
          <FormInput label={t("manager")}  name="manager"  register={register} errors={errors} placeholder="Manager Name" />
          <FormInput label={t("capacity")} name="capacity" register={register} errors={errors} placeholder="5000" type="number" />
          <FormInput label={t("unit")}     name="unit"     register={register} errors={errors} placeholder="sqm / pallets" />
          <div>
            <label className={labelCls}>{t("status")}</label>
            <SelectDropdown data={WAREHOUSE_STATUS_OPTS} selected={selStatus} setSelected={setSelStatus} hideClear classes="!h-[46px] !rounded-lg" />
          </div>
          <div className="md:col-span-2 lg:col-span-3">
            <FormInput label={t("location")}    name="location"    register={register} errors={errors} required={t("location_required")} placeholder="City — Zone — Block" />
          </div>
          <div className="md:col-span-2 lg:col-span-3">
            <FormInput label={t("description")} name="description" register={register} errors={errors} placeholder={t("description")} />
          </div>
        </div>

        <div className="flex flex-wrap gap-3 justify-end pt-6 border-t border-slate-200 dark:border-white/20">
          <Button type="button" title={t("cancel", { ns: "translation" })} onClick={() => navigate("/warehouse")} className="!rounded-md !bg-slate-200 dark:!bg-white/20 !text-slate-700 dark:!text-white" />
          <Button type="submit" title={isEdit ? t("update", { ns: "translation" }) : t("save", { ns: "translation" })} btn="primary" className="!rounded-md !bg-[var(--color-teal-500)] hover:!bg-[var(--color-teal-600)] !border-0" />
        </div>
      </form>
    </div>
  );
};

export default AddWarehouse;
