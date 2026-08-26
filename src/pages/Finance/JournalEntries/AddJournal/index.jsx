import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { toast } from "react-toastify";
import Button from "components/Button";
import FormInput from "components/FormInput";
import SelectDropdown from "components/SelectDropdown";
import { FAKE_COA_ACCOUNTS, FAKE_JOURNALS } from "../../financeFakeData";

const AddJournal = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const existing = useMemo(() => FAKE_JOURNALS.find((j) => j.id === id), [id]);

  const acctOpts = useMemo(
    () =>
      FAKE_COA_ACCOUNTS.map((a) => ({
        id: a.id,
        title: `${a.code} — ${a.name}`,
      })),
    [],
  );

  const [selDebit, setSelDebit] = useState(acctOpts[0]);
  const [selCredit, setSelCredit] = useState(acctOpts[1] || acctOpts[0]);

  const statusOpts = [
    { id: "Draft", title: "finance:draft" },
    { id: "Posted", title: "finance:posted" },
  ];
  const [selStatus, setSelStatus] = useState(statusOpts[0]);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      journalNo: "",
      date: "",
      memo: "",
      debitAmt: "",
      creditAmt: "",
    },
  });

  useEffect(() => {
    if (existing && existing.lines?.length >= 2) {
      const dLine = existing.lines.find((l) => l.debit > 0);
      const cLine = existing.lines.find((l) => l.credit > 0);
      reset({
        journalNo: existing.journalNo,
        date: existing.date,
        memo: existing.memo,
        debitAmt: dLine?.debit ?? "",
        creditAmt: cLine?.credit ?? "",
      });
      const da = acctOpts.find((o) => o.id === dLine?.accountId);
      const ca = acctOpts.find((o) => o.id === cLine?.accountId);
      if (da) setSelDebit(da);
      if (ca) setSelCredit(ca);
      const st = statusOpts.find((s) => s.id === existing.status);
      setSelStatus(st || statusOpts[0]);
    }
  }, [existing, reset, acctOpts]);

  const onSubmit = (data) => {
    console.log("Journal", {
      ...data,
      debitAccountId: selDebit?.id,
      creditAccountId: selCredit?.id,
      status: selStatus?.id,
    });
    toast.success(id ? t("finance:update_success") : t("finance:save_success"));
    navigate("/finance/journal");
  };

  const isRTL = i18n.language === "ar";

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 flex flex-wrap items-center gap-4 dark:text-white">
          <Button
            type="button"
            onClick={() => navigate("/finance/journal")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 dark:bg-white/10 dark:border-white/20 dark:text-white/90"
            iconClass="!text-lg"
          />
          <h1 className="text-3xl font-bold tracking-tight">
            {id ? t("finance:edit_journal") : t("finance:add_journal")}
          </h1>
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white dark:bg-white/10 border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)]"
        >
          <div className="grid md:grid-cols-2 gap-6">
            <FormInput label={t("finance:journal_no")} name="journalNo" register={register} />
            <FormInput label={t("finance:posted_date")} name="date" type="date" register={register} />
            <div className="md:col-span-2">
              <FormInput label={t("finance:memo")} name="memo" register={register} />
            </div>
            <div className="md:col-span-2 text-sm font-medium text-slate-700 dark:text-white/90">
              {t("finance:lines")} (double-entry)
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">{t("finance:debit")}</label>
              <SelectDropdown
                data={acctOpts}
                selected={selDebit}
                setSelected={setSelDebit}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>
            <FormInput
              label={`${t("finance:debit")} (${t("finance:amount")})`}
              name="debitAmt"
              type="number"
              register={register}
            />
            <div>
              <label className="text-sm font-medium mb-1 block">{t("finance:credit")}</label>
              <SelectDropdown
                data={acctOpts}
                selected={selCredit}
                setSelected={setSelCredit}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>
            <FormInput
              label={`${t("finance:credit")} (${t("finance:amount")})`}
              name="creditAmt"
              type="number"
              register={register}
            />
            <div>
              <label className="text-sm font-medium mb-1 block">{t("finance:status")}</label>
              <SelectDropdown
                data={statusOpts}
                selected={selStatus}
                setSelected={setSelStatus}
                hideClear
                classes="!h-[46px] !rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-slate-200 dark:border-white/20">
            <Button type="button" title={t("cancel")} onClick={() => navigate("/finance/journal")} />
            <Button type="submit" title={id ? t("update") : t("save")} btn="primary" />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddJournal;
