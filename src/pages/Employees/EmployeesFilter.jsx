import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import SelectDropdown from "components/SelectDropdown";
import SearchInput from "components/SearchInput";
import { setSearch, showFilterStatus, setFilterStatus, showSearch } from "store/slices/employeeSlice";
import { EMPLOYEE_STATUS_OPTIONS } from "./employeesFakeData";

const EmployeesFilter = ({ setPage }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const filterStatus = useSelector(showFilterStatus);
  const search = useSelector(showSearch);

  const statusTypes = [
    { title: "All Status", id: "all" },
    ...EMPLOYEE_STATUS_OPTIONS,
  ];

  const selectedStatus =
    statusTypes.find((status) => status.id === (filterStatus || "all")) || statusTypes[0];

  const handleStatusChange = (status) => {
    setPage(1);
    dispatch(setFilterStatus(status.id === "all" ? null : status.id));
  };

  const handleSearch = (value) => {
    setPage(1);
    dispatch(setSearch(value));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between flex-wrap">
        <div>
          <h2 className="text-slate-900 dark:text-white font-bold text-xl tracking-tight leading-none">
            {t("employees")}
          </h2>
          <p className="text-slate-500 dark:text-white/70 text-sm mt-1">
            {t("employees:employees_list_desc")}
          </p>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <SelectDropdown data={statusTypes} selected={selectedStatus} setSelected={handleStatusChange} />
          <div className="min-w-[180px] w-full sm:w-auto">
            <SearchInput
              onSearch={handleSearch}
              initialValue={search}
              placeholder={t("employees:search_employees")}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeesFilter;
