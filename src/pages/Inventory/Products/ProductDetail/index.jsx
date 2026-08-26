import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { FiArrowLeft, FiArrowRight, FiPrinter, FiFile, FiDownload, FiImage } from "react-icons/fi";
import { AiOutlineDelete } from "react-icons/ai";
import Button from "components/Button";
import { FaRegEdit } from "react-icons/fa";
import { toast } from "react-toastify";
import QRCode from "qrcode";
import {
  FAKE_PRODUCTS,
  categoryLabel,
  subcategoryLabel,
  brandLabel,
  isStockTracked,
  setProductImage,
  addProductDocument,
  removeProductDocument,
} from "../../productFakeData";

const DOC_TYPES = ["Spec Sheet", "Manual", "Warranty", "Certificate", "Other"];

import { productTypeBadge as TYPE_BADGE } from "global/constant";

const formatTs = (iso) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
};

const ProductDetail = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const [showTagModal, setShowTagModal] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [showDocForm, setShowDocForm] = useState(false);
  const [docType, setDocType] = useState(DOC_TYPES[0]);
  const [docFile, setDocFile] = useState(null);

  const product = FAKE_PRODUCTS.find(
    (p) => p.id === id || p.id === decodeURIComponent(id),
  );

  if (!product) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-600 dark:text-white/70">{t("no_record_found")}</p>
        <Button
          title={t("back")}
          onClick={() => navigate("/inventory/products")}
          className="mt-4"
        />
      </div>
    );
  }

  const isRTL = i18n.language === "ar";
  const panelClass =
    "bg-white dark:bg-white/10 dark:backdrop-blur-xl border border-slate-200 dark:border-white/20 rounded-3xl p-8 border-l-4 !border-l-[var(--color-btnPrimary)] dark:border-l-teal-500/60";

  const formatAmount = (val) =>
    val === "" || val == null ? "—" : (parseFloat(val) || 0).toLocaleString();

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProductImage(product.id, URL.createObjectURL(file));
    refresh();
  };

  const openTagModal = async () => {
    setShowTagModal(true);
    try {
      const url = await QRCode.toDataURL(product.sku || product.id, { width: 220, margin: 1 });
      setQrDataUrl(url);
    } catch {
      setQrDataUrl(null);
    }
  };
  const handlePrintTag = () => {
    const win = window.open("", "_blank", "width=400,height=500");
    if (!win) return;
    win.document.write(`
      <html><head><title>${product.sku}</title></head>
      <body style="font-family:sans-serif;text-align:center;padding:24px;">
        <img src="${qrDataUrl}" style="width:200px;height:200px;" />
        <h2 style="margin:12px 0 4px;">${product.productName}</h2>
        <p style="font-family:monospace;margin:0;">${product.sku}</p>
        <script>window.onload = () => { window.print(); }</script>
      </body></html>
    `);
    win.document.close();
  };

  const handleAddDocument = () => {
    if (!docFile) { toast.error(t("product:select_file_first")); return; }
    addProductDocument(product.id, { name: docFile.name, docType, uploadedBy: "Admin", url: URL.createObjectURL(docFile) });
    toast.success(t("product:document_added"));
    setShowDocForm(false); setDocFile(null); setDocType(DOC_TYPES[0]); refresh();
  };
  const handleRemoveDocument = (docId) => {
    removeProductDocument(product.id, docId);
    toast.success(t("product:document_removed"));
    refresh();
  };

  return (
    <div className="relative min-h-[60vh] overflow-hidden">
      <div className="hidden dark:block absolute inset-0 bg-slate-900 z-0 overflow-hidden" />
      <div className="relative z-[1]">
        <div className="mb-7 relative flex flex-wrap items-center gap-4 animate-[partners-cardIn_0.5s_ease-out] dark:text-white">
          <Button
            type="button"
            onClick={() => navigate("/inventory/products")}
            icon={isRTL ? FiArrowRight : FiArrowLeft}
            className="!h-11 !w-11 !min-w-11 !p-0 !rounded-md shrink-0 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:text-teal-700 dark:bg-white/10 dark:border-white/20 dark:text-white/90 dark:hover:bg-white/20 dark:hover:text-teal-300 transition-all duration-250"
            iconClass="!text-lg"
          />
          <div className="flex flex-col space-y-2 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">
                {product.sku} — {product.productName}
              </h1>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${TYPE_BADGE[product.productType || "Physical"]}`}>
                {t(`product:type_${(product.productType || "Physical").toLowerCase()}`)}
              </span>
              {product.isRawMaterial && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
                  {t("product:raw_material")}
                </span>
              )}
            </div>
            <p className="text-mutedForeground text-sm">
              {t("product:detail_title")} · {categoryLabel(product.categoryId)}
            </p>
          </div>
          <Button title={t("product:print_tag")} icon={FiPrinter} type="button" onClick={openTagModal}
            className="!w-auto !rounded-md !h-11 !px-5 !bg-white dark:!bg-white/10 !text-slate-700 dark:!text-white !border !border-slate-200 dark:!border-white/20" />
          <Button
            title={t("edit")}
            icon={FaRegEdit}
            className="!w-auto !rounded-lg !h-11 !px-5 !border border-slate-200 dark:!border-white/25 !text-white dark:!text-white dark:!bg-white/10 hover:!bg-slate-50 dark:hover:!bg-white/20"
            iconClass="!text-lg"
            onClick={() => navigate(`/inventory/products/edit/${product.id}`)}
            btn="primary"
          />
        </div>

        {showTagModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowTagModal(false)}>
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-7 w-full max-w-xs text-center" onClick={(e) => e.stopPropagation()}>
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="QR" className="mx-auto h-[200px] w-[200px]" />
              ) : (
                <div className="h-[200px] w-[200px] mx-auto flex items-center justify-center text-slate-400 text-sm">…</div>
              )}
              <h3 className="font-bold text-slate-800 dark:text-white mt-4">{product.productName}</h3>
              <p className="font-mono text-sm text-slate-500 dark:text-white/60">{product.sku}</p>
              <div className="flex gap-2 mt-5">
                <Button type="button" title={t("product:print")} onClick={handlePrintTag} disabled={!qrDataUrl}
                  className="!w-auto flex-1 !rounded-lg !h-9 !border-0 !text-white !bg-teal-500 hover:!bg-teal-600 disabled:opacity-40" />
                <Button type="button" title={t("cancel")} onClick={() => setShowTagModal(false)}
                  className="!w-auto flex-1 !rounded-lg !h-9 !bg-slate-100 dark:!bg-white/10 !text-slate-600 dark:!text-white" />
              </div>
            </div>
          </div>
        )}

        <div className={`${panelClass} grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`}>
          <div className="md:col-span-2 lg:col-span-3 flex items-center gap-5">
            <div className="relative h-24 w-24 shrink-0 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 flex items-center justify-center">
              {product.image ? (
                <img src={product.image} alt={product.productName} className="h-full w-full object-cover" />
              ) : (
                <FiImage className="h-8 w-8 text-slate-300" />
              )}
            </div>
            <label className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 text-sm font-semibold text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-white/15 cursor-pointer">
              {t("product:upload_image")}
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:sku")}
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {product.sku}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:product_name")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {product.productName}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:category")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {categoryLabel(product.categoryId)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:subcategory")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {product.subcategoryId
                ? subcategoryLabel(product.subcategoryId)
                : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:brand")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {brandLabel(product)}
            </p>
          </div>
          {isStockTracked(product) && (
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
                {t("product:unit")}
              </p>
              <p className="text-sm text-slate-900 dark:text-white/90">
                {product.unit ? t(`product:unit_${product.unit}`) : "—"}
              </p>
            </div>
          )}
          {product.productType === "Service" && (
            <>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">{t("product:billing_unit")}</p>
                <p className="text-sm text-slate-900 dark:text-white/90">{product.billingUnit ? t(`product:billing_${product.billingUnit}`) : "—"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">{t("product:estimated_duration")}</p>
                <p className="text-sm text-slate-900 dark:text-white/90">{product.estimatedDuration || "—"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">{t("product:service_provider")}</p>
                <p className="text-sm text-slate-900 dark:text-white/90">{product.serviceProvider || "—"}</p>
              </div>
            </>
          )}
          {product.productType === "Digital" && (
            <>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">{t("product:delivery_method")}</p>
                <p className="text-sm text-slate-900 dark:text-white/90">{product.deliveryMethod ? t(`product:delivery_${product.deliveryMethod}`) : "—"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">{t("product:license_seats")}</p>
                <p className="text-sm text-slate-900 dark:text-white/90">{product.licenseSeats || "—"}</p>
              </div>
            </>
          )}
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:base_cost_price")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {formatAmount(product.baseCostPrice)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:base_sale_price")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {formatAmount(product.baseSalePrice)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:status")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {product.status === "Active"
                ? t("product:status_active")
                : t("product:status_inactive")}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:created_at")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {formatTs(product.createdAt)}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:updated_at")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90">
              {formatTs(product.updatedAt)}
            </p>
          </div>
          <div className="md:col-span-2 lg:col-span-3">
            <p className="text-xs font-medium text-slate-500 dark:text-white/60 mb-1">
              {t("product:description")}
            </p>
            <p className="text-sm text-slate-900 dark:text-white/90 whitespace-pre-wrap">
              {product.description || "—"}
            </p>
          </div>
        </div>

        {isStockTracked(product) && (
        <div className={`${panelClass} mt-6`}>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            {t("product:variants")}
          </h2>
          {!product.variants?.length ? (
            <p className="text-sm text-slate-500 dark:text-white/60">—</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/15">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-100 dark:bg-white/10 text-left">
                    <th className="px-4 py-2 font-semibold">{t("product:size")}</th>
                    <th className="px-4 py-2 font-semibold">{t("product:color")}</th>
                    <th className="px-4 py-2 font-semibold">
                      {t("product:attributes")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {product.variants.map((v, i) => (
                    <tr
                      key={i}
                      className="border-t border-slate-200 dark:border-white/10"
                    >
                      <td className="px-4 py-2">{v.size || "—"}</td>
                      <td className="px-4 py-2">{v.color || "—"}</td>
                      <td className="px-4 py-2">{v.attributes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        )}

        <div className={`${panelClass} mt-6`}>
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t("product:documents")}</h2>
            <button type="button" onClick={() => setShowDocForm((v) => !v)}
              className="px-4 py-2 rounded-xl bg-teal-500 text-white text-sm font-semibold hover:bg-teal-600">
              {showDocForm ? t("cancel") : t("product:add_document")}
            </button>
          </div>
          <p className="text-sm text-slate-500 dark:text-white/60 mb-5">{t("product:documents_desc")}</p>

          {showDocForm && (
            <div className="mb-6 p-5 rounded-2xl border-2 border-teal-200 dark:border-teal-500/30 bg-white dark:bg-white/5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-linkText block mb-1">{t("product:document_type")}</label>
                  <select value={docType} onChange={(e) => setDocType(e.target.value)}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-3 text-sm focus:outline-0 focus:border-teal-500">
                    {DOC_TYPES.map((x) => <option key={x}>{x}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-linkText block mb-1">{t("product:document_file")} *</label>
                  <input type="file" onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                    className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/20 bg-white dark:bg-white/10 px-2 text-sm file:mr-2 file:h-full file:border-0 file:bg-teal-50 dark:file:bg-teal-500/10 file:text-teal-700 dark:file:text-teal-300 file:px-3 focus:outline-0 focus:border-teal-500" />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="button" title={t("save")} onClick={handleAddDocument} disabled={!docFile}
                  className="!w-auto !rounded-lg !h-9 !px-4 !border-0 !text-white !bg-teal-500 hover:!bg-teal-600 disabled:opacity-40" />
                <Button type="button" title={t("cancel")} onClick={() => setShowDocForm(false)}
                  className="!w-auto !rounded-lg !h-9 !px-4 !bg-slate-100 dark:!bg-white/10 !text-slate-600 dark:!text-white" />
              </div>
            </div>
          )}

          {!product.documents?.length ? (
            <div className="text-center py-10 text-slate-400">
              <FiFile className="h-10 w-10 mx-auto mb-2 opacity-40" />
              <p>{t("product:no_documents")}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {product.documents.map((d) => (
                <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/5">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100 dark:bg-teal-500/15 text-teal-600 dark:text-teal-400 shrink-0">
                      <FiFile className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 dark:text-white/90 truncate">{d.name}</p>
                      <p className="text-xs text-slate-400 dark:text-white/40">{d.docType}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {d.url && (
                      <a href={d.url} download={d.name} target="_blank" rel="noreferrer"
                        className="text-slate-500 dark:text-white/80 hover:text-teal-600 dark:hover:text-teal-300" title={t("download")}>
                        <FiDownload className="h-4 w-4" />
                      </a>
                    )}
                    <button type="button" onClick={() => handleRemoveDocument(d.id)}
                      className="text-slate-500 dark:text-white/80 hover:text-red-600 dark:hover:text-red-400" title={t("delete")}>
                      <AiOutlineDelete className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
