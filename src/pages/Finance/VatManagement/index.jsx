import { useState } from "react";
import { useTranslation } from "react-i18next";
import { IoAdd } from "react-icons/io5";
import { AiOutlineEdit } from "react-icons/ai";
import Button from "components/Button";
import { FAKE_VAT_RATES, FAKE_VAT_RETURNS, addVatReturn } from "../financeFakeData";
import FinancePage from "../FinancePage";
import { toast } from "react-toastify";

const fmt = (n) => (parseFloat(n) || 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

const EMPTY_FORM = { period: "", startDate: "", endDate: "", totalSales: "", totalPurchases: "", outputVat: "", inputVat: "" };

const VatManagement = () => {
  const { t } = useTranslation();
  const [tab, setTab] = useState("rates");
  const [returns, setReturns] = useState(FAKE_VAT_RETURNS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const netVat = (parseFloat(form.outputVat) || 0) - (parseFloat(form.inputVat) || 0);

  const handleSubmitReturn = () => {
    addVatReturn({ ...form, netVat, status: "Draft",
      totalSales: parseFloat(form.totalSales) || 0, totalPurchases: parseFloat(form.totalPurchases) || 0,
      outputVat: parseFloat(form.outputVat) || 0, inputVat: parseFloat(form.inputVat) || 0 });
    setReturns([...FAKE_VAT_RETURNS]);
    setShowForm(false);
    setForm(EMPTY_FORM);
    toast.success(t("finance:save_success"));
  };

  return (
    <FinancePage
      title={t("finance:vat_title")}
      description={t("finance:vat_desc")}
      action={
        tab === "rates" ? (
          <Button className="!w-auto !rounded-lg !h-11 !px-5 flex-row rtl:flex-row-reverse !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600"
            onClick={() => setTab("rates")} type="button" title={t("finance:add_vat_rate")} icon={IoAdd} iconClass="h-4 w-4 text-white" />
        ) : tab === "returns" ? (
          <Button className="!w-auto !rounded-lg !h-11 !px-5 flex-row rtl:flex-row-reverse !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600"
            onClick={() => setShowForm(true)} type="button" title={t("finance:new_vat_return")} icon={IoAdd} iconClass="h-4 w-4 text-white" />
        ) : null
      }
    >
      <div className="flex gap-2 mb-6">
        {[
          { key: "rates",   label: t("finance:vat_rates") },
          { key: "returns", label: t("finance:vat_returns") },
        ].map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === key ? "bg-teal-600 text-white" : "bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-white/70"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "rates" && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[var(--color-btnPrimary)] text-white">
                <th className="px-4 py-3 text-start rounded-tl-2xl">{t("finance:vat_name")}</th>
                <th className="px-4 py-3 text-start">{t("finance:vat_code")}</th>
                <th className="px-4 py-3 text-end">{t("finance:vat_rate")} %</th>
                <th className="px-4 py-3 text-start">{t("finance:vat_desc")}</th>
                <th className="px-4 py-3 text-start">{t("product:status")}</th>
                <th className="px-4 py-3 rounded-tr-2xl w-16">{t("product:actions")}</th>
              </tr>
            </thead>
            <tbody>
              {FAKE_VAT_RATES.map((r) => (
                <tr key={r.id} className="border-b border-slate-100 dark:border-white/5 hover:bg-teal-50 dark:hover:bg-teal-500/10">
                  <td className="px-4 py-3 font-medium">
                    {r.name}
                    {r.isDefault && <span className="ml-2 px-1.5 py-0.5 text-[10px] rounded-full bg-teal-100 text-teal-700 font-semibold">Default</span>}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{r.code}</td>
                  <td className="px-4 py-3 text-end font-semibold">{r.rate}%</td>
                  <td className="px-4 py-3 text-slate-500 dark:text-white/60 text-xs">{r.description}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${r.status === "Active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{r.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button className="text-slate-400 hover:text-teal-600"><AiOutlineEdit className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "returns" && (
        <>
          {showForm && (
            <div className="mb-6 bg-slate-50 dark:bg-white/5 rounded-2xl p-6 border border-slate-200 dark:border-white/10">
              <h3 className="font-semibold mb-4 text-slate-800 dark:text-white">{t("finance:new_vat_return")}</h3>
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  { label: t("finance:vat_period"),           key: "period",           type: "text",   placeholder: "e.g. Q2 2025" },
                  { label: t("finance:date_from"),             key: "startDate",        type: "date" },
                  { label: t("finance:date_to"),               key: "endDate",          type: "date" },
                  { label: t("finance:vat_total_sales"),       key: "totalSales",       type: "number", placeholder: "0.00" },
                  { label: t("finance:vat_total_purchases"),   key: "totalPurchases",   type: "number", placeholder: "0.00" },
                  { label: t("finance:vat_output"),            key: "outputVat",        type: "number", placeholder: "0.00" },
                  { label: t("finance:vat_input"),             key: "inputVat",         type: "number", placeholder: "0.00" },
                ].map(({ label, key, type, placeholder }) => (
                  <div key={key}>
                    <label className="text-xs font-medium text-slate-500 mb-1 block">{label}</label>
                    <input type={type} value={form[key]} placeholder={placeholder}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                ))}
                <div className="md:col-span-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex items-center justify-between">
                  <span className="text-sm text-slate-600 dark:text-white/70">{t("finance:vat_net")} (Output − Input)</span>
                  <span className={`text-lg font-bold tabular-nums ${netVat >= 0 ? "text-red-600" : "text-emerald-600"}`}>{fmt(netVat)} SAR</span>
                </div>
              </div>
              <div className="flex gap-3 mt-4 justify-end">
                <button onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}
                  className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-white/20 text-sm font-medium">{t("cancel")}</button>
                <button onClick={handleSubmitReturn}
                  className="px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700">{t("save")}</button>
              </div>
            </div>
          )}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[var(--color-btnPrimary)] text-white">
                  <th className="px-4 py-3 text-start rounded-tl-2xl">{t("finance:vat_period")}</th>
                  <th className="px-4 py-3 text-start">{t("finance:date_from")}</th>
                  <th className="px-4 py-3 text-start">{t("finance:date_to")}</th>
                  <th className="px-4 py-3 text-end">{t("finance:vat_total_sales")}</th>
                  <th className="px-4 py-3 text-end">{t("finance:vat_output")}</th>
                  <th className="px-4 py-3 text-end">{t("finance:vat_input")}</th>
                  <th className="px-4 py-3 text-end">{t("finance:vat_net")}</th>
                  <th className="px-4 py-3 text-start rounded-tr-2xl">{t("product:status")}</th>
                </tr>
              </thead>
              <tbody>
                {returns.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 dark:border-white/5 hover:bg-teal-50 dark:hover:bg-teal-500/10">
                    <td className="px-4 py-3 font-semibold">{r.period}</td>
                    <td className="px-4 py-3 text-slate-500">{r.startDate}</td>
                    <td className="px-4 py-3 text-slate-500">{r.endDate}</td>
                    <td className="px-4 py-3 text-end tabular-nums">{fmt(r.totalSales)}</td>
                    <td className="px-4 py-3 text-end tabular-nums text-emerald-600">{fmt(r.outputVat)}</td>
                    <td className="px-4 py-3 text-end tabular-nums text-blue-600">{fmt(r.inputVat)}</td>
                    <td className="px-4 py-3 text-end tabular-nums font-bold">{fmt(r.netVat)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${r.status === "Filed" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{r.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </FinancePage>
  );
};

export default VatManagement;
