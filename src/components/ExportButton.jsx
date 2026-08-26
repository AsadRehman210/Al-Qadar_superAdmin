import * as XLSX from "xlsx";
import { useTranslation } from "react-i18next";
import { Download } from "lucide-react";
import Button from "./Button";

const ExportButton = ({
  data,
  columns,
  filename = "export.xlsx",
  className = "",
  title,
  fetchData,
  status,
}) => {
  const { t } = useTranslation();
  const handleExport = async () => {
    let exportData = data;
    if (fetchData) {
      exportData = await fetchData();
    }
    const rows =
      exportData && exportData.length
        ? exportData.map((item, idx) => {
            const row = {};
            columns.forEach((col) => {
              row[col.label] =
                typeof col.value === "function"
                  ? col.value(item, idx)
                  : (item[col.key] ?? "-");
            });
            return row;
          })
        : [Object.fromEntries(columns.map((col) => [col.label, ""]))];
    const ws = XLSX.utils.json_to_sheet(rows, { skipHeader: false });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, filename);
  };

  return (
    <Button
      className={`bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition ${className}`}
      onClick={handleExport}
      title={title ?? t("export")}
      btn="primary"
      loading={status}
      disabled={status}
      icon={Download}
      iconClass="w-4 h-4 mr-2"
    />
  );
};

export default ExportButton;
