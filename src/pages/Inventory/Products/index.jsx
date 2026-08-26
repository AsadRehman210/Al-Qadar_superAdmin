import { useMemo, useState } from "react";
import Button from "components/Button";
import { IoAdd } from "react-icons/io5";
import ProductsTable from "./ProductsTable";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { checkRoleAuth } from "global/helper";
import { FAKE_PRODUCTS, categoryLabel, brandLabel } from "../productFakeData";
import AdminMerchantFilter from "components/AdminMerchantFilter";
import { matchesScope } from "global/scopeFilter";
import ExportButton from "components/ExportButton";


const Products = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [scope, setScope] = useState({ adminId: null, merchantId: null });

  const filteredProducts = useMemo(
    () => FAKE_PRODUCTS.filter((p) => matchesScope(p, scope)),
    [scope],
  );

  const exportColumns = [
    { label: t("product:sku"), key: "sku" },
    { label: t("product:product_name"), key: "productName" },
    { label: t("product:product_type"), key: "productType" },
    { label: t("product:category"), value: (r) => categoryLabel(r.categoryId) },
    { label: t("product:brand"), value: (r) => brandLabel(r) },
    { label: t("product:base_sale_price"), key: "baseSalePrice" },
    { label: t("product:status"), key: "status" },
  ];

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
          <div className="flex flex-col space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">
              {t("product:products")}
            </h1>
            <p className="text-mutedForeground">{t("product:module_desc")}</p>
          </div>
          <div className="relative z-10 shrink-0 flex flex-wrap gap-2.5">
            <ExportButton data={filteredProducts} columns={exportColumns} filename="products.xlsx" title={t("product:export")} />
            {checkRoleAuth() && (
              <Button
                className="!w-auto !rounded-lg !h-11 !px-5 !bg-white dark:!bg-white/10 !text-slate-700 dark:!text-white !border !border-slate-200 dark:!border-white/20"
                onClick={() => navigate("/inventory/products/import")}
                type="button"
                title={t("product:import_products")}
              />
            )}
            {checkRoleAuth() && (
              <Button
                className="!w-auto !rounded-lg !h-11 !px-5 flex-row rtl:flex-row-reverse !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600 hover:!from-teal-600 hover:!to-teal-700 hover:-translate-y-0.5 disabled:hover:translate-y-0"
                onClick={() => navigate("/inventory/products/add")}
                type="button"
                title={t("product:add_product")}
                src=""
                icon={IoAdd}
                btn="primary"
                disabled={false}
                imgClass=""
                loading={false}
                iconClass="h-4 w-4 text-white"
              />
            )}
          </div>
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
            <ProductsTable
              data={filteredProducts}
              page={page}
              setPage={setPage}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
