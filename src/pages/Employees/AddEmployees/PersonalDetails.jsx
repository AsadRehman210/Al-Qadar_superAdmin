import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import moment from "moment";
import FormInput from "components/FormInput";
import PhoneNumberInput from "components/PhoneNumberInput";
import SelectDropdown from "components/SelectDropdown";
import Datepicker from "components/Datepicker";
import UploadSingleFile from "components/UploadSingleFile";
import Button from "components/Button";
import Calender from "images/icons/calender.png";
import { FAKE_EMPLOYEE_DETAIL } from "../employeesFakeData";

const NATIONALITY_TYPES = [
  { title: "Saudi", id: "Saudi" },
  { title: "Expatriate", id: "Expatriate" },
];

const GENDER_OPTIONS = [
  { title: "Male", id: "male" },
  { title: "Female", id: "female" },
];
const BLOOD_GROUPS = [
  { title: "A+", id: "A+" },
  { title: "A−", id: "A-" },
  { title: "B+", id: "B+" },
  { title: "B−", id: "B-" },
  { title: "AB+", id: "AB+" },
  { title: "AB−", id: "AB-" },
  { title: "O+", id: "O+" },
  { title: "O−", id: "O-" },
];
const MARITAL_OPTIONS = [
  { title: "Single", id: "single" },
  { title: "Married", id: "married" },
];

