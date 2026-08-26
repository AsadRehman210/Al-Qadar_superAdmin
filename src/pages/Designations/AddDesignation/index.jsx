import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import {
  FAKE_DESIGNATIONS,
  DESIGNATION_LEVELS,
  DESIGNATION_GRADES,
  addDesignation,
  updateDesignation,
} from "../designationFakeData";
import { FAKE_DEPARTMENTS } from "../../Departments/departmentFakeData";

import { activeInactiveOptions as STATUS_OPTS } from "global/constant";

const AddDesignation = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isRTL = i18n.language === "ar";

  const existing = useMemo(
    () => FAKE_DESIGNATIONS.find((d) => d.id === id),
    [id],
  );

  const deptOpts = useMemo(
    () => [
      { id: "", title: "— Select Department —" },
      ...FAKE_DEPARTMENTS.map((d) => ({ id: d.name, title: d.name })),
    ],
    [],
  );

  const [selLevel, setSelLevel] = useState(DESIGNATION_LEVELS[4]);
  const [selGrade, setSelGrade] = useState(DESIGNATION_GRADES[3]);
  const [selStatus, setSelStatus] = useState(STATUS_OPTS[0]);
  const [selDept, setSelDept] = useState(deptOpts[0]);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      code: "",
      title: "",
      shortName: "",
      minSalary: "",
      maxSalary: "",
      overtimeRate: "",
      description: "",
      responsibilities: "",
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        code: existing.code || "",
        title: existing.title || "",
        shortName: existing.shortName || "",
        minSalary: existing.minSalary || "",
        maxSalary: existing.maxSalary || "",
        overtimeRate: existing.overtimeRate || "",
        description: existing.description || "",
        responsibilities: existing.responsibilities || "",
      });
      const lvl = DESIGNATION_LEVELS.find((l) => l.id === existing.level);
      if (lvl) setSelLevel(lvl);
      const grd = DESIGNATION_GRADES.find((g) => g.id === existing.grade);
      if (grd) setSelGrade(grd);
      const st = STATUS_OPTS.find((s) => s.id === existing.status);
      if (st) setSelStatus(st);
      const dept = deptOpts.find((d) => d.id === existing.department);
      if (dept) setSelDept(dept);
    }
  }, [existing, reset, deptOpts]);

  const onSubmit = (data) => {
    const payload = {
      ...data,
      minSalary: data.minSalary === "" ? 0 : Number(data.minSalary),
      maxSalary: data.maxSalary === "" ? 0 : Number(data.maxSalary),
      overtimeRate: data.overtimeRate === "" ? 0 : Number(data.overtimeRate),
      level: selLevel?.id,
      grade: selGrade?.id,
      status: selStatus?.id,
      department: selDept?.id,
    };
    if (existing) updateDesignation(existing.id, payload);
    else addDesignation(payload);
    toast.success(
      existing ? t("designation:update_success") : t("designation:save_success"),
    );
    navigate("/designations");
  };

  const labelCls = "text-sm font-medium text-linkText mb-1 block";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 flex flex-wrap items-center gap-4 dark:text-white">
          <Button
            type="button"
            onClick={() => navigate("/designations")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-white/10 dark:border-white/20 dark:text-white/90 transition-all"
            iconClass="!text-lg"
          />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {existing
                ? t("designation:edit_designation")
                : t("designation:add_designation")}
            </h1>
            <p className="text-mutedForeground text-sm mt-1">
              {t("designation:module_desc")}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)]"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              label={t("designation:code")}
              name="code"
              register={register}
              required
              placeholder="DES-001"
            />
            <FormInput
              label={t("designation:title")}
              name="title"
              register={register}
              required
              placeholder="e.g. Finance Manager"
            />
            <FormInput
              label={t("designation:short_name")}
              name="shortName"
              register={register}
              placeholder="e.g. FM"
            />

            <div>
              <label className={labelCls}>{t("designation:department")}</label>
              <SelectDropdown
                data={deptOpts}
                selected={selDept}
                setSelected={setSelDept}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>

            <FormInput
              label={`${t("designation:min_salary")} (SAR)`}
              name="minSalary"
              register={register}
              type="number"
              placeholder="0.00"
            />
            <FormInput
              label={`${t("designation:max_salary")} (SAR)`}
              name="maxSalary"
              register={register}
              type="number"
              placeholder="0.00"
            />
            <FormInput
              label={`${t("designation:overtime_rate")} (SAR/hr)`}
              name="overtimeRate"
              register={register}
              type="number"
              placeholder="0.00"
            />

            <div>
              <label className={labelCls}>{t("designation:status")}</label>
              <SelectDropdown
                data={STATUS_OPTS}
                selected={selStatus}
                setSelected={setSelStatus}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>

            <div className="lg:col-span-3">
              <label className={labelCls}>{t("designation:description")}</label>
              <textarea
                rows={3}
                {...register("description")}
                placeholder={t("designation:description_placeholder")}
                className="w-full rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 p-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-teal-500 focus:outline-0"
              />
            </div>

            <div className="lg:col-span-3">
              <label className={labelCls}>{t("designation:responsibilities")}</label>
              <textarea
                rows={3}
                {...register("responsibilities")}
                placeholder={t("designation:responsibilities_placeholder")}
                className="w-full rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 p-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-teal-500 focus:outline-0"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-end mt-7 pt-6 border-t border-slate-200 dark:border-white/20">
            <Button
              type="button"
              title={t("cancel")}
              onClick={() => navigate("/designations")}
              className="!rounded-md !bg-slate-200 dark:!bg-white/20 !text-slate-700 dark:!text-white"
            />
            <Button
              type="submit"
              title={existing ? t("update") : t("save")}
              btn="primary"
              className="!rounded-md !bg-[var(--color-teal-500)] hover:!bg-[var(--color-teal-600)] !border-0"
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDesignation;
