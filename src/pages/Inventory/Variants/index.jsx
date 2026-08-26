import { useMemo, useState } from "react";
import Button from "components/Button";
import { IoAdd } from "react-icons/io5";
import VariantsTable from "./VariantsTable";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { checkRoleAuth } from "global/helper";
import { FAKE_VARIANT_RECORDS } from "../variantFakeData";
import { FAKE_PRODUCTS } from "../productFakeData";
import AdminMerchantFilter from "components/AdminMerchantFilter";
import { matchesScope } from "global/scopeFilter";


const Variants = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [scope, setScope] = useState({ adminId: null, merchantId: null });

  // Variants inherit their scope from the parent product (strict 1:1 FK) rather
  // than carrying their own adminId/merchantId, so the two can never drift apart.
  const filteredVariants = useMemo(
    () =>
      FAKE_VARIANT_RECORDS.filter((v) => {
        const product = FAKE_PRODUCTS.find((p) => p.id === v.productId);
        return matchesScope({ adminId: product?.adminId, merchantId: product?.merchantId }, scope);
      }),
    [scope],
  );

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
          <div className="flex flex-col space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">
              {t("product:variants_title")}
            </h1>
            <p className="text-mutedForeground">
              {t("product:variant_module_desc")}
            </p>
          </div>
          {checkRoleAuth() && (
            <div className="relative z-10 shrink-0">
              <Button
                className="!w-auto !rounded-lg !h-11 !px-5 flex-row rtl:flex-row-reverse !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600 hover:!from-teal-600 hover:!to-teal-700 hover:-translate-y-0.5 disabled:hover:translate-y-0"
                onClick={() => navigate("/inventory/variants/add")}
                type="button"
                title={t("product:add_variant")}
                src=""
                icon={IoAdd}
                btn="primary"
                disabled={false}
                imgClass=""
                loading={false}
                iconClass="h-4 w-4 text-white"
              />
            </div>
          )}
        </div>
        <div className="mt-6 bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-7 animate-[partners-cardIn_0.5s_ease-out_0.1s_both]">
          {checkRoleAuth() && (
            <div className="mb-6">
              <AdminMerchantFilter
                onChange={(next) => {
                  setScope(next);
                  setPage(1);
                }}
              />
            </div>
          )}
          {checkRoleAuth() && (
            <VariantsTable
              data={filteredVariants}
              page={page}
              setPage={setPage}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Variants;