const PersonalDetails = ({ setSelectedIndex, setValidValues }) => {
  const { t } = useTranslation();
  const [selGender, setSelGender] = useState(GENDER_OPTIONS[0]);
  const [selBlood, setSelBlood] = useState(
    () =>
      BLOOD_GROUPS.find((b) => b.id === FAKE_EMPLOYEE_DETAIL.blood_group) ??
      BLOOD_GROUPS[0],
  );
  const [selMarital, setSelMarital] = useState(MARITAL_OPTIONS[1]);
  const [selDob, setSelDob] = useState("");
  const [selNationalityType, setSelNationalityType] = useState(NATIONALITY_TYPES[0]);
  const [selNationalIdExpiry, setSelNationalIdExpiry] = useState("");
  const [selWorkPermitExpiry, setSelWorkPermitExpiry] = useState("");
  const {
    register,
    formState: { errors },
    setValue,
    trigger,
    watch,
    getValues,
  } = useFormContext();
  const workPermitNo = watch("work_permit_no");
  const minExpiry = moment().add(1, "day").format("DD-MM-YYYY");

  const maxDob = moment().subtract(18, "years").format("DD-MM-YYYY");
  const minDob = moment().subtract(70, "years").format("DD-MM-YYYY");

  const STEP_FIELDS = [
    "first_name",
    "last_name",
    "gender",
    "dob",
    "email",
    "phone",
    "address",
    "emergency_contact",
    "nationality",
    "national_id",
  ];

  const onNext = async (e) => {
    e.preventDefault();
    const valid = await trigger(STEP_FIELDS);
    const phoneDigits = String(getValues("phone") || "").replace(/\D/g, "");
    const emergencyDigits = String(getValues("emergency_contact") || "").replace(/\D/g, "");
    if (phoneDigits && emergencyDigits && phoneDigits === emergencyDigits) {
      toast.error(t("employees:emergency_must_differ", "Emergency contact must be different from phone"));
      return;
    }
    if (workPermitNo && !selWorkPermitExpiry) {
      toast.error(t("employees:work_permit_expiry_required", "Work permit expiry is required when work permit no. is filled"));
      return;
    }
    if (valid) {
      setValidValues(1);
      setSelectedIndex(1);
    }
  };

  return (
    <form onSubmit={onNext} className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="col-span-full">
          <UploadSingleFile
            name="image"
            register={register}
            defaultValue={null}
          />
        </div>
        <FormInput
          label={t("employees:first_name")}
          name="first_name"
          register={register}
          errors={errors}
          defaultValue="Ahmed"
          required
        />
        <FormInput
          label={t("employees:last_name")}
          name="last_name"
          register={register}
          errors={errors}
          defaultValue="Hassan"
          required
        />
        <SelectDropdown
          label={t("employees:gender")}
          data={GENDER_OPTIONS}
          selected={selGender}
          setSelected={setSelGender}
          name="gender"
          register={register}
          setValue={setValue}
          trigger={trigger}
          required
        />
        <div className="relative">
          <Datepicker
            label={t("employees:dob")}
            name="dob"
            errors={errors}
            position="right"
            Icon={Calender}
            register={register}
            required
            max={maxDob}
            min={minDob}
            currentDate={maxDob}
            trigger={trigger}
            setValue={setValue}
            selected={selDob}
            setSelected={setSelDob}
            defaultValue={false}
          />
        </div>
        <FormInput
          label={t("email")}
          name="email"
          register={register}
          errors={errors}
          defaultValue="ahmed.hassan@company.com"
        />
        <PhoneNumberInput
          label={t("employees:phone")}
          name="phone"
          register={register}
          setValue={setValue}
          trigger={trigger}
          defPhone="+966501234567"
          required
        />
        <FormInput
          label={t("address")}
          name="address"
          register={register}
          errors={errors}
          defaultValue="123 King Fahd Road, Riyadh"
          className="col-span-full"
          required
          pattern={/[a-zA-Z0-9\s.'-]/}
          minLength={5}
          maxLength={255}
        />
        <FormInput
          label={t("employees:emergency_contact")}
          name="emergency_contact"
          register={register}
          errors={errors}
          defaultValue="+966509876543"
          required
        />
        <SelectDropdown
          label={t("employees:blood_group")}
          data={BLOOD_GROUPS}
          selected={selBlood}
          setSelected={setSelBlood}
          name="blood_group"
          register={register}
          setValue={setValue}
          trigger={trigger}
        />
        <SelectDropdown
          label={t("employees:marital_status")}
          data={MARITAL_OPTIONS}
          selected={selMarital}
          setSelected={setSelMarital}
          name="marital_status"
          register={register}
          setValue={setValue}
          trigger={trigger}
        />
        <FormInput
          label={t("employees:nationality")}
          name="nationality"
          register={register}
          errors={errors}
          defaultValue="Saudi"
          required
        />
        <FormInput
          label={t("employees:national_id")}
          name="national_id"
          register={register}
          errors={errors}
          defaultValue="1234567890"
          required
        />
        {/* ── Identity Expiry & Work Permit section ── */}
        <div className="relative">
          <Datepicker
            label={t("employees:national_id_expiry")}
            name="national_id_expiry"
            errors={errors}
            position="right"
            Icon={Calender}
            register={register}
            trigger={trigger}
            setValue={setValue}
            selected={selNationalIdExpiry}
            setSelected={setSelNationalIdExpiry}
            defaultValue={false}
            min={minExpiry}
            minErrorMessage={t("employees:expiry_after_today", "Expiry date must be after today")}
          />
        </div>
        <SelectDropdown
          label={t("employees:nationality_type")}
          data={NATIONALITY_TYPES}
          selected={selNationalityType}
          setSelected={setSelNationalityType}
          name="nationality_type"
          register={register}
          setValue={setValue}
          trigger={trigger}
        />
        {/* Work permit shown only when Expatriate */}
        {selNationalityType?.id === "Expatriate" && (
          <>
            <FormInput
              label={t("employees:work_permit_no")}
              name="work_permit_no"
              register={register}
              errors={errors}
              defaultValue=""
              placeholder="Iqama / Visa number"
            />
            <div className="relative">
              <Datepicker
                label={t("employees:work_permit_expiry")}
                name="work_permit_expiry"
                errors={errors}
                position="right"
                Icon={Calender}
                register={register}
                trigger={trigger}
                setValue={setValue}
                selected={selWorkPermitExpiry}
                setSelected={setSelWorkPermitExpiry}
                defaultValue={false}
                required={!!workPermitNo}
                min={minExpiry}
                minErrorMessage={t("employees:expiry_after_today", "Expiry date must be after today")}
              />
            </div>
          </>
        )}
      </div>
      <div className="flex flex-wrap gap-3 justify-end mt-7 pt-6 border-t border-slate-200 dark:border-white/20">
        <Button
          type="submit"
          title={t("next")}
          btn="primary"
          // className="!rounded-md !bg-[var(--color-teal-500)] hover:!bg-[var(--color-teal-600)] !border-0"
        />
      </div>
    </form>
  );
};

export default PersonalDetails;
