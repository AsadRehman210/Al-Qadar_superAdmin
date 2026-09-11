import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { HiOutlineDocumentText, HiOutlineArrowDownTray } from "react-icons/hi2";
import { IoClose } from "react-icons/io5";
import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";
import Pagination from "components/Pagination";
import SelectDropdown from "components/SelectDropdown";
import { rows } from "global/constant";
import dayjs from "dayjs";

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const TEENS = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];

const numberToWords = (n) => {
  if (n === 0) return "Zero";
  const num = Math.floor(Math.abs(n));
  if (num >= 1000000) return `${numberToWords(Math.floor(num / 1000000))} Million ${numberToWords(num % 1000000)}`.trim();
  if (num >= 1000) return `${numberToWords(Math.floor(num / 1000))} Thousand ${numberToWords(num % 1000)}`.trim();
  if (num >= 100) return `${ONES[Math.floor(num / 100)]} Hundred ${numberToWords(num % 100)}`.trim();
  if (num >= 20) return `${TENS[Math.floor(num / 10)]} ${ONES[num % 10]}`.trim();
  if (num >= 10) return TEENS[num - 10];
  return ONES[num] || "";
};

import { salaryAllowanceKeys as ALLOWANCE_KEYS, salaryDeductionKeys as DEDUCTION_KEYS } from "global/constant";

const getFakeMonthlySalary = (emp) => {
  const basic = parseFloat(emp?.basic_salary) || 15000;
  const allowances = parseFloat(emp?.allowances) || 3000;
  const deductions = parseFloat(emp?.deductions) || 500;
  const months = [];
  for (let i = 0; i < 24; i++) {
    const d = dayjs().subtract(i, "month");
    months.push({
      month: d.format("YYYY-MM"),
      monthLabel: d.format("MMMM YYYY"),
      basic_salary: basic,
      allowances,
      deductions,
      net_salary: basic + allowances - deductions,
      payment_date: d.endOf("month").format("YYYY-MM-DD"),
      payment_status: i < 2 ? "Paid" : "Pending",
    });
  }
  return months.reverse();
};

