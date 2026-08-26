import { useParams, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import Button from "components/Button";
import { FaRegEdit } from "react-icons/fa";
import {
  FAKE_VARIANT_RECORDS,
  formatAttributes,
  productNameById,
} from "../../variantFakeData";

const formatTs = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const formatAmount = (val) =>
  val === "" || val == null ? "—" : (parseFloat(val) || 0).toLocaleString();

const VariantDetail = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();

  const row = FAKE_VARIANT_RECORDS.find(
    (v) => v.id === id || v.id === decodeURIComponent(id),
  );

  if (!row) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-600 dark:text-white/70">{t("no_record_found")}</p>
        <Button
          title={t("back")}
          onClick={() => navigate("/inventory/variants")}
          className="mt-4"
        />
      </div>
    );
  }

  const isRTL = i18n.language === "ar";
  const panelClass =
    "bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)] dark:border-l-teal-500/60";

  const attrs = row.attributes || {};

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 relative flex flex-wrap items-center gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
          <Button
            type="button"
            onClick={() => navigate("/inventory/variants")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:text-teal-700 dark:bg-white/10 dark:border-white/20 dark:text-white/90 dark:hover:bg-white/20 dark:hover:text-teal-300 transition-all duration-250"
            iconClass="!text-lg"
          />
          <div className="flex flex-col space-y-2 min-w-0 flex-1">
            <h1 className="text-3xl font-bold tracking-tight">
              {row.sku}
              {row.variantName ? ` — ${row.variantName}` : ""}
            </h1>
            <p className="text-mutedForeground text-sm">
              {t("product:variant_detail_title")} ·{" "}
              {productNameById(row.productId)}
            </p>
          </div>
          <Button
            title={t("edit")}
            icon={FaRegEdit}
            className="!w-auto !rounded-lg !h-11 !px-5 !border border-slate-200 dark:!border-white/25 !text-white dark:!text-white dark:!bg-white/10 hover:!bg-slate-50 dark:hover:!bg-white/20"
            iconClass="!text-lg"
            onClick={() => navigate(`/inventory/variants/edit/${row.id}`)}
            btn="primary"
          />
        </div>

        <div className={`${panelClass} grid grid-cols-1 md:grid-cols-2 gap-6`}>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:sku_barcode")}
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {row.sku}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:variant_name")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {row.variantName || "—"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:linked_product")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {productNameById(row.productId)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:cost_price")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {formatAmount(row.costPrice)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:sale_price")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {formatAmount(row.salePrice)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:stock_quantity")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {row.stockQuantity ?? "—"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:created_at")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {formatTs(row.createdAt)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:updated_at")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {formatTs(row.updatedAt)}
            </p>
          </div>
          <div className="md:col-span-2">
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:attributes_json")}
            </p>
            <pre className="text-sm font-mono text-slate-800 dark:text-white/90 whitespace-pre-wrap break-all bg-slate-50 dark:bg-white/5 rounded-lg p-4 border border-slate-200 dark:border-white/10">
              {formatAttributes(attrs)}
            </pre>
            {Object.keys(attrs).length > 0 && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {attrs.Size != null && attrs.Size !== "" && (
                  <div>
                    <p className="text-xs text-slate-500">{t("product:attr_size_short")}</p>
                    <p className="text-sm">{String(attrs.Size)}</p>
                  </div>
                )}
                {attrs.Color != null && attrs.Color !== "" && (
                  <div>
                    <p className="text-xs text-slate-500">{t("product:attr_color_short")}</p>
                    <p className="text-sm">{String(attrs.Color)}</p>
                  </div>
                )}
                {attrs.Material != null && attrs.Material !== "" && (
                  <div>
                    <p className="text-xs text-slate-500">{t("product:attr_material_short")}</p>
                    <p className="text-sm">{String(attrs.Material)}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VariantDetail;
