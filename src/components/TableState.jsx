import { FaSpinner } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import NoData from "assets/svgs/no_data.svg"; // Update with your actual path
import NoDataAR from "assets/svgs/no_data_ar.svg";
import { t as i18nT } from "i18next";

const TableState = ({ loading, data, colSpan, children }) => {
  const { i18n } = useTranslation();
  const isArabic = i18n.dir() === "rtl";
  if (loading) {
    return (
      <tr>
        <td colSpan={colSpan} className="pt-4">
          <div className="flex justify-center items-center">
            <FaSpinner className="text-3xl m-auto animate-spin" />
          </div>
        </td>
      </tr>
    );
  }

  if (!data || data.length === 0) {
    return (
      <tr>
        <td
          colSpan={colSpan}
          className="pt-4 text-center text-black text-sm font-semibold whitespace-nowrap"
        >
          <div className="flex justify-center mt-6">
            <img src={isArabic ? NoDataAR : NoData} alt={i18nT("ui_no_data")} />
          </div>
        </td>
      </tr>
    );
  }

  return <>{children}</>;
};

export default TableState;
