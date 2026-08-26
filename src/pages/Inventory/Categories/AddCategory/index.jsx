import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import { checkRoleAuth } from "global/helper";
import {
  FAKE_CATEGORY_RECORDS,
  parentCategoryOptions,
} from "../../categoryFakeData";
import { STATUS_OPTIONS } from "../../productFakeData";


const AddCategory = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const existing = useMemo(
    () => FAKE_CATEGORY_RECORDS.find((c) => c.id === id),
    [id],
  );

  const parentOpts = useMemo(() => {
    const opts = parentCategoryOptions(id).map((c) => ({ ...c, title: c.name }));
    return [{ id: "", title: t("product:no_parent_category"), name: "" }, ...opts];
  }, [id, t]);

  const [selParent, setSelParent] = useState(parentOpts[0]);
  const [selStatus, setSelStatus] = useState(STATUS_OPTIONS[0]);

  const { register, handleSubmit, reset, setValue, trigger } = useForm({
    mode: "onChange",
    defaultValues: {
      name: "",
      parentCategoryId: "",
      description: "",
      status: "Active",
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name || "",
        parentCategoryId: existing.parentCategoryId || "",
        description: existing.description || "",
        status: existing.status || "Active",
      });
      if (existing.parentCategoryId) {
        const p = parentOpts.find((o) => o.id === existing.parentCategoryId);
        setSelParent(p || parentOpts[0]);
      } else {
        setSelParent(parentOpts[0]);
      }
      const st = STATUS_OPTIONS.find((x) => x.id === existing.status);
      setSelStatus(st || STATUS_OPTIONS[0]);
    }
  }, [existing, reset, parentOpts]);

  const onSubmit = (data) => {
    const parentId = selParent?.id || "";
    const now = new Date().toISOString();
    console.log("Category save:", {
      ...data,
      parentCategoryId: parentId || null,
      status: selStatus?.id,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    });
    navigate("/inventory/categories");
  };

  const handleParentSelect = (v) => {
    const next = v?.id !== undefined ? v : parentOpts[0];
    setSelParent(next);
    setValue("parentCategoryId", next?.id || "");
    trigger("parentCategoryId");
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
            onClick={() => navigate("/inventory/categories")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:text-teal-700 dark:bg-white/10 dark:border-white/20 dark:text-white/90 dark:hover:bg-white/20 dark:hover:text-teal-300 transition-all duration-250"
            iconClass="!text-lg"
          />
          <div className="flex flex-col space-y-2 min-w-0 flex-1">
            <h1 className="text-3xl font-bold tracking-tight">
              {id ? t("product:edit_category") : t("product:add_category")}
            </h1>
            <p className="text-mutedForeground">
              {t("product:category_module_desc")}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)] dark:border-l-teal-500/60"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label={t("product:category_name")}
              name="name"
              register={register}
              required
            />
            <SelectDropdown
              label="product:parent_category"
              data={parentOpts}
              selected={selParent}
              setSelected={handleParentSelect}
              name="parentCategoryId"
              register={register}
              setValue={setValue}
              trigger={trigger}
              valueKey="id"
              hideClear={false}
            />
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
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-linkText leading-6 mb-1 block">
                {t("product:description")}
              </label>
              <textarea
                rows={4}
                {...register("description")}
                className="w-full rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 p-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-teal-500 focus:outline-0"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-end mt-7 pt-6 border-t border-slate-200 dark:border-white/20">
            <Button
              type="button"
              title={t("cancel")}
              onClick={() => navigate("/inventory/categories")}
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

export default AddCategory;
