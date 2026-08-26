import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import { FAKE_COA_ACCOUNTS, FAKE_FINANCE_EXPENSES } from "../../financeFakeData";

const AddExpense = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const existing = useMemo(() => FAKE_FINANCE_EXPENSES.find((e) => e.id === id), [id]);

  const acctOpts = useMemo(
    () =>
      FAKE_COA_ACCOUNTS.map((a) => ({
        id: a.id,
        title: `${a.code} — ${a.name}`,
      })),
    [],
  );

  const [selAcct, setSelAcct] = useState(acctOpts[0] || {});

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      date: "",
      category: "",
      description: "",
      amount: "",
      currency: "SAR",
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        date: existing.date,
        category: existing.category,
        description: existing.description,
        amount: existing.amount,
        currency: existing.currency,
      });
      const a = acctOpts.find((o) => o.id === existing.accountId);
      if (a) setSelAcct(a);
    }
  }, [existing, reset, acctOpts]);

  const onSubmit = (data) => {
    console.log({ ...data, accountId: selAcct?.id });
    toast.success(id ? t("finance:update_success") : t("finance:save_success"));
    navigate("/finance/expenses");
  };

  const isRTL = i18n.language === "ar";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 flex flex-wrap items-center gap-4 dark:text-white">
          <Button
            type="button"
            onClick={() => navigate("/finance/expenses")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 dark:bg-white/10 dark:border-white/20 dark:text-white/90"
            iconClass="!text-lg"
          />
          <h1 className="text-3xl font-bold tracking-tight">
            {id ? t("finance:edit_expense") : t("finance:add_expense")}
          </h1>
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-white/10 border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)]"
        >
          <div className="grid md:grid-cols-2 gap-6">
            <FormInput label={t("finance:posted_date")} name="date" type="date" register={register} />
            <FormInput label={t("finance:category")} name="category" register={register} />
            <div className="md:col-span-2">
              <FormInput label={t("product:description")} name="description" register={register} />
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-1 block">{t("finance:account_name")}</label>
              <SelectDropdown
                data={acctOpts}
                selected={selAcct}
                setSelected={setSelAcct}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>
            <FormInput label={t("finance:amount")} name="amount" type="number" register={register} />
            <FormInput label={t("finance:currency")} name="currency" register={register} />
          </div>
          <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-200 dark:border-white/20">
            <Button type="button" title={t("cancel")} onClick={() => navigate("/finance/expenses")} />
            <Button type="submit" title={id ? t("update") : t("save")} btn="primary" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddExpense;
