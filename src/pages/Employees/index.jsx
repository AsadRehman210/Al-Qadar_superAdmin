import { useMemo, useState } from "react";
import Button from "components/Button";
import { IoAdd } from "react-icons/io5";
import EmployeesCard from "./EmployeesCard";
import EmployeesTable from "./EmployeesTable";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import EmployeesFilter from "./EmployeesFilter";
import AdminMerchantFilter from "components/AdminMerchantFilter";
import { matchesScope } from "global/scopeFilter";
import { checkRoleAuth } from "global/helper";
import {
  setCurrentPage,
  showCurrentPage,
  showSearch,
  showFilterStatus,
} from "store/slices/employeeSlice";
import { FAKE_EMPLOYEES } from "./employeesFakeData";


const Employees = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currentPage = useSelector(showCurrentPage);
  const search = useSelector(showSearch);
  const filterStatus = useSelector(showFilterStatus);
  const [scope, setScope] = useState({ adminId: null, merchantId: null });

  const handlePageChange = (newPage) => {
    dispatch(setCurrentPage(newPage));
  };

  const filteredEmployees = useMemo(() => {
    const q = search?.trim().toLowerCase();
    return FAKE_EMPLOYEES.filter((e) => {
      const matchQ =
        !q ||
        e.name?.toLowerCase().includes(q) ||
        e.employee_id?.toLowerCase().includes(q) ||
        e.email?.toLowerCase().includes(q);
      const matchStatus = !filterStatus || e.status === filterStatus;
      return matchQ && matchStatus && matchesScope(e, scope);
    });
  }, [search, filterStatus, scope]);

  const cardData = {
    total: filteredEmployees.length,
    active: filteredEmployees.filter((e) => e.status === "active").length,
    departments: [...new Set(filteredEmployees.map((e) => e.department))].length,
  };

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
          <div className="flex flex-col space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">
              {t("employees")}
            </h1>
            <p className="text-mutedForeground">
              {t("employees:manage_employees_desc")}
            </p>
          </div>
          {checkRoleAuth() && (
            <div className="relative z-10 shrink-0">
              <Button
                className="!w-auto !rounded-lg !h-11 !px-5 flex-row rtl:flex-row-reverse !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600 hover:!from-teal-600 hover:!to-teal-700 hover:-translate-y-0.5 disabled:hover:translate-y-0"
                onClick={() => navigate("/employees/add")}
                type="button"
                title={t("employees:add_employee")}
                src=""
                icon={IoAdd}
                btn="primary"
                disabled={false}
                imgClass=""
                loading={false}
                iconClass="h-4 w-4 text-white"
              />
            </div>
          )}
        </div>
        {checkRoleAuth() && <EmployeesCard data={cardData} />}
        <div className="mt-6 bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-7 animate-[partners-cardIn_0.5s_ease-out_0.1s_both]">
          {checkRoleAuth() && (
            <div className="mb-6 space-y-4">
              <EmployeesFilter setPage={handlePageChange} />
              <AdminMerchantFilter
                onChange={(next) => {
                  setScope(next);
                  handlePageChange(1);
                }}
              />
            </div>
          )}
          {checkRoleAuth() && (
            <EmployeesTable
              data={filteredEmployees}
              page={currentPage}
              setPage={handlePageChange}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Employees;
