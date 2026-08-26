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
import { FAKE_ASSET_CATEGORIES } from "../../assetFakeData";


const STATUS_OPTS = [
  { id: "Active", title: "asset:active" },
  { id: "Inactive", title: "asset:inactive" },
];

const AddAssetCategory = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const existing = useMemo(
    () => FAKE_ASSET_CATEGORIES.find((c) => c.id === id),
    [id],
  );

  const [selStatus, setSelStatus] = useState(STATUS_OPTS[0]);

  const { register, handleSubmit, reset } = useForm({
    mode: "onChange",
    defaultValues: {
      code: "",
      name: "",
      description: "",
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        code: existing.code || "",
        name: existing.name || "",
        description: existing.description || "",
      });
      const st = STATUS_OPTS.find((x) => x.id === existing.status);
      setSelStatus(st || STATUS_OPTS[0]);
    }
  }, [existing, reset]);

  useEffect(() => {
    if (id && !checkRoleAuth()) {
      toast.error(t("asset:not_authorized"));
      navigate("/assets-categories");
    } else if (!id && !checkRoleAuth()) {
      toast.error(t("asset:not_authorized"));
      navigate("/assets-categories");
    }
  }, [id, navigate, t]);

  const onSubmit = (data) => {
    if (!String(data.code || "").trim()) {
      toast.error(t("asset:code_required"));
      return;
    }
    if (!String(data.name || "").trim()) {
      toast.error(t("asset:name_required"));
      return;
    }
    console.log("Asset category:", { ...data, status: selStatus?.id });
    toast.success(id ? t("asset:update_success") : t("asset:save_success"));
    navigate("/assets-categories");
  };

  if (id && !checkRoleAuth()) return null;
  if (!id && !checkRoleAuth()) return null;

  const isRTL = i18n.language === "ar";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 relative flex flex-wrap items-center gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
          <Button
            type="button"
            onClick={() => navigate("/assets-categories")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:text-teal-700 dark:bg-white/10 dark:border-white/20 dark:text-white/90 dark:hover:bg-white/20 dark:hover:text-teal-300 transition-all duration-250"
            iconClass="!text-lg"
          />
          <div className="flex flex-col space-y-2 min-w-0 flex-1">
            <h1 className="text-3xl font-bold tracking-tight">
              {id ? t("asset:edit_category") : t("asset:add_category")}
            </h1>
            <p className="text-mutedForeground">{t("asset:categories_desc")}</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)] dark:border-l-teal-500/60"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label={t("asset:code")}
              name="code"
              register={register}
              required
              placeholder="IT"
            />
            <FormInput
              label={t("asset:category_name")}
              name="name"
              register={register}
              required
            />
            <div className="md:col-span-2">
              <FormInput
                label={t("asset:description")}
                name="description"
                register={register}
                placeholder=""
              />
            </div>
            <div>
              <label className="text-sm font-medium text-linkText mb-1 block">
                {t("asset:status")}
              </label>
              <SelectDropdown
                data={STATUS_OPTS}
                selected={selStatus}
                setSelected={setSelStatus}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-end mt-7 pt-6 border-t border-slate-200 dark:border-white/20">
            <Button
              type="button"
              title={t("cancel")}
              onClick={() => navigate("/assets-categories")}
              className="!rounded-md !bg-slate-200 dark:!bg-white/20 !text-slate-700 dark:!text-white"
            />
            <Button
              type="submit"
              title={id ? t("update") : t("save")}
              btn="primary"
              className="!rounded-md !bg-[var(--color-teal-500)] hover:!bg-[var(--color-teal-600)] !border-0"
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAssetCategory;
