import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import { FAKE_COA_ACCOUNTS } from "../../financeFakeData";

const TYPE_OPTS = [
  { id: "Asset",     title: "finance:type_asset" },
  { id: "Liability", title: "finance:type_liability" },
  { id: "Equity",    title: "finance:type_equity" },
  { id: "Revenue",   title: "finance:type_revenue" },
  { id: "Expense",   title: "finance:type_expense" },
];

const SUB_TYPE_OPTS = [
  { id: "current_asset",       title: "Current Asset",        forTypes: ["Asset"] },
  { id: "fixed_asset",         title: "Fixed Asset",          forTypes: ["Asset"] },
  { id: "vat_receivable",      title: "VAT Receivable",       forTypes: ["Asset"] },
  { id: "current_liability",   title: "Current Liability",    forTypes: ["Liability"] },
  { id: "long_term_liability", title: "Long-Term Liability",  forTypes: ["Liability"] },
  { id: "vat_payable",         title: "VAT Payable",          forTypes: ["Liability"] },
  { id: "retained_earnings",   title: "Retained Earnings",    forTypes: ["Equity"] },
  { id: "other_equity",        title: "Other Equity",         forTypes: ["Equity"] },
  { id: "operating_revenue",   title: "Operating Revenue",    forTypes: ["Revenue"] },
  { id: "other_revenue",       title: "Other Revenue",        forTypes: ["Revenue"] },
  { id: "cogs",                title: "Cost of Goods Sold",   forTypes: ["Expense"] },
  { id: "operating_expense",   title: "Operating Expense",    forTypes: ["Expense"] },
  { id: "tax_expense",         title: "Tax Expense",          forTypes: ["Expense"] },
];

const STATUS_OPTS = [
  { id: "Active",   title: "product:status_active" },
  { id: "Inactive", title: "product:status_inactive" },
];

const AddAccount = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const existing = useMemo(() => FAKE_COA_ACCOUNTS.find((a) => a.id === id), [id]);

  const [selType, setSelType]     = useState(TYPE_OPTS[0]);
  const [selSubType, setSelSubType] = useState(null);
  const [selParent, setSelParent] = useState(null);
  const [selStatus, setSelStatus] = useState(STATUS_OPTS[0]);

  const filteredSubTypes = useMemo(
    () => SUB_TYPE_OPTS.filter((s) => s.forTypes.includes(selType?.id)),
    [selType],
  );

  const parentOpts = useMemo(
    () => [
      { id: "", title: "— None (root account) —" },
      ...FAKE_COA_ACCOUNTS
        .filter((a) => !a.parentId && a.id !== id)
        .map((a) => ({ id: a.id, title: `${a.code} — ${a.name}` })),
    ],
    [id],
  );

  const { register, handleSubmit, reset } = useForm({ defaultValues: { code: "", name: "" } });

  useEffect(() => {
    if (existing) {
      reset({ code: existing.code, name: existing.name });
      setSelType(TYPE_OPTS.find((x) => x.id === existing.type) || TYPE_OPTS[0]);
      setSelSubType(SUB_TYPE_OPTS.find((x) => x.id === existing.subType) || null);
      setSelParent(parentOpts.find((x) => x.id === existing.parentId) || parentOpts[0]);
      setSelStatus(STATUS_OPTS.find((x) => x.id === existing.status) || STATUS_OPTS[0]);
    }
  }, [existing, reset, parentOpts]);

  const onSubmit = (data) => {
    console.log({ ...data, type: selType?.id, subType: selSubType?.id, parentId: selParent?.id || null, status: selStatus?.id });
    toast.success(id ? t("finance:update_success") : t("finance:save_success"));
    navigate("/finance/coa");
  };

  const isRTL = i18n.language === "ar";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 flex flex-wrap items-center gap-4 dark:text-white">
          <Button
            type="button"
            onClick={() => navigate("/finance/coa")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 text-slate-700 dark:bg-white/10 dark:border-white/20 dark:text-white/90"
            iconClass="!text-lg"
          />
          <h1 className="text-3xl font-bold tracking-tight">
            {id ? t("finance:edit_account") : t("finance:add_account")}
          </h1>
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-white/10 border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)]"
        >
          <div className="grid md:grid-cols-2 gap-6">
            <FormInput label={t("finance:account_code")} name="code" register={register} required />
            <FormInput label={t("finance:account_name")} name="name" register={register} required />

            {/* Account Type */}
            <div>
              <label className="text-sm font-medium text-linkText mb-1 block">{t("finance:account_type")}</label>
              <SelectDropdown
                data={TYPE_OPTS}
                selected={selType}
                setSelected={(opt) => { setSelType(opt); setSelSubType(null); }}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>

            {/* Sub-type */}
            <div>
              <label className="text-sm font-medium text-linkText mb-1 block">{t("finance:coa_sub_type")}</label>
              <SelectDropdown
                data={filteredSubTypes}
                selected={selSubType}
                setSelected={setSelSubType}
                classes="!h-[46px] !rounded-lg"
                placeholder={t("finance:select_sub_type")}
              />
            </div>

            {/* Parent Account */}
            <div>
              <label className="text-sm font-medium text-linkText mb-1 block">{t("finance:coa_parent")}</label>
              <SelectDropdown
                data={parentOpts}
                selected={selParent || parentOpts[0]}
                setSelected={setSelParent}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>

            {/* Status */}
            <div>
              <label className="text-sm font-medium text-linkText mb-1 block">{t("product:status")}</label>
              <SelectDropdown
                data={STATUS_OPTS}
                selected={selStatus}
                setSelected={setSelStatus}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-200 dark:border-white/20">
            <Button type="button" title={t("cancel")} onClick={() => navigate("/finance/coa")} />
            <Button type="submit" title={id ? t("update") : t("save")} btn="primary" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAccount;
