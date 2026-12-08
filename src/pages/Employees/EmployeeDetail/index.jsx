import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaRegEdit } from "react-icons/fa";
import Button from "components/Button";
import { useTranslation } from "react-i18next";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import PersonalDetailsTab from "./PersonalDetailsTab";
import OfficialDetailsTab from "./OfficialDetailsTab";
import QualificationTab from "./QualificationTab";
import DocumentsTab from "./DocumentsTab";
import SalaryTab from "./SalaryTab";
import MonthWiseSalaryTab from "./MonthWiseSalaryTab";
import AssetsTab from "./AssetsTab";
import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import { FaSpinner } from "react-icons/fa";
import {
  fetchEmployeeById,
  fetchEmployees,
  showCurrentEmployee,
  showEmployees,
  clearCurrentEmployee,
} from "store/slices/employeeSlice";
import { fetchDepartments, showDepartments } from "store/slices/departmentSlice";
import { fetchDesignations, showDesignations } from "store/slices/designationSlice";
import {
  fetchCurrentSalary,
  showCurrentSalary,
  clearCurrentSalary,
} from "store/slices/salarySlice";

const TAB_CLASS =
  "min-w-[120px] whitespace-nowrap cursor-pointer py-3 px-5 rounded-lg h-11 flex justify-center items-center font-medium text-[0.9375rem] text-slate-500 dark:text-white/70 transition-all outline-none data-[selected]:bg-[var(--color-btnPrimary)] data-[selected]:from-teal-500 data-[selected]:to-teal-600 data-[selected]:text-white data-[selected]:font-semibold hover:text-teal-700 hover:bg-teal-500/10 dark:hover:text-white dark:hover:bg-teal-500/20";
const panelClass =
  "bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-8 pl-9 border-l-4 !border-l-[var(--color-btnPrimary)] dark:border-l-teal-500/60 dark:[&_label]:!text-white/90 dark:[&_.font-medium]:!text-white/90 dark:[&_input]:!bg-white/10 dark:[&_input]:!border-white/20 dark:[&_input]:!text-white dark:[&_select]:!bg-white/10 dark:[&_select]:!border-white/20 dark:[&_select]:!text-white dark:[&_textarea]:!bg-white/10 dark:[&_textarea]:!border-white/20 dark:[&_textarea]:!text-white";

