import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import {
  FAKE_BANK_ACCOUNTS,
  addBankTransaction,
  findBankTransactionById,
  updateBankTransaction,
} from "../../financeFakeData";

const TX_TYPES = (t) => [
  { id: "deposit", title: t("finance:tx_deposit") },
  { id: "withdrawal", title: t("finance:tx_withdrawal") },
  { id: "bank_charge", title: t("finance:tx_bank_charge") },
];

const PAY_METHODS = (t) => [
  { id: "cash", title: t("finance:pm_cash") },
  { id: "cheque", title: t("finance:pm_cheque") },
  { id: "transfer", title: t("finance:pm_transfer") },
  { id: "card", title: t("finance:pm_card") },
  { id: "", title: t("finance:pm_na") },
];

const AddBankEntry = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { accountId, entryId } = useParams();
  const isEdit = Boolean(entryId);

  const account = useMemo(
    () => FAKE_BANK_ACCOUNTS.find((a) => a.id === accountId),
    [accountId],
  );

  const existing = useMemo(() => {
    if (!entryId) return null;
    const row = findBankTransactionById(entryId);
    if (!row || row.bankAccountId !== accountId) return null;
    return row;
  }, [entryId, accountId]);

  const typeOpts = useMemo(() => TX_TYPES(t), [t]);
  const methodOpts = useMemo(() => PAY_METHODS(t), [t]);

  const [selType, setSelType] = useState(typeOpts[0]);
  const [selMethod, setSelMethod] = useState(methodOpts[0]);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      date: new Date().toISOString().slice(0, 10),
      amount: "",
      description: "",
      chequeNumber: "",
      reference: "",
    },
  });

  useEffect(() => {
    if (existing) {
      reset({
        date: existing.date,
        amount: existing.amount,
        description: existing.description,
        chequeNumber: existing.chequeNumber || "",
        reference: existing.reference || "",
      });
      const tp = typeOpts.find((x) => x.id === existing.type);
      setSelType(tp || typeOpts[0]);
      const pm =
        methodOpts.find((x) => x.id === (existing.paymentMethod || "")) || methodOpts[methodOpts.length - 1];
      setSelMethod(pm);
    }
  }, [existing, reset, typeOpts, methodOpts]);

  useEffect(() => {
    if (isEdit && entryId && !existing) {
      toast.error(t("finance:empty_list"));
      navigate(`/finance/bank-cash/account/${accountId}`);
    }
  }, [isEdit, entryId, existing, navigate, accountId, t]);

  useEffect(() => {
    setSelType((prev) => typeOpts.find((x) => x.id === prev.id) || typeOpts[0]);
  }, [i18n.language, typeOpts]);

  useEffect(() => {
    setSelMethod((prev) => methodOpts.find((x) => x.id === prev.id) || methodOpts[0]);
  }, [i18n.language, methodOpts]);

  useEffect(() => {
    if (selType?.id === "bank_charge") {
      const na = methodOpts.find((x) => x.id === "") || methodOpts[methodOpts.length - 1];
      setSelMethod(na);
    }
  }, [selType?.id, methodOpts]);

  const onSubmit = (data) => {
    if (!account) return;
    const type = selType?.id || "deposit";
    const paymentMethod = type === "bank_charge" ? "" : selMethod?.id ?? "";
    const payload = {
      bankAccountId: accountId,
      date: data.date,
      type,
      amount: Number(data.amount),
      description: data.description,
      paymentMethod,
      chequeNumber: paymentMethod === "cheque" ? data.chequeNumber : "",
      reference: data.reference,
    };

    if (isEdit && entryId) {
      updateBankTransaction(entryId, payload);
      toast.success(t("finance:update_success"));
    } else {
      addBankTransaction(payload);
      toast.success(t("finance:save_success"));
    }
    navigate(`/finance/bank-cash/account/${accountId}`);
  };

  if (!account) {
    return (
      <div className="p-8 dark:text-white">
        <p>{t("finance:empty_list")}</p>
        <Button type="button" title={t("back")} onClick={() => navigate("/finance/bank-cash")} />
      </div>
    );
  }

  if (isEdit && entryId && !existing) return null;

  const isRTL = i18n.language === "ar";
  const showCheque = selType?.id !== "bank_charge" && selMethod?.id === "cheque";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 flex flex-wrap items-center gap-4 dark:text-white">
          <Button
            type="button"
            onClick={() => navigate(`/finance/bank-cash/account/${accountId}`)}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 dark:bg-white/10 dark:border-white/20 dark:text-white/90"
            iconClass="!text-lg"
          />
          <h1 className="text-3xl font-bold tracking-tight">
            {isEdit ? t("finance:edit_bank_entry") : t("finance:add_bank_entry")}
          </h1>
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-white/10 border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)]"
        >
          <p className="text-sm text-mutedForeground mb-6">
            {account.name} · {account.currency}
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium mb-1 block">{t("finance:tx_type")}</label>
              <SelectDropdown
                data={typeOpts}
                selected={selType}
                setSelected={(v) => {
                  setSelType(v);
                }}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>
            <FormInput
              label={t("finance:posted_date")}
              name="date"
              type="date"
              register={register}
              required
            />
            <FormInput
              label={t("finance:amount")}
              name="amount"
              type="number"
              step="any"
              register={register}
              required
            />
            <div className="md:col-span-2">
              <FormInput
                label={t("description")}
                name="description"
                register={register}
                required
              />
            </div>
            {selType?.id !== "bank_charge" && (
              <div>
                <label className="text-sm font-medium mb-1 block">{t("finance:payment_method")}</label>
                <SelectDropdown
                  data={methodOpts.filter((m) => m.id !== "")}
                  selected={selMethod?.id === "" ? methodOpts[0] : selMethod}
                  setSelected={setSelMethod}
                  hideClear
                  classes="!h-[46px] !rounded-lg"
                />
              </div>
            )}
            {showCheque && (
              <FormInput
                label={t("finance:cheque_no")}
                name="chequeNumber"
                register={register}
              />
            )}
            <FormInput label={t("finance:reference")} name="reference" register={register} />
          </div>
          <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-200 dark:border-white/20">
            <Button
              type="button"
              title={t("cancel")}
              onClick={() => navigate(`/finance/bank-cash/account/${accountId}`)}
            />
            <Button type="submit" title={isEdit ? t("update") : t("save")} btn="primary" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBankEntry;
