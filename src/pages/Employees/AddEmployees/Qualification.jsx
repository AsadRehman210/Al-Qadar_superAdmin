import { useState, useEffect } from "react";
import { useFormContext, useFieldArray, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import moment from "moment";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import Datepicker from "components/Datepicker";
import Button from "components/Button";
import Checkboxes from "components/Checkboxes";
import Calender from "images/icons/calender.png";
import { IoAdd, IoTrashOutline } from "react-icons/io5";

const DEFAULT_EDUCATION = {
  degree_name: "",
  field_major: "",
  institute_university: "",
  board_university: "",
  country_city: "",
  end_date: "",
  percentage_cgpa: "",
};

const DEFAULT_CERTIFICATE = {
  certificate_name: "",
  issuing_organization: "",
  issue_date: "",
  expiry_date: "",
  certificate_id: "",
  no_expiry: true,
};

const DEFAULT_SKILL = {
  skill_name: "",
  proficiency_level: "beginner",
  years_experience: "",
  skill_type: "",
};

const PROFICIENCY_OPTIONS = [
  { title: "Beginner", id: "beginner" },
  { title: "Intermediate", id: "intermediate" },
  { title: "Advanced", id: "advanced" },
  { title: "Expert", id: "expert" },
];

const SKILL_TYPE_OPTIONS = [
  { title: "Technical", id: "technical" },
  { title: "Soft Skill", id: "soft_skill" },
  { title: "Language", id: "language" },
];

const Qualification = ({ setSelectedIndex, setValidValues }) => {
  const { t } = useTranslation();
  const [eduPicker, setEduPicker] = useState({});
  const [certPicker, setCertPicker] = useState({});
  const {
    register,
    control,
    setValue,
    trigger,
    watch,
    formState: { errors },
  } = useFormContext();

  const educationFields = useFieldArray({ control, name: "education" });
  const certificateFields = useFieldArray({ control, name: "certificates" });
  const skillFields = useFieldArray({ control, name: "skills" });

  // Seed one blank row per section on first mount (shared form context has
  // no defaults for these arrays until the user adds something).
  useEffect(() => {
    if (educationFields.fields.length === 0)
      educationFields.append({ ...DEFAULT_EDUCATION });
    if (certificateFields.fields.length === 0)
      certificateFields.append({ ...DEFAULT_CERTIFICATE });
    if (skillFields.fields.length === 0) skillFields.append({ ...DEFAULT_SKILL });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onNext = (e) => {
    e.preventDefault();
    setValidValues(3);
    setSelectedIndex(3);
  };

  return (
    <form onSubmit={onNext} className="w-full">
      <div className="space-y-10">
        {/* Education Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              {t("employees:education")}
            </h3>
            <Button
              type="button"
              icon={IoAdd}
              title={t("employees:add_education")}
              btn="primary"
              // className="!rounded-lg !h-10 !text-sm"
              onClick={() => educationFields.append({ ...DEFAULT_EDUCATION })}
            />
          </div>
          <div className="space-y-6">
            {educationFields.fields.map((field, index) => (
              <div
                key={field.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-white/20 bg-slate-50/50 dark:bg-white/5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600 dark:text-white/80">
                    {t("employees:education")} #{index + 1}
                  </span>
                  {educationFields.fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => educationFields.remove(index)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                      title={t("employees:remove")}
                    >
                      <IoTrashOutline className="h-5 w-5" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormInput
                    label={t("employees:degree_name")}
                    name={`education.${index}.degree_name`}
                    register={register}
                    errors={errors}
                    placeholder="e.g. BSc, MBA"
                    pattern={/[a-zA-Z0-9\s.'-]/}
                    minLength={2}
                    maxLength={100}
                  />
                  <FormInput
                    label={t("employees:field_major")}
                    name={`education.${index}.field_major`}
                    register={register}
                    errors={errors}
                    placeholder="e.g. Computer Science"
                    pattern={/[a-zA-Z0-9\s.'-]/}
                    minLength={2}
                    maxLength={100}
                  />
                  <FormInput
                    label={t("employees:board_university")}
                    name={`education.${index}.board_university`}
                    register={register}
                    errors={errors}
                    placeholder="e.g. HEC, CBSE"
                    pattern={/[a-zA-Z0-9\s.'-]/}
                    minLength={2}
                    maxLength={100}
                  />
                  <FormInput
                    label={t("employees:country_city")}
                    name={`education.${index}.country_city`}
                    register={register}
                    errors={errors}
                    placeholder="e.g. Riyadh, Saudi Arabia"
                    pattern={/[a-zA-Z0-9\s.'-]/}
                    minLength={2}
                    maxLength={100}
                  />
                  <div className="relative">
                    <Datepicker
                      label={t("employees:end_date_passing_year")}
                      name={`education.${index}.end_date`}
                      register={register}
                      errors={{
                        [`education.${index}.end_date`]:
                          errors?.education?.[index]?.end_date,
                      }}
                      position="right"
                      Icon={Calender}
                      trigger={trigger}
                      setValue={setValue}
                      selected={eduPicker[`${field.id}-e`] ?? ""}
                      setSelected={(val) =>
                        setEduPicker((p) => ({ ...p, [`${field.id}-e`]: val }))
                      }
                      isDefaultSelection={false}
                      max={moment().format("DD-MM-YYYY")}
                    />
                  </div>
                  <FormInput
                    label={t("employees:percentage_cgpa")}
                    name={`education.${index}.percentage_cgpa`}
                    register={register}
                    errors={errors}
                    type="number"
                    placeholder="e.g. 3.5 or 85"
                    min={0}
                    max={100}
                    decimal
                    decimalPlaces={2}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Certificates Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              {t("employees:certifications")}
            </h3>
            <Button
              type="button"
              icon={IoAdd}
              title={t("employees:add_certificate")}
              btn="primary"
              // className="!rounded-md !h-10 !text-sm"
              onClick={() =>
                certificateFields.append({ ...DEFAULT_CERTIFICATE })
              }
            />
          </div>
          <div className="space-y-6">
            {certificateFields.fields.map((field, index) => (
              <div
                key={field.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-white/20 bg-slate-50/50 dark:bg-white/5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600 dark:text-white/80">
                    {t("employees:certificate")} #{index + 1}
                  </span>
                  {certificateFields.fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => certificateFields.remove(index)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                      title={t("employees:remove")}
                    >
                      <IoTrashOutline className="h-5 w-5" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormInput
                    label={t("employees:certificate_name")}
                    name={`certificates.${index}.certificate_name`}
                    register={register}
                    errors={errors}
                    placeholder="e.g. AWS Certified Developer"
                    pattern={/[a-zA-Z0-9\s.'-]/}
                    minLength={2}
                    maxLength={100}
                  />
                  <FormInput
                    label={t("employees:issuing_organization")}
                    name={`certificates.${index}.issuing_organization`}
                    register={register}
                    errors={errors}
                    placeholder="e.g. Microsoft, Google"
                    pattern={/[a-zA-Z0-9\s.'-]/}
                    minLength={2}
                    maxLength={100}
                  />
                  <div className="relative">
                    <Datepicker
                      label={t("employees:issue_date")}
                      name={`certificates.${index}.issue_date`}
                      register={register}
                      errors={{
                        [`certificates.${index}.issue_date`]:
                          errors?.certificates?.[index]?.issue_date,
                      }}
                      position="right"
                      Icon={Calender}
                      trigger={trigger}
                      setValue={setValue}
                      selected={certPicker[`${field.id}-i`] ?? ""}
                      setSelected={(val) =>
                        setCertPicker((p) => ({ ...p, [`${field.id}-i`]: val }))
                      }
                      isDefaultSelection={false}
                      max={moment().format("DD-MM-YYYY")}
                    />
                  </div>
                  <FormInput
                    label={t("employees:certificate_id")}
                    name={`certificates.${index}.certificate_id`}
                    register={register}
                    errors={errors}
                    placeholder="License / Certificate ID"
                  />
                  <Controller
                    name={`certificates.${index}.no_expiry`}
                    control={control}
                    render={({ field }) => (
                      <Checkboxes
                        enabled={!!field.value}
                        onChange={field.onChange}
                        label={t("employees:no_expiry")}
                        labelClass="text-sm font-medium text-slate-700 dark:text-white/90"
                        fieldClass="pt-6"
                      />
                    )}
                  />
                  {!watch(`certificates.${index}.no_expiry`) && (
                    <div className="relative">
                      <Datepicker
                        label={t("employees:expiry_date")}
                        name={`certificates.${index}.expiry_date`}
                        register={register}
                        errors={{
                          [`certificates.${index}.expiry_date`]:
                            errors?.certificates?.[index]?.expiry_date,
                        }}
                        position="right"
                        Icon={Calender}
                        trigger={trigger}
                        setValue={setValue}
                        selected={certPicker[`${field.id}-x`] ?? ""}
                        setSelected={(val) =>
                          setCertPicker((p) => ({ ...p, [`${field.id}-x`]: val }))
                        }
                        isDefaultSelection={false}
                        required
                        min={certPicker[`${field.id}-i`] || undefined}
                        minErrorMessage="Expiry date must be on or after issue date"
                      />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              {t("employees:skills")}
            </h3>
            <Button
              type="button"
              icon={IoAdd}
              title={t("employees:add_skill")}
              btn="primary"
              // className="!rounded-md !h-10 !text-sm"
              onClick={() => skillFields.append({ ...DEFAULT_SKILL })}
            />
          </div>
          <div className="space-y-6">
            {skillFields.fields.map((field, index) => (
              <div
                key={field.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-white/20 bg-slate-50/50 dark:bg-white/5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600 dark:text-white/80">
                    {t("employees:skill")} #{index + 1}
                  </span>
                  {skillFields.fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => skillFields.remove(index)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                      title={t("employees:remove")}
                    >
                      <IoTrashOutline className="h-5 w-5" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormInput
                    label={t("employees:skill_name")}
                    name={`skills.${index}.skill_name`}
                    register={register}
                    errors={errors}
                    placeholder="e.g. React.js, Communication, Excel"
                    pattern={/[a-zA-Z0-9\s.'-]/}
                    minLength={2}
                    maxLength={100}
                  />
                  <SelectDropdown
                    label={t("employees:proficiency_level")}
                    data={PROFICIENCY_OPTIONS}
                    selected={
                      PROFICIENCY_OPTIONS.find(
                        (o) => o.id === watch(`skills.${index}.proficiency_level`),
                      ) || PROFICIENCY_OPTIONS[0]
                    }
                    setSelected={(v) =>
                      setValue(
                        `skills.${index}.proficiency_level`,
                        v?.id || "beginner",
                      )
                    }
                    name={`skills.${index}.proficiency_level`}
                    register={register}
                    setValue={setValue}
                    trigger={trigger}
                    valueKey="id"
                    hideClear
                    classes="!h-11 !rounded-xl"
                  />
                  <FormInput
                    label={t("employees:years_experience")}
                    name={`skills.${index}.years_experience`}
                    register={register}
                    errors={errors}
                    placeholder="e.g. 2 years"
                  />
                  <SelectDropdown
                    label={`${t("employees:skill_type")} (${t("employees:optional")})`}
                    data={SKILL_TYPE_OPTIONS}
                    selected={
                      SKILL_TYPE_OPTIONS.find(
                        (o) => o.id === watch(`skills.${index}.skill_type`),
                      ) || {}
                    }
                    setSelected={(v) =>
                      setValue(`skills.${index}.skill_type`, v?.id || "")
                    }
                    name={`skills.${index}.skill_type`}
                    register={register}
                    setValue={setValue}
                    trigger={trigger}
                    valueKey="id"
                    placeholder={t("employees:select")}
                    classes="!h-11 !rounded-xl"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 justify-end mt-7 pt-6 border-t border-slate-200 dark:border-white/20">
        <Button
          type="button"
          title={t("back")}
          btn="outline"
          onClick={() => setSelectedIndex(1)}
        />
        <Button type="submit" title={t("next")} btn="primary" />
      </div>
    </form>
  );
};

export default Qualification;
