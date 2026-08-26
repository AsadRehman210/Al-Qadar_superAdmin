import { useMemo, useState } from "react";
import Button from "components/Button";
import { IoAdd } from "react-icons/io5";
import ProductionTable from "./ProductionTable";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { checkRoleAuth } from "global/helper";
import { FAKE_PRODUCTION_ORDERS, findVariant } from "./productionFakeData";
import { FAKE_PRODUCTS } from "../productFakeData";
import SearchInput from "components/SearchInput";
import SelectDropdown from "components/SelectDropdown";
import AdminMerchantFilter from "components/AdminMerchantFilter";
import { matchesScope } from "global/scopeFilter";

// A production order's tenant scope is derived from its output variant's
// parent product (order -> outputVariantId -> variant -> product).
const scopeOfOrder = (order) => {
  const variant = findVariant(order.outputVariantId);
  const product = variant && FAKE_PRODUCTS.find((p) => p.id === variant.productId);
  return { adminId: product?.adminId, merchantId: product?.merchantId };
};

const Production = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusId, setStatusId] = useState("all");
  const [scope, setScope] = useState({ adminId: null, merchantId: null });

  const statusOptions = useMemo(
    () => [
      { id: "all", title: t("production:filter_all") },
      { id: "Draft", title: t("production:st_draft") },
      { id: "In progress", title: t("production:st_in_progress") },
      { id: "Completed", title: t("production:st_completed") },
      { id: "Cancelled", title: t("production:st_cancelled") },
    ],
    [t],
  );

  const selectedStatus = useMemo(
    () => statusOptions.find((o) => o.id === statusId) || statusOptions[0],
    [statusOptions, statusId],
  );

  const filteredList = useMemo(() => {
    return FAKE_PRODUCTION_ORDERS.filter((r) => {
      const q = search?.trim().toLowerCase();
      const matchSearch =
        !q ||
        r.orderNumber?.toLowerCase().includes(q) ||
        r.notes?.toLowerCase().includes(q) ||
        String(r.outputQuantity || "").includes(q);
      const matchStatus =
        statusId === "all" || r.status === statusId;
      const matchScope = matchesScope(scopeOfOrder(r), scope);
      return matchSearch && matchStatus && matchScope;
    });
  }, [search, statusId, scope]);

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
          <div className="flex flex-col space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">
              {t("production:module_title")}
            </h1>
            <p className="text-mutedForeground">
              {t("production:module_desc")}
            </p>
          </div>
          {checkRoleAuth() && (
            <div className="relative z-10 shrink-0">
              <Button
                className="!w-auto !rounded-lg !h-11 !px-5 flex-row rtl:flex-row-reverse !border-0 !text-white !bg-gradient-to-br !from-teal-500 !to-teal-600 hover:!from-teal-600 hover:!to-teal-700 hover:-translate-y-0.5 disabled:hover:translate-y-0"
                onClick={() => navigate("/inventory/production/add")}
                type="button"
                title={t("production:add_order")}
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
            <div className="mb-6 flex flex-col sm:flex-row gap-4 flex-wrap">
              <div className="min-w-[200px] w-full sm:w-[220px]">
                <SelectDropdown
                  data={statusOptions}
                  selected={selectedStatus}
                  setSelected={(opt) => {
                    setStatusId(opt?.id ?? "all");
                    setPage(1);
                  }}
                  hideClear
                  classes="!h-11 !rounded-lg"
                />
              </div>
              <div className="flex-1 min-w-[200px] min-h-[44px] max-w-md">
                <SearchInput
                  placeholder={t("production:search_placeholder")}
                  onSearch={(v) => {
                    setSearch(v);
                    setPage(1);
                  }}
                  initialValue={search}
                />
              </div>
            </div>
          )}
          {checkRoleAuth() && (
            <ProductionTable data={filteredList} page={page} setPage={setPage} />
          )}
        </div>
      </div>
    </div>
  );
};

export default Production;
