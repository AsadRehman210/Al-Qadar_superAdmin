import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import moment from "moment";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import Datepicker from "components/Datepicker";
import Button from "components/Button";
import Calender from "images/icons/calender.png";
import { addEmployee } from "../employeesFakeData";
import {
  HiOutlineCurrencyDollar,
  HiOutlineMinusCircle,
  HiOutlinePlusCircle,
} from "react-icons/hi2";

const PAYMENT_STATUS_OPTIONS = [
  { id: "pending", title: "Pending" },
  { id: "processing", title: "Processing" },
  { id: "paid", title: "Paid" },
];

import { salaryAllowanceKeys as ALLOWANCE_KEYS, salaryDeductionKeys as DEDUCTION_KEYS } from "global/constant";

const Salary = ({ setSelectedIndex }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { register, watch, getValues, setValue, trigger, formState: { errors } } = useFormContext();
  const [selPaymentStatus, setSelPaymentStatus] = useState(PAYMENT_STATUS_OPTIONS[0]);
  const [selPaymentDate, setSelPaymentDate] = useState("");
  const [selEffectiveFrom, setSelEffectiveFrom] = useState("");
  const [selEffectiveTo, setSelEffectiveTo] = useState("");

  const watchedValues = watch();

  const totalAllowances = ALLOWANCE_KEYS.reduce(
    (sum, key) => sum + (parseFloat(watchedValues[key]) || 0),
    0,
  );
  const totalDeductions = DEDUCTION_KEYS.reduce(
    (sum, key) => sum + (parseFloat(watchedValues[key]) || 0),
    0,
  );
  const basicSalary = parseFloat(watchedValues.basic_salary) || 0;
  const grossSalary = basicSalary + totalAllowances;
  const netSalary = grossSalary - totalDeductions;
  const overtimeRate = parseFloat(watchedValues.designation_overtime_rate) || 0;

  // Upload fields end up in different shapes depending on how the picker
  // registers its value: a plain File (UploadSingleFile's setValue), a
  // FileList (the raw, un-wired native input), or an array (UploadMultipleFile).
  // Normalize to a flat array of real Files.
  const asFileArray = (value) => {
    if (!value) return [];
    if (value instanceof File) return [value];
    return Array.from(value).filter((f) => f instanceof File);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const salaryValid = await trigger(["basic_salary", "bank_name", "branch_name", "account_no"]);
    if (!salaryValid) return;
    if (selEffectiveFrom && selEffectiveTo
      && moment(selEffectiveTo, "DD-MM-YYYY").isBefore(moment(selEffectiveFrom, "DD-MM-YYYY"))) {
      toast.error(t("employees:effective_to_after_from", "Effective to must be on or after effective from"));
      return;
    }
    const formData = getValues();
    // File inputs don't carry a displayable URL — turn selected files into
    // preview URLs, otherwise store null so downstream views render an
    // empty state instead of erroring.
    const selectedFile = asFileArray(formData.image)[0];
    const image = selectedFile ? URL.createObjectURL(selectedFile) : null;

    const resumeFile = asFileArray(formData.resume)[0];
    const resume = resumeFile
      ? { name: resumeFile.name, url: URL.createObjectURL(resumeFile) }
      : null;

    const idProofFile = asFileArray(formData.id_proof)[0];
    const id_proof = idProofFile
      ? { name: idProofFile.name, url: URL.createObjectURL(idProofFile) }
      : null;

    const certificateFiles = asFileArray(formData.certificate_documents);
    const certificate_documents = certificateFiles.map((f) => ({
      name: f.name,
      url: URL.createObjectURL(f),
    }));

    const record = addEmployee({
      ...formData,
      image,
      resume,
      id_proof,
      certificate_documents,
      overtime_rate: overtimeRate,
      gross_salary: grossSalary,
      net_salary: netSalary,
    });
    navigate(`/employees/details/${record._id}`);
  };

  return (
    <form onSubmit={onSubmit} className="w-full">
      <div className="space-y-8">
        {/* Basic Salary Card */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-white/20 bg-gradient-to-br from-teal-50 to-emerald-50/50 dark:from-teal-500/10 dark:to-emerald-500/5">
          <div className="flex items-center gap-2 mb-4">
            <HiOutlineCurrencyDollar className="h-6 w-6 text-teal-600 dark:text-teal-400" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              {t("employees:basic_salary")}
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label={t("employees:basic_salary")}
              name="basic_salary"
              type="number"
              register={register}
              errors={errors}
              defaultValue={15000}
              required
              min={0.01}
              decimal
              decimalPlaces={3}
              maxLength={10}
            />
            <div>
              <label className="text-sm text-linkText font-medium leading-6 mb-1 flex items-center">
                {t("employees:overtime_rate")}
              </label>
              <div className="h-[46px] rounded-lg border border-[#E0E5F2] bg-slate-50 dark:bg-white/5 dark:border-white/20 flex items-center px-4 text-sm font-semibold text-slate-700 dark:text-white/90">
                {watchedValues.role ? overtimeRate.toLocaleString() : "—"}
              </div>
              <p className="text-xs text-slate-400 dark:text-white/40 mt-1">
                {t("employees:overtime_rate_hint")}
              </p>
            </div>
          </div>
        </div>

        {/* Allowances Card */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-white/20 bg-white dark:bg-white/5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <HiOutlinePlusCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {t("employees:allowances")}
              </h3>
            </div>
            <div className="px-4 py-2 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold">
              {t("employees:total")}: {totalAllowances.toLocaleString()}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label={t("employees:hra")}
              name="hra"
              type="number"
              register={register}
              errors={errors}
              defaultValue={0}
            />
            <FormInput
              label={t("employees:medical_allowance")}
              name="medical_allowance"
              type="number"
              register={register}
              errors={errors}
              defaultValue={0}
            />
            <FormInput
              label={t("employees:transport_allowance")}
              name="transport_allowance"
              type="number"
              register={register}
              errors={errors}
              defaultValue={0}
            />
            <FormInput
              label={t("employees:food_allowance")}
              name="food_allowance"
              type="number"
              register={register}
              errors={errors}
              defaultValue={0}
            />
            <FormInput
              label={t("employees:mobile_allowance")}
              name="mobile_allowance"
              type="number"
              register={register}
              errors={errors}
              defaultValue={0}
            />
            <FormInput
              label={t("employees:travel_allowance")}
              name="travel_allowance"
              type="number"
              register={register}
              errors={errors}
              defaultValue={0}
            />
            <div className="md:col-span-2 lg:col-span-1">
              <FormInput
                label={t("employees:other_allowances")}
                name="other_allowances"
                type="number"
                register={register}
                errors={errors}
                defaultValue={0}
              />
            </div>
          </div>
        </div>

        {/* Deductions Card */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-white/20 bg-white dark:bg-white/5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <HiOutlineMinusCircle className="h-6 w-6 text-rose-600 dark:text-rose-400" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {t("employees:deductions")}
              </h3>
            </div>
            <div className="px-4 py-2 rounded-xl bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 font-semibold">
              {t("employees:total")}: {totalDeductions.toLocaleString()}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label={t("employees:tax")}
              name="tax"
              type="number"
              register={register}
              errors={errors}
              defaultValue={0}
            />
            <FormInput
              label={t("employees:provident_fund")}
              name="provident_fund"
              type="number"
              register={register}
              errors={errors}
              defaultValue={0}
            />
            <FormInput
              label={t("employees:loan_deduction")}
              name="loan_deduction"
              type="number"
              register={register}
              errors={errors}
              defaultValue={0}
            />
            <FormInput
              label={t("employees:advance_salary")}
              name="advance_salary"
              type="number"
              register={register}
              errors={errors}
              defaultValue={0}
            />
            <FormInput
              label={t("employees:insurance_deduction")}
              name="insurance_deduction"
              type="number"
              register={register}
              errors={errors}
              defaultValue={0}
            />
            <div className="md:col-span-2 lg:col-span-1">
              <FormInput
                label={t("employees:other_deductions")}
                name="other_deductions"
                type="number"
                register={register}
                errors={errors}
                defaultValue={0}
              />
            </div>
          </div>
        </div>

        {/* Net Salary Summary */}
        <div className="p-6 rounded-2xl border-2 border-teal-500/30 dark:border-teal-500/50 bg-gradient-to-br from-teal-500/10 to-emerald-500/10 dark:from-teal-500/20 dark:to-emerald-500/10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center md:text-start">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-white/70 uppercase tracking-wider">
                {t("employees:gross_salary")}
              </p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                {grossSalary.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-white/70 uppercase tracking-wider">
                {t("employees:total_deductions")}
              </p>
              <p className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-1">
                -{totalDeductions.toLocaleString()}
              </p>
            </div>
            <div className="md:col-span-2">
              <p className="text-xs font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">
                {t("employees:net_salary")}
              </p>
              <p className="text-2xl font-bold text-teal-600 dark:text-teal-400 mt-1">
                {netSalary.toLocaleString()}
              </p>
            </div>
          </div>
          <input type="hidden" {...register("net_salary")} />
        </div>

        {/* Bank & Payment Details */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-white/20 bg-slate-50/50 dark:bg-white/5">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            {t("employees:bank_payment_details")}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label={t("employees:bank_name")}
              name="bank_name"
              register={register}
              errors={errors}
              defaultValue="Al Rajhi Bank"
              pattern={/[a-zA-Z\s.'-]/}
              minLength={2}
              maxLength={100}
            />
            <FormInput
              label={t("employees:branch_name")}
              name="branch_name"
              register={register}
              errors={errors}
              defaultValue="Main Branch – Riyadh"
              pattern={/[a-zA-Z0-9\s.'-]/}
              minLength={2}
              maxLength={100}
            />
            <FormInput
              label={t("employees:branch_code")}
              name="branch_code"
              register={register}
              errors={errors}
              defaultValue="4001"
            />
            <FormInput
              label={t("employees:account_no")}
              name="account_no"
              register={register}
              errors={errors}
              defaultValue="****1234"
              pattern={/[0-9]/}
              minLength={8}
              maxLength={34}
            />
            <FormInput
              label={t("employees:ifsc")}
              name="ifsc"
              register={register}
              errors={errors}
            />
            <FormInput
              label={t("employees:pf_number")}
              name="pf_number"
              register={register}
              errors={errors}
            />
            <SelectDropdown
              label={t("employees:payment_status")}
              data={PAYMENT_STATUS_OPTIONS}
              selected={selPaymentStatus}
              setSelected={setSelPaymentStatus}
              name="payment_status"
              valueKey="id"
              register={register}
              setValue={setValue}
              trigger={trigger}
            />
            <div className="relative">
              <Datepicker
                label={t("employees:payment_date")}
                name="payment_date"
                errors={errors}
                position="right"
                Icon={Calender}
                register={register}
                trigger={trigger}
                setValue={setValue}
                selected={selPaymentDate}
                setSelected={setSelPaymentDate}
                isDefaultSelection={false}
              />
            </div>
            <div className="relative">
              <Datepicker
                label={t("employees:salary_effective_from")}
                name="salary_effective_from"
                errors={errors}
                position="right"
                Icon={Calender}
                register={register}
                trigger={trigger}
                setValue={setValue}
                selected={selEffectiveFrom}
                setSelected={setSelEffectiveFrom}
                isDefaultSelection={false}
              />
            </div>
            <div className="relative">
              <Datepicker
                label={t("employees:salary_effective_to")}
                name="salary_effective_to"
                errors={errors}
                position="right"
                Icon={Calender}
                register={register}
                trigger={trigger}
                setValue={setValue}
                selected={selEffectiveTo}
                setSelected={setSelEffectiveTo}
                isDefaultSelection={false}
                min={selEffectiveFrom || undefined}
                minErrorMessage={t("employees:effective_to_after_from", "Effective to must be on or after effective from")}
              />
            </div>
          </div>
          <div className="mt-4">
            <FormInput
              label={t("employees:notes")}
              name="salary_notes"
              register={register}
              errors={errors}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 justify-end mt-7 pt-6 border-t border-slate-200 dark:border-white/20">
        <Button
          type="button"
          title={t("back")}
          className="!rounded-md !border-slate-200"
          onClick={() => setSelectedIndex(3)}
        />
        <Button
          type="submit"
          title={t("employees:save")}
          btn="primary"
          className="!rounded-md !bg-[var(--color-teal-500)] hover:!bg-[var(--color-teal-600)] !border-0"
        />
      </div>
    </form>
  );
};

export default Salary;
