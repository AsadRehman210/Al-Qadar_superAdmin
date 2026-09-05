import { useEffect, useMemo, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import moment from "moment";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import Datepicker from "components/Datepicker";
import Button from "components/Button";
import Calender from "images/icons/calender.png";
import { FAKE_DEPARTMENTS } from "../../Departments/departmentFakeData";
import { FAKE_DESIGNATIONS } from "../../Designations/designationFakeData";
import { EMPLOYEE_STATUS_OPTIONS } from "../employeesFakeData";
import { getShifts } from "../../Shifts/shiftsFakeData";

const EMPLOYMENT_TYPES = [
  { title: "Permanent", id: "permanent" },
  { title: "Contract", id: "contract" },
  { title: "Trainee", id: "trainee" },
];

const OfficialDetails = ({ setSelectedIndex, setValidValues }) => {
  const { t } = useTranslation();

  const deptOptions = useMemo(
    () => FAKE_DEPARTMENTS.map((d) => ({ id: d.name, title: d.name })),
    [],
  );

  // Shifts are managed in their own module (Time & Attendance → Shifts).
  const shiftOptions = useMemo(() => {
    const shifts = getShifts();
    return shifts.length
      ? shifts.map((s) => ({
          id: s.name,
          title: `${s.name} (${s.start}–${s.end})`,
        }))
      : [{ id: "Day", title: "Day" }];
  }, []);

  const [selDept, setSelDept] = useState(deptOptions[0]);
  const [selStatus, setSelStatus] = useState(EMPLOYEE_STATUS_OPTIONS[0]);
  const [selEmpType, setSelEmpType] = useState(EMPLOYMENT_TYPES[0]);
  const [selShift, setSelShift] = useState(shiftOptions[0]);
  const [selJoin, setSelJoin] = useState("");
  const [selProbation, setSelProbation] = useState("");
  const [selResignation, setSelResignation] = useState("");
  const [selRetirement, setSelRetirement] = useState("");
  const [selTermination, setSelTermination] = useState("");
  const [selLastSeen, setSelLastSeen] = useState("");

  const {
    register,
    formState: { errors },
    setValue,
    trigger,
    watch,
  } = useFormContext();

  // Exactly one lifecycle date makes sense per status — show only that one.
  const LIFECYCLE_DATE_FIELD = {
    probation: "probation_end",
    resigned: "resignation_date",
    retired: "retirement_date",
    terminated: "termination_date",
    absconding: "last_seen_date",
  };
  const currentStatus = watch("status") || selStatus?.id;
  const lifecycleField = LIFECYCLE_DATE_FIELD[currentStatus];
  const LIFECYCLE_DATE_LABEL = {
    probation_end: t("employees:probation_end"),
    resignation_date: t("employees:resignation_date"),
    retirement_date: t("employees:retirement_date"),
    termination_date: t("employees:termination_date"),
    last_seen_date: t("employees:last_seen_date"),
  };
  const LIFECYCLE_DATE_STATE = {
    probation_end: [selProbation, setSelProbation],
    resignation_date: [selResignation, setSelResignation],
    retirement_date: [selRetirement, setSelRetirement],
    termination_date: [selTermination, setSelTermination],
    last_seen_date: [selLastSeen, setSelLastSeen],
  };

  // Designation list cascades off the selected department.
  const designationOptions = useMemo(() => {
    const activeDesignations = FAKE_DESIGNATIONS.filter(
      (d) => d.status === "Active",
    );
    const filtered = activeDesignations.filter(
      (d) => d.department === selDept?.id,
    );
    const list = filtered.length ? filtered : activeDesignations;
    return list.map((d) => ({
      id: d.title,
      title: d.title,
      overtimeRate: d.overtimeRate,
    }));
  }, [selDept]);

  const [selRole, setSelRole] = useState(designationOptions[0]);

  // Keep the chosen designation valid for the current department, and carry
  // its overtime rate into the shared form so the Salary step can show it
  // read-only (overtime rate now lives on Designation, not Salary).
  useEffect(() => {
    const stillValid = designationOptions.some((d) => d.id === selRole?.id);
    const next = stillValid ? selRole : designationOptions[0];
    if (next?.id !== selRole?.id) setSelRole(next);
    setValue("role", next?.id || "");
    setValue("designation_overtime_rate", next?.overtimeRate ?? 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [designationOptions]);

  const onSelectRole = (opt) => {
    setSelRole(opt);
    setValue("designation_overtime_rate", opt?.overtimeRate ?? 0);
  };

  const STEP_FIELDS = [
    "employee_id",
    "department",
    "role",
    "joining_date",
    "status",
    "employment_type",
    "shift_type",
  ];

  const onNext = async (e) => {
    e.preventDefault();
    const fieldsToValidate = lifecycleField
      ? [...STEP_FIELDS, lifecycleField]
      : STEP_FIELDS;
    const valid = await trigger(fieldsToValidate);
    if (lifecycleField && selJoin) {
      const lifeVal = LIFECYCLE_DATE_STATE[lifecycleField][0];
      if (lifeVal && !moment(lifeVal, "DD-MM-YYYY").isAfter(moment(selJoin, "DD-MM-YYYY"), "day")) {
        toast.error(t("employees:lifecycle_after_joining", "This date must be after the joining date"));
        return;
      }
    }
    if (valid) {
      setValidValues(2);
      setSelectedIndex(2);
    }
  };

  return (
    <form onSubmit={onNext} className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormInput
          label={t("employees:employee_id")}
          name="employee_id"
          register={register}
          errors={errors}
          placeholder={t("employees:employee_id_auto_hint")}
        />
        <SelectDropdown
          label={t("employees:department")}
          data={deptOptions}
          selected={selDept}
          setSelected={setSelDept}
          name="department"
          valueKey="id"
          register={register}
          setValue={setValue}
          trigger={trigger}
          required
        />
        <SelectDropdown
          label={t("employees:designation")}
          data={designationOptions}
          selected={selRole}
          setSelected={onSelectRole}
          name="role"
          valueKey="id"
          register={register}
          setValue={setValue}
          trigger={trigger}
          required
        />
        <div className="relative">
          <Datepicker
            label={t("employees:joining_date")}
            name="joining_date"
            errors={errors}
            position="right"
            Icon={Calender}
            register={register}
            trigger={trigger}
            setValue={setValue}
            selected={selJoin}
            setSelected={setSelJoin}
            defaultValue={false}
            required
          />
        </div>
        <FormInput
          label={t("employees:manager")}
          name="manager"
          register={register}
          errors={errors}
          defaultValue="Tech Lead"
        />
        <SelectDropdown
          label={t("status")}
          data={EMPLOYEE_STATUS_OPTIONS}
          selected={selStatus}
          setSelected={setSelStatus}
          name="status"
          valueKey="id"
          register={register}
          setValue={setValue}
          trigger={trigger}
          required
        />
        <FormInput
          label={t("employees:work_location")}
          name="work_location"
          register={register}
          errors={errors}
          defaultValue="Riyadh HQ"
          pattern={/[a-zA-Z0-9\s.'-]/}
          minLength={2}
          maxLength={100}
        />
        <SelectDropdown
          label={t("employees:employment_type")}
          data={EMPLOYMENT_TYPES}
          selected={selEmpType}
          setSelected={setSelEmpType}
          name="employment_type"
          register={register}
          setValue={setValue}
          trigger={trigger}
          required
        />
        {lifecycleField && (
          <div className="relative">
            <Datepicker
              key={lifecycleField}
              label={LIFECYCLE_DATE_LABEL[lifecycleField]}
              name={lifecycleField}
              errors={errors}
              position="right"
              Icon={Calender}
              register={register}
              trigger={trigger}
              setValue={setValue}
              selected={LIFECYCLE_DATE_STATE[lifecycleField][0]}
              setSelected={LIFECYCLE_DATE_STATE[lifecycleField][1]}
              isDefaultSelection={false}
              required
              min={selJoin ? moment(selJoin, "DD-MM-YYYY").add(1, "day").format("DD-MM-YYYY") : undefined}
              minErrorMessage={t("employees:lifecycle_after_joining", "This date must be after the joining date")}
            />
          </div>
        )}
        <SelectDropdown
          label={t("employees:shift_type")}
          data={shiftOptions}
          selected={selShift}
          setSelected={setSelShift}
          name="shift_type"
          valueKey="id"
          register={register}
          setValue={setValue}
          trigger={trigger}
          required
        />
      </div>
      <div className="flex flex-wrap gap-3 justify-end mt-7 pt-6 border-t border-slate-200 dark:border-white/20">
        <Button
          type="button"
          title={t("back")}
          btn="outline"
          onClick={() => setSelectedIndex(0)}
        />
        <Button type="submit" title={t("next")} btn="primary" />
      </div>
    </form>
  );
};

export default OfficialDetails;
