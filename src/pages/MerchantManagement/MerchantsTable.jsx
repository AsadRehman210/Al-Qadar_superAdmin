import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { AiOutlineEdit, AiOutlineEye } from "react-icons/ai";
import { FiPower, FiLock } from "react-icons/fi";
import Pagination from "components/Pagination";
import { FaAngleLeft, FaAngleRight } from "react-icons/fa6";
import { toast } from "react-toastify";
import SelectDropdown from "components/SelectDropdown";
import TableState from "components/TableState";
import ActionPopup from "components/ActionPopup";
import Table from "components/Table";
import { rows } from "global/constant";
import { activateMerchantErp, deactivateMerchantErp } from "store/slices/merchantSlice";
import Can from "components/Can";
import { t as i18nT } from "i18next";
import { tv } from "global/translateValue";

const MerchantsTable = ({ data, loading, page = 1, setPage, selRows, setSelRows, totalPages, onStatusChanged }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const list = data || [];
  const popup = useRef();
  const [target, setTarget] = useState(null);

  const handlePageClick = (event) => setPage?.(event.selected + 1);

  const openToggle = (row) => {
    setTarget(row);
    popup.current?.openModal(row);
  };

  const confirmToggle = async () => {
    if (!target) return;
    try {
      if (target.status === "active") {
        await dispatch(deactivateMerchantErp(target.id)).unwrap();
        toast.success(t("merchant:deactivate_success", { defaultValue: "Merchant deactivated." }));
      } else {
        await dispatch(activateMerchantErp(target.id)).unwrap();
        toast.success(t("merchant:activate_success", { defaultValue: "Merchant activated." }));
      }
      onStatusChanged?.();
    } catch (err) {
      toast.error(err || t("merchant:save_failed", { defaultValue: "Something went wrong." }));
    }
    popup.current?.closeModal();
    setTarget(null);
  };

  return (
    <>
      <Table className="overflow-hidden">
        <div className="min-w-[900px]">
        <table className="w-full border-collapse text-sm mb-0">
          <thead>
            <tr className="bg-[var(--color-teal-500)] border-none">
              <th className="px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap pl-6 rounded-tl-md">{t("merchant:code")}</th>
              <th className="px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap">{t("merchant:name")}</th>
              <th className="px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap">{t("merchant:category")}</th>
              <th className="px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap">{t("merchant:linked_admin")}</th>
              <th className="px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap">{t("merchant:status")}</th>
              <th className="px-4 py-4 text-start font-semibold text-white/95 border-none whitespace-nowrap pr-6 rounded-tr-md">{t("merchant:actions")}</th>
            </tr>
          </thead>
          <tbody>
            <TableState loading={loading} data={list} colSpan={6}>
              {list.map((row) => (
                <tr key={row.id} className="transition-colors border-b border-slate-100 dark:border-white/5 hover:bg-teal-50 dark:hover:bg-teal-500/10 last:[&_td]:border-b-0">
                  <td className="px-4 py-4 align-middle pl-6 font-mono text-xs font-semibold text-slate-500">{row.code}</td>
                  <td className="px-4 py-4 align-middle max-w-[280px]">
                    <div className="font-medium text-slate-900 dark:text-white truncate" title={row.name}>{row.name}</div>
                    <div className="text-xs text-slate-400 truncate" title={row.email}>{row.email}</div>
                  </td>
                  <td className="px-4 py-4 align-middle">
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-white/70">
                      {row.businessCategory || "—"}
                    </span>
                  </td>
                  <td className="px-4 py-4 align-middle text-slate-600 dark:text-white/70 text-xs">
                    {row.adminId ? (
                      <span className="text-teal-600 dark:text-teal-400 font-medium">{row.adminName || row.adminId}</span>
                    ) : (
                      <span className="text-slate-400 italic">{i18nT("ui_superadmin")}</span>
                    )}
                  </td>
                  <td className="px-4 py-4 align-middle">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${row.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                        {tv(row.status)}
                      </span>
                      {row.isLocked && (
                        <span title={t("merchant:locked", { defaultValue: "Locked" })} className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-300">
                          <FiLock size={10} />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 align-middle pr-6">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/merchant-management/detail/${row.id}`)}
                        className="text-slate-500 dark:text-white/80 transition-all hover:text-teal-600 dark:hover:text-teal-300"
                        title={t("view")}
                      >
                        <AiOutlineEye className="h-4 w-4" />
                      </button>
                      <Can perm="edit_merchant_management">
                        <button
                          onClick={() => navigate(`/merchant-management/edit/${row.id}`)}
                          className="text-slate-500 dark:text-white/80 transition-all hover:text-teal-600 dark:hover:text-teal-300"
                          title={t("edit")}
                        >
                          <AiOutlineEdit className="h-4 w-4" />
                        </button>
                      </Can>
                      <Can perm="edit_merchant_management">
                        <button
                          onClick={() => openToggle(row)}
                          className={`transition-all ${row.status === "active" ? "text-slate-500 dark:text-white/80 hover:text-red-600 dark:hover:text-red-400" : "text-slate-500 dark:text-white/80 hover:text-emerald-600 dark:hover:text-emerald-400"}`}
                          title={row.status === "active" ? t("merchant:deactivate", { defaultValue: "Deactivate" }) : t("merchant:activate", { defaultValue: "Activate" })}
                        >
                          <FiPower className="h-4 w-4" />
                        </button>
                      </Can>
                    </div>
                  </td>
                </tr>
              ))}
            </TableState>
          </tbody>
        </table>
        </div>
      </Table>

      <div className="flex items-center flex-wrap gap-4 mt-6 pt-5 border-t border-slate-200 dark:border-white/20 [&_.pagination_li.selected_a]:!bg-gradient-to-br [&_.pagination_li.selected_a]:!from-teal-500 [&_.pagination_li.selected_a]:!to-teal-600 [&_.pagination_li.selected_a]:!border-transparent [&_.pagination_li.selected_a]:!text-white [&_.pagination_li_a:hover]:!text-teal-600 [&_.pagination_li_a:hover]:!bg-teal-50 dark:[&_.pagination_li_a:hover]:!border-teal-500 dark:[&_.pagination_li_a:hover]:!text-teal-300 dark:[&_.pagination_li_a:hover]:!bg-teal-500/20">
        <div className="flex items-center gap-3">
          <SelectDropdown data={rows} selected={selRows} setSelected={setSelRows} hideClear classes="!h-10 !rounded-lg" />
          <span className="text-sm text-slate-600 dark:text-white/70 whitespace-nowrap shrink-0">{t("per_page")}</span>
        </div>
        <div className="pagination ltr:ml-auto rtl:mr-auto">
          <Pagination
            breakLabel="..."
            nextLabel={<FaAngleRight />}
            previousLabel={<FaAngleLeft />}
            onPageChange={handlePageClick}
            pageRangeDisplayed={3}
            marginPagesDisplayed={1}
            pageCount={totalPages}
            forcePage={page - 1}
            renderOnZeroPageCount={null}
            containerClassName="custom-pagination flex flex-row rtl:flex-row-reverse flex-wrap items-center gap-1 text-sm"
          />
        </div>
      </div>

      <ActionPopup
        ref={popup}
        title={target?.status === "active" ? t("merchant:deactivate_merchant", { defaultValue: "Deactivate Merchant" }) : t("merchant:activate_merchant", { defaultValue: "Activate Merchant" })}
        description={target?.status === "active" ? t("merchant:confirm_deactivate", { defaultValue: "This merchant will lose access to their portal. Continue?" }) : t("merchant:confirm_activate", { defaultValue: "This merchant will regain access to their portal. Continue?" })}
        confirm={t("yes")}
        cancel={t("cancel")}
        onClick={confirmToggle}
      />
    </>
  );
};

export default MerchantsTable;
