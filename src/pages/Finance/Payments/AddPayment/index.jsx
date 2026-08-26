import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import { FAKE_PAYMENTS } from "../../financeFakeData";

const METHOD_OPTS = [
  { id: "Cash", title: "finance:pm_cash" },
  { id: "Bank transfer", title: "finance:pm_transfer" },
  { id: "Card", title: "finance:pm_card" },
];

const AddPayment = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const existing = useMemo(() => FAKE_PAYMENTS.find((p) => p.id === id), [id]);

  const [selMethod, setSelMethod] = useState(METHOD_OPTS[0]);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      date: "",
      party: "",
      amount: "",
      ref: "",
      allocation: "",
      currency: "SAR",
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        date: existing.date,
        party: existing.party,
        amount: existing.amount,
        ref: existing.ref,
        allocation: existing.allocation,
        currency: existing.currency,
      });
      const m = METHOD_OPTS.find((x) => x.id === existing.method);
      if (m) setSelMethod(m);
    }
  }, [existing, reset]);

  const onSubmit = (data) => {
    console.log({ ...data, method: selMethod?.id });
    toast.success(id ? t("finance:update_success") : t("finance:save_success"));
    navigate("/finance/payments");
  };

  const isRTL = i18n.language === "ar";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 flex flex-wrap items-center gap-4 dark:text-white">
          <Button
            type="button"
            onClick={() => navigate("/finance/payments")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 dark:bg-white/10 dark:border-white/20 dark:text-white/90"
            iconClass="!text-lg"
          />
          <h1 className="text-3xl font-bold tracking-tight">
            {id ? t("finance:edit_payment") : t("finance:add_payment")}
          </h1>
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-white/10 border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)]"
        >
          <div className="grid md:grid-cols-2 gap-6">
            <FormInput label={t("finance:posted_date")} name="date" type="date" register={register} />
            <div>
              <label className="text-sm font-medium mb-1 block">{t("finance:method")}</label>
              <SelectDropdown
                data={METHOD_OPTS}
                selected={selMethod}
                setSelected={setSelMethod}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>
            <FormInput label={t("finance:party")} name="party" register={register} />
            <FormInput label={t("finance:amount")} name="amount" type="number" register={register} />
            <FormInput label={t("finance:reference")} name="ref" register={register} />
            <FormInput label={t("finance:allocation")} name="allocation" register={register} />
            <FormInput label={t("finance:currency")} name="currency" register={register} />
          </div>
          <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-200 dark:border-white/20">
            <Button type="button" title={t("cancel")} onClick={() => navigate("/finance/payments")} />
            <Button type="submit" title={id ? t("update") : t("save")} btn="primary" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPayment;
