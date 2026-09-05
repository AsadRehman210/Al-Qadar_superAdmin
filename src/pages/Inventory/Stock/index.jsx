import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import Button from "components/Button";
import StockCards from "./StockCards";
import StockFilters from "./StockFilters";
import StockTable from "./StockTable";
import { checkRoleAuth } from "global/helper";
import { computeStockSummary, getStockRows } from "./stockFakeData";
import { FAKE_VARIANT_RECORDS } from "../variantFakeData";
import { FAKE_PRODUCTS } from "../productFakeData";
import AdminMerchantFilter from "components/AdminMerchantFilter";
import { matchesScope } from "global/scopeFilter";

// A stock row's tenant scope is derived from its variant's parent product
// (strict FK chain: row -> variant -> product), never stored redundantly.
const scopeOfRow = (row) => {
  const variant = FAKE_VARIANT_RECORDS.find((v) => v.id === row.variantId);
  const product = variant && FAKE_PRODUCTS.find((p) => p.id === variant.productId);
  return { adminId: product?.adminId, merchantId: product?.merchantId };
};

const InventoryStock = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusId, setStatusId] = useState("all");
  const [scope, setScope] = useState({ adminId: null, merchantId: null });

  const allRows = useMemo(() => getStockRows(), []);
  const scopedRows = useMemo(
    () => allRows.filter((r) => matchesScope(scopeOfRow(r), scope)),
    [allRows, scope],
  );

  const summary = useMemo(
    () => computeStockSummary(scopedRows),
    [scopedRows]
  );

  const filteredRows = useMemo(() => {
    let list = scopedRows;
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (r) =>
          String(r.sku).toLowerCase().includes(q) ||
          String(r.productName).toLowerCase().includes(q) ||
          String(r.variantName).toLowerCase().includes(q) ||
          String(r.location).toLowerCase().includes(q)
      );
    }
    if (statusId !== "all") {
      list = list.filter((r) => r.stockStatus === statusId);
    }
    return list;
  }, [scopedRows, search, statusId]);

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {t("product:stock_title")}
            </h1>
            <p className="text-mutedForeground mt-2">
              {t("product:stock_module_desc")}
            </p>
          </div>
          {checkRoleAuth() && (
            <Button
              type="button"
              title={t("product:import_opening_stock")}
              onClick={() => navigate("/inventory/stock/opening-import")}
              className="!w-auto !rounded-lg !h-11 !px-5 !bg-white dark:!bg-white/10 !text-slate-700 dark:!text-white !border !border-slate-200 dark:!border-white/20"
            />
          )}
        </div>

        {checkRoleAuth() ? (
          <>
            <StockCards summary={summary} />

            <div className="mt-6 bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-7 animate-[partners-cardIn_0.5s_ease-out_0.08s_both]">
              <div className="mb-6">
                <AdminMerchantFilter
                  onChange={(next) => {
                    setScope(next);
                    setPage(1);
                  }}
                />
              </div>
              <StockFilters
                search={search}
                onSearch={setSearch}
                statusId={statusId}
                onStatusIdChange={setStatusId}
                setPage={setPage}
              />
              <div className="mt-6">
                <StockTable
                  data={filteredRows}
                  page={page}
                  setPage={setPage}
                />
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default InventoryStock;
