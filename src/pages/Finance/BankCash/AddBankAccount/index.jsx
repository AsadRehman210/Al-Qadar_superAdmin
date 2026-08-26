import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import { FAKE_BANK_ACCOUNTS } from "../../financeFakeData";

const TYPE_OPTS = [
  { id: "Bank", title: "Bank" },
  { id: "Cash", title: "Cash" },
];

const AddBankAccount = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const existing = useMemo(() => FAKE_BANK_ACCOUNTS.find((b) => b.id === id), [id]);

  const [selType, setSelType] = useState(TYPE_OPTS[0]);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: "",
      bankName: "",
      iban: "",
      balance: "",
      currency: "SAR",
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name,
        bankName: existing.bankName,
        iban: existing.iban,
        balance: existing.balance,
        currency: existing.currency,
      });
      const tp = TYPE_OPTS.find((x) => x.id === existing.type);
      setSelType(tp || TYPE_OPTS[0]);
    }
  }, [existing, reset]);

  const onSubmit = (data) => {
    console.log({ ...data, type: selType?.id });
    toast.success(id ? t("finance:update_success") : t("finance:save_success"));
    navigate("/finance/bank-cash");
  };

  const isRTL = i18n.language === "ar";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 flex flex-wrap items-center gap-4 dark:text-white">
          <Button
            type="button"
            onClick={() => navigate("/finance/bank-cash")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 dark:bg-white/10 dark:border-white/20 dark:text-white/90"
            iconClass="!text-lg"
          />
          <h1 className="text-3xl font-bold tracking-tight">
            {id ? t("finance:edit_bank") : t("finance:add_bank")}
          </h1>
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-white/10 border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)]"
        >
          <div className="grid md:grid-cols-2 gap-6">
            <FormInput label={t("finance:account_name")} name="name" register={register} required />
            <div>
              <label className="text-sm font-medium mb-1 block">{t("finance:acct_type")}</label>
              <SelectDropdown
                data={TYPE_OPTS}
                selected={selType}
                setSelected={setSelType}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>
            <FormInput label={t("finance:bank_name")} name="bankName" register={register} />
            <FormInput label={t("finance:iban")} name="iban" register={register} />
            <FormInput label={t("finance:balance")} name="balance" type="number" register={register} />
            <FormInput label={t("finance:currency")} name="currency" register={register} />
          </div>
          <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-200 dark:border-white/20">
            <Button type="button" title={t("cancel")} onClick={() => navigate("/finance/bank-cash")} />
            <Button type="submit" title={id ? t("update") : t("save")} btn="primary" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBankAccount;
