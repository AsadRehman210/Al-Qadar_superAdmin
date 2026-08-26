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
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setCurrentEmployee } from "store/slices/employeeSlice";
import {
  FAKE_EMPLOYEES,
  FAKE_EMPLOYEE_DETAIL,
  getEmployeeDetailById,
} from "../employeesFakeData";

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

  const currentEmployee = useSelector((s) => s.employee.currentEmployee);

  useEffect(() => {
    if (id) {
      const detailRecord = getEmployeeDetailById(id);
      const listRecord = FAKE_EMPLOYEES.find((e) => e._id === id);
      const merged = detailRecord
        ? { ...detailRecord, _id: id }
        : { ...FAKE_EMPLOYEE_DETAIL, ...(listRecord || {}), _id: id };
      dispatch(setCurrentEmployee(merged));
    }
  }, [dispatch, id]);

  const emp = currentEmployee ||
    getEmployeeDetailById(id) || {
      ...FAKE_EMPLOYEE_DETAIL,
      ...FAKE_EMPLOYEES.find((e) => e._id === id),
    };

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
                  <SalaryTab data={emp} />
                </div>
              </TabPanel>
              <TabPanel>
                <div className={panelClass}>
                  <MonthWiseSalaryTab data={emp} />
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