export default function EmployeeDetail() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const isRTL = i18n.language === "ar";

  const currentEmployee = useSelector(showCurrentEmployee);
  const departments = useSelector(showDepartments);
  const designations = useSelector(showDesignations);
  const employees = useSelector(showEmployees);
  const salary = useSelector(showCurrentSalary);

  useEffect(() => {
    if (id) {
      dispatch(fetchEmployeeById(id));
      dispatch(fetchCurrentSalary(id));
    }
    dispatch(fetchDepartments());
    dispatch(fetchDesignations());
    dispatch(fetchEmployees());
    return () => {
      dispatch(clearCurrentEmployee());
      dispatch(clearCurrentSalary());
    };
  }, [dispatch, id]);

  // `_id`/`employee_id`/`name` aliases keep the legacy (still fake-data
  // driven) Assets tab working against a real id. department/role/manager are
  // resolved to their human-readable names for Official Details.
  const fmtDate = (d) => (d ? moment(d).format("DD-MM-YYYY") : d);

  const emp = useMemo(() => {
    if (!currentEmployee || currentEmployee.id !== id) return null;
    const manager = employees.find((e) => e.id === currentEmployee.managerEmployeeId);
    return {
      ...currentEmployee,
      _id: currentEmployee.id,
      employee_id: currentEmployee.employeeCode,
      name: `${currentEmployee.first_name || ""} ${currentEmployee.last_name || ""}`.trim(),
      department: departments.find((d) => d.id === currentEmployee.departmentId)?.name,
      role: designations.find((d) => d.id === currentEmployee.designationId)?.title,
      manager: manager ? `${manager.first_name || ""} ${manager.last_name || ""}`.trim() : null,
      resume: currentEmployee.documents?.resume,
      id_proof: currentEmployee.documents?.id_proof,
      certificate_documents: currentEmployee.documents?.certificate_documents,
      dob: fmtDate(currentEmployee.dob),
      joining_date: fmtDate(currentEmployee.joining_date),
      national_id_expiry: fmtDate(currentEmployee.national_id_expiry),
      work_permit_expiry: fmtDate(currentEmployee.work_permit_expiry),
      probation_end: fmtDate(currentEmployee.probation_end),
      resignation_date: fmtDate(currentEmployee.resignation_date),
      retirement_date: fmtDate(currentEmployee.retirement_date),
      termination_date: fmtDate(currentEmployee.termination_date),
      last_seen_date: fmtDate(currentEmployee.last_seen_date),
    };
  }, [currentEmployee, id, departments, designations, employees]);

  if (!emp) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <FaSpinner className="animate-spin text-2xl text-slate-400" />
      </div>
    );
  }
  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="flex flex-col gap-6">
          <div className="mb-7 relative flex flex-wrap items-center gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
            <Link
              to="/employees"
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg shrink-0 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:text-teal-700 hover:-translate-x-0.5 rtl:hover:translate-x-0.5 dark:bg-white/10 dark:border-white/20 dark:text-white/90 dark:hover:bg-white/20 dark:hover:text-teal-300 transition-all duration-250"
              aria-label={t("back")}
            >
              {isRTL ? (
                <FiArrowRight className="text-lg" />
              ) : (
                <FiArrowLeft className="text-lg" />
              )}
            </Link>
            <div className="flex flex-col space-y-2 min-w-0 flex-1">
              <h1 className="text-3xl font-bold tracking-tight">
                {(emp.first_name || emp.name || "") +
                  " " +
                  (emp.last_name || "")}
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-mutedForeground text-sm">
                  {t("employees:employee_id")}: {emp.employee_id}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button
                title={t("edit")}
                icon={FaRegEdit}
                className="!w-auto !rounded-lg !h-11 !px-5 !border border-slate-200 dark:!border-white/25 !text-slate-700 dark:!text-white dark:!bg-white/10 hover:!bg-slate-50 dark:hover:!bg-white/20"
                iconClass="!text-lg"
                onClick={() => navigate(`/employees/edit/${id}`)}
              />
            </div>
          </div>

          <TabGroup>
            <div className="overflow-x-auto">
              <TabList className="inline-flex items-center gap-1.5 p-1.5 rounded-lg mb-0 bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/20">
                <Tab className={TAB_CLASS}>
                  {t("employees:personal_details")}
                </Tab>
                <Tab className={TAB_CLASS}>
                  {t("employees:official_details")}
                </Tab>
                <Tab className={TAB_CLASS}>{t("employees:qualification")}</Tab>
                <Tab className={TAB_CLASS}>{t("employees:documents")}</Tab>
                <Tab className={TAB_CLASS}>{t("employees:salary_details")}</Tab>
                <Tab className={TAB_CLASS}>
                  {t("employees:month_wise_salary")}
                </Tab>
                <Tab className={TAB_CLASS}>{t("employees:assets")}</Tab>
              </TabList>
            </div>
            <TabPanels className="mt-6">
              <TabPanel>
                <div className={panelClass}>
                  <PersonalDetailsTab data={emp} />
                </div>
              </TabPanel>
              <TabPanel>
                <div className={panelClass}>
                  <OfficialDetailsTab data={emp} />
                </div>
              </TabPanel>
              <TabPanel>
                <div className={panelClass}>
                  <QualificationTab data={emp} />
                </div>
              </TabPanel>
              <TabPanel>
                <div className={panelClass}>
                  <DocumentsTab data={emp} />
                </div>
              </TabPanel>
              <TabPanel>
                <div className={panelClass}>
                  <SalaryTab salary={salary} />
                </div>
              </TabPanel>
              <TabPanel>
                <div className={panelClass}>
                  <MonthWiseSalaryTab employee={emp} />
                </div>
              </TabPanel>
              <TabPanel>
                <div className={panelClass}>
                  <AssetsTab data={emp} />
                </div>
              </TabPanel>
            </TabPanels>
          </TabGroup>
        </div>
      </div>
    </div>
  );
}