const MonthWiseSalaryTab = ({ data }) => {
  const { t } = useTranslation();
  const [selectedSlip, setSelectedSlip] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [page, setPage] = useState(1);
  const [selRows, setSelRows] = useState(rows[0]);
  const slipRef = useRef(null);

  const fullList = getFakeMonthlySalary(data);
  const totalPages = Math.ceil(fullList.length / selRows?.id) || 1;
  const startIndex = (page - 1) * selRows?.id;
  const monthlyData = fullList.slice(startIndex, startIndex + selRows?.id);

  const handlePageClick = (event) => {
    setPage(event.selected + 1);
  };
  const formatAmount = (val) =>
    (parseFloat(val) || 0).toLocaleString();

  const getEarningsBreakdown = (row) => {
    const basic = row.basic_salary;
    const transport = parseFloat(data?.transport_allowance) || 0;
    const otherKeys = ALLOWANCE_KEYS.filter((k) => k !== "transport_allowance");
    const otherAll = data?.hra != null ? otherKeys.reduce((s, k) => s + (parseFloat(data?.[k]) || 0), 0) : 0;
    const transportVal = data?.transport_allowance != null ? transport : Math.round(row.allowances * 0.35);
    const otherVal = data?.hra != null ? otherAll : Math.max(0, row.allowances - transportVal);
    return [
      { label: "basic_pay", val: basic },
      { label: "transport_allowance", val: transportVal },
      { label: "other_allowances", val: otherVal },
    ];
  };

  const getDeductionsBreakdown = (row) => {
    const tax = parseFloat(data?.tax) || 0;
    const loanAdv = (parseFloat(data?.loan_deduction) || 0) + (parseFloat(data?.advance_salary) || 0);
    const otherKeys = DEDUCTION_KEYS.filter((k) => !["tax", "loan_deduction", "advance_salary"].includes(k));
    const otherFromData = otherKeys.reduce((s, k) => s + (parseFloat(data?.[k]) || 0), 0);
    const taxVal = data?.tax != null ? tax : Math.round(row.deductions * 0.4);
    const loanVal = data?.loan_deduction != null ? loanAdv : Math.round(row.deductions * 0.35);
    const otherVal = data?.tax != null ? otherFromData : Math.max(0, row.deductions - taxVal - loanVal);
    return [
      { label: "tax", val: taxVal },
      { label: "loan_advances", val: loanVal },
      { label: "other_deductions", val: otherVal },
    ];
  };

  const openSlip = (row) => {
    const totalAllowances = data?.hra != null
      ? ALLOWANCE_KEYS.reduce((s, k) => s + (parseFloat(data?.[k]) || 0), 0)
      : row.allowances;
    const totalDeductions = data?.tax != null
      ? DEDUCTION_KEYS.reduce((s, k) => s + (parseFloat(data?.[k]) || 0), 0)
      : row.deductions;
    const earnings = getEarningsBreakdown(row);
    const deductions = getDeductionsBreakdown(row);
    setSelectedSlip({
      ...row,
      totalAllowances: data?.hra != null ? totalAllowances : row.allowances,
      totalDeductions: data?.tax != null ? totalDeductions : row.deductions,
      earnings,
      deductions,
    });
  };

  const closeSlip = () => setSelectedSlip(null);

  const handleDownload = async () => {
    if (!slipRef.current || !selectedSlip) return;
    setIsDownloading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const html2canvas = (await import("html2canvas-pro")).default;
      const canvas = await html2canvas(slipRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfW = 210;
      const pdfH = 297;
      const imgW = canvas.width;
      const imgH = canvas.height;
      const ratio = Math.min((pdfW - 20) / imgW, (pdfH - 30) / imgH);
      const w = imgW * ratio;
      const h = imgH * ratio;
      pdf.addImage(imgData, "PNG", 10, 10, w, h);
      pdf.save(`Salary_Slip_${selectedSlip.monthLabel.replace(/\s/g, "_")}.pdf`);
    } catch (err) {
      console.error("Download error:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  const fullName =
    [data?.first_name || data?.name?.split?.(" ")[0], data?.last_name || data?.name?.split?.(" ")[1]]
      .filter(Boolean)
      .join(" ") || "-";

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10">
        <div className="min-w-[900px]">
          <table className="w-full border-collapse text-sm mb-0">
            <thead>
              <tr className="bg-[var(--color-btnPrimary)] border-none">
                <th className="px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap pl-6 rounded-tl-2xl">
                  {t("employees:date")}
                </th>
                <th className="px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap">
                  {t("employees:basic_salary")}
                </th>
                <th className="px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap">
                  {t("employees:allowances")}
                </th>
                <th className="px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap">
                  {t("employees:deductions")}
                </th>
                <th className="px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap">
                  {t("employees:net_salary")}
                </th>
                <th className="px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap">
                  {t("employees:payment_status")}
                </th>
                <th className="w-[100px] px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap pr-6 rounded-tr-2xl">
                  {t("employees:salary_slip")}
                </th>
              </tr>
            </thead>
            <tbody>
              {monthlyData.map((row) => (
                <tr
                  key={row.month}
                  className="transition-colors border-b border-slate-100 dark:border-white/5 hover:bg-teal-50 dark:hover:bg-teal-500/10 last:[&_td]:border-b-0"
                >
                  <td className="px-4 py-4 align-middle text-slate-700 dark:text-white/90 pl-6 font-medium">
                    {row.monthLabel}
                  </td>
                  <td className="px-4 py-4 align-middle text-slate-600 dark:text-white/90">
                    {formatAmount(row.basic_salary)}
                  </td>
                  <td className="px-4 py-4 align-middle text-emerald-600 dark:text-emerald-400">
                    +{formatAmount(row.allowances)}
                  </td>
                  <td className="px-4 py-4 align-middle text-rose-600 dark:text-rose-400">
                    -{formatAmount(row.deductions)}
                  </td>
                  <td className="px-4 py-4 align-middle font-semibold text-teal-600 dark:text-teal-400">
                    {formatAmount(row.net_salary)}
                  </td>
                  <td className="px-4 py-4 align-middle">
                    <span
                      className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                        row.payment_status === "Paid"
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                      }`}
                    >
                      {row.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-4 align-middle pr-6">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => openSlip(row)}
                        className="text-slate-500 dark:text-white/80 transition-all hover:text-teal-600 dark:hover:text-teal-300"
                        title={t("employees:view_salary_slip")}
                      >
                        <HiOutlineDocumentText className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center flex-wrap gap-4 pt-5 border-t border-slate-200 dark:border-white/20 [&_.pagination_li.selected_a]:!bg-gradient-to-br [&_.pagination_li.selected_a]:!from-teal-500 [&_.pagination_li.selected_a]:!to-teal-600 [&_.pagination_li.selected_a]:!border-transparent [&_.pagination_li.selected_a]:!text-white [&_.pagination_li_a:hover]:!text-teal-600 [&_.pagination_li_a:hover]:!bg-teal-50 dark:[&_.pagination_li_a:hover]:!border-teal-500 dark:[&_.pagination_li_a:hover]:!text-teal-300 dark:[&_.pagination_li_a:hover]:!bg-teal-500/20">
        <div className="flex items-center gap-4">
          <SelectDropdown
            data={rows}
            selected={selRows}
            setSelected={(newVal) => {
              setSelRows(newVal);
              setPage(1);
            }}
            hideClear
            classes="!h-10 !rounded-lg"
          />
          <span className="whitespace-nowrap">{t("per_page")}</span>
        </div>

        <div className="pagination ltr:ml-auto rtl:mr-auto">
          <Pagination
            breakLabel="..."
            nextLabel={<FaAngleRight />}
            previousLabel={<FaAngleLeft />}
            onPageChange={handlePageClick}
            pageRangeDisplayed={3}
            marginPagesDisplayed={1}
            pageCount={totalPages}
            forcePage={page - 1}
            renderOnZeroPageCount={null}
            containerClassName="custom-pagination flex flex-row rtl:flex-row-reverse flex-wrap items-center gap-1 text-sm"
          />
        </div>
      </div>

      {/* Salary Slip Popup */}
      <Transition show={!!selectedSlip}>
        <Dialog
          as="div"
          className="relative z-[9999]"
          onClose={closeSlip}
        >
          <div className="fixed inset-0 bg-black/40" />
          <div className="fixed inset-0 flex items-center justify-center p-4 overflow-y-auto">
            <TransitionChild
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <DialogPanel className="relative w-full max-w-[210mm] rounded-2xl bg-white shadow-xl overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {t("employees:salary_slip")} - {selectedSlip?.monthLabel}
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownload}
                      disabled={isDownloading}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600 disabled:opacity-60 transition-colors"
                    >
                      <HiOutlineArrowDownTray className="h-5 w-5" />
                      {isDownloading ? t("employees:downloading") : t("employees:download")}
                    </button>
                    <button
                      type="button"
                      onClick={closeSlip}
                      className="p-2 rounded-lg hover:bg-slate-200 text-slate-600 transition-colors"
                    >
                      <IoClose className="h-6 w-6" />
                    </button>
                  </div>
                </div>
                <div className="p-6 overflow-x-auto">
                  <div
                    ref={slipRef}
                    className="salary-slip-content w-[210mm] max-w-full mx-auto bg-white text-slate-800 font-sans text-[11px]"
                  >
                    {/* Professional Salary Slip - Reference Design */}
                    <div className="border border-slate-300 rounded-lg overflow-hidden">
                      {/* Header */}
                      <div className="flex justify-between items-start p-4 pb-3 border-b border-slate-200">
                        <div>
                          <div className="flex items-center gap-1.5 mb-1">
                            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center text-white font-bold text-[10px]">
                              R
                            </div>
                            <span className="text-sm font-semibold text-slate-900 lowercase tracking-tight">
                              rafeeqi
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 leading-relaxed">
                            {t("employees:company_address")}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {t("employees:company_phone")} • {t("employees:company_email")}
                          </p>
                        </div>
                        <div className="text-right">
                          <h1 className="text-base font-bold text-slate-900 uppercase tracking-wide">
                            {t("employees:salary_slip")}
                          </h1>
                          <p className="text-[10px] text-slate-600 mt-0.5">
                            {t("employees:pay_period")}: {selectedSlip?.monthLabel}
                          </p>
                        </div>
                      </div>

                      {/* Employee Info - Two columns */}
                      <div className="grid grid-cols-2 gap-4 p-4 pb-3">
                        <div className="space-y-1">
                          <p className="text-[10px]"><span className="font-semibold text-slate-900">{t("employees:employee_name")}:</span> <span className="text-slate-700">{fullName}</span></p>
                          <p className="text-[10px]"><span className="font-semibold text-slate-900">{t("employees:employee_id")}:</span> <span className="text-slate-700">{data?.employee_id || "-"}</span></p>
                          <p className="text-[10px]"><span className="font-semibold text-slate-900">{t("employees:designation")}:</span> <span className="text-slate-700">{data?.role || "-"}</span></p>
                          <p className="text-[10px]"><span className="font-semibold text-slate-900">{t("employees:date")}:</span> <span className="text-slate-700">{selectedSlip?.monthLabel}</span></p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px]"><span className="font-semibold text-slate-900">{t("employees:department")}:</span> <span className="text-slate-700">{data?.department || "-"}</span></p>
                          <p className="text-[10px]"><span className="font-semibold text-slate-900">{t("employees:bank_ac_no")}:</span> <span className="text-slate-700">{data?.account_no || "-"}</span></p>
                          <p className="text-[10px]"><span className="font-semibold text-slate-900">{t("employees:join_date")}:</span> <span className="text-slate-700">{data?.joining_date || "-"}</span></p>
                        </div>
                      </div>

                      {/* Earnings & Deductions Table */}
                      <div className="px-4 pb-3">
                        <div className="grid grid-cols-4 border-b border-slate-300">
                          <div className="py-2 px-2 font-semibold text-slate-900 text-[10px]">{t("employees:earnings")}</div>
                          <div className="py-2 px-2 font-semibold text-slate-900 text-[10px] text-right">{t("employees:amount_pkr")}</div>
                          <div className="py-2 px-2 font-semibold text-slate-900 text-[10px]">{t("employees:deductions")}</div>
                          <div className="py-2 px-2 font-semibold text-slate-900 text-[10px] text-right">{t("employees:amount_pkr")}</div>
                        </div>
                        {[0, 1, 2].map((i) => (
                          <div key={i} className="grid grid-cols-4 border-b border-slate-100">
                            <div className="py-1.5 px-2 text-slate-700 text-[10px]">{selectedSlip?.earnings?.[i] ? t(`employees:${selectedSlip.earnings[i].label}`) : ""}</div>
                            <div className="py-1.5 px-2 text-slate-900 text-[10px] text-right font-medium">{selectedSlip?.earnings?.[i] ? formatAmount(selectedSlip.earnings[i].val) : ""}</div>
                            <div className="py-1.5 px-2 text-slate-700 text-[10px]">{selectedSlip?.deductions?.[i] ? t(`employees:${selectedSlip.deductions[i].label}`) : ""}</div>
                            <div className="py-1.5 px-2 text-slate-900 text-[10px] text-right font-medium">{selectedSlip?.deductions?.[i] ? formatAmount(selectedSlip.deductions[i].val) : ""}</div>
                          </div>
                        ))}
                        <div className="grid grid-cols-4 border-t border-slate-300 bg-slate-50/50">
                          <div className="py-2 px-2 font-semibold text-slate-900 text-[10px]">{t("employees:gross_pay")}</div>
                          <div className="py-2 px-2 font-semibold text-slate-900 text-[10px] text-right">{formatAmount(selectedSlip?.basic_salary + (selectedSlip?.totalAllowances || 0))}</div>
                          <div className="py-2 px-2 font-semibold text-slate-900 text-[10px]">{t("employees:total_deductions")}</div>
                          <div className="py-2 px-2 font-semibold text-slate-900 text-[10px] text-right">{formatAmount(selectedSlip?.totalDeductions || 0)}</div>
                        </div>
                      </div>

                      {/* Net Pay */}
                      <div className="mx-4 mb-3 p-3 bg-slate-100 rounded border border-slate-200">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900 text-[10px]">{t("employees:net_pay_transfer")}</span>
                          <span className="font-bold text-sm text-slate-900">{formatAmount(selectedSlip?.net_salary)}</span>
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="px-4 py-3 border-t border-slate-200 space-y-1">
                        <p className="text-[10px] font-semibold text-slate-900">
                          {t("employees:in_words")}: {numberToWords(Math.floor(selectedSlip?.net_salary || 0))} {t("employees:rupees_only")}.
                        </p>
                        <p className="text-[9px] text-slate-500 italic text-center pt-1">
                          *{t("employees:salary_slip_footer")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default MonthWiseSalaryTab;
