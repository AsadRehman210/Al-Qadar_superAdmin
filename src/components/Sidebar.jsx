import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, Search, X } from "lucide-react";
import { logOut } from "global/helper";
import ActionPopup from "components/ActionPopup";
import { useTranslation } from "react-i18next";
import { useRef, useState } from "react";
import { showSidebar, toggleSidebar } from "store/slices/headerSlice";
import { useDispatch, useSelector } from "react-redux";
import { IoClose } from "react-icons/io5";
import { menuSections } from "global/constant";
import { checkRoleAuth, hrefViewPermission } from "global/helper";
import { logoutErp, showStatus } from "store/slices/authSlice";
import { showUserData } from "store/slices/uniqueSlice";
import { toast } from "react-toastify";
import { t as i18nT } from "i18next";

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const popup = useRef();
  const { t } = useTranslation();
  const sidebar = useSelector(showSidebar);
  const dispatch = useDispatch();
  const userData = useSelector(showUserData);
  const status = useSelector(showStatus);
  const [query, setQuery] = useState("");

  const logOutUser = async () => {
    try {
      await dispatch(logoutErp()).unwrap();
    } catch {
      // Non-fatal — the session is always cleared locally below regardless
      // of whether the API call itself succeeded.
    }
    logOut(navigate, false);
    toast.success(i18nT("ui_logged_out_successfully"));
  };

  const openPopup = () => popup.current?.openModal();
  const closeMobileSidebar = () => {
    if (sidebar) dispatch(toggleSidebar(false));
  };

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  const q = query.trim().toLowerCase();
  const matchesQuery = (nameKey) => !q || t(nameKey).toLowerCase().includes(q);

  const itemAllowed = (item) => {
    const perm = item.role || hrefViewPermission(item.href);
    return perm ? checkRoleAuth(perm) : true;
  };

  const visibleSections = menuSections
    .map((section) => ({
      ...section,
      items: (section.items || []).filter(
        (item) => matchesQuery(item.nameKey) && itemAllowed(item),
      ),
    }))
    .filter((section) => section.items.length);

  return (
    <>
      <div
        onClick={closeMobileSidebar}
        className={`fixed ${sidebar ? "block" : "hidden"} inset-0 bg-black/70 z-[61] lg:hidden`}
      />
      <div
        className={`${
          sidebar ? "start-0" : "start-[-100%]"
        } h-screen fixed flex flex-col w-[280px] transition-all duration-300 lg:start-0 top-0 bottom-0 lg:z-[1] z-[61] shrink-0 bg-white dark:bg-gray-900 border-e border-gray-200 dark:border-gray-700 shadow-xl shadow-black/[0.03] dark:shadow-black/20`}
      >
        <div className="absolute -end-8 top-1 lg:hidden">
          <IoClose className="text-3xl text-white cursor-pointer" onClick={closeMobileSidebar} />
        </div>

        <Link
          to="/dashboard"
          onClick={closeMobileSidebar}
          className="flex items-center gap-2.5 px-5 pt-6 pb-5 shrink-0 border-b border-gray-100 dark:border-white/10"
        >
          <span className="h-9 w-9 flex items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 text-white font-bold text-sm shrink-0">
            AQ
          </span>
          <span className="text-base font-semibold font-inter text-[#020817] dark:text-white">
            {i18nT("ui_al_qadar_super_admin")}
          </span>
        </Link>

        <div className="px-3 pt-3 shrink-0">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-3.5 w-3.5 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="w-full h-9 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 ps-9 pe-8 text-sm text-[#020817] dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500/50 transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t("cancel")}
                className="absolute top-1/2 -translate-y-1/2 end-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-3 space-y-4 [scrollbar-width:thin]">
          {visibleSections.map((section) => (
            <div key={section.title}>
              <p className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
                {t(section.titleKey)}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={closeMobileSidebar}
                      className={`block rounded-xl px-3 py-2 text-sm font-medium transition-all duration-150  ${
                        active
                          ? "bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-sm shadow-teal-500/25"
                          : "text-linkText dark:text-white/80 hover:bg-teal-500/10 dark:hover:bg-teal-500/15 hover:text-teal-700 dark:hover:text-teal-300"
                      }`}
                    >
                      {t(item.nameKey)}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
          {!visibleSections.length && (
            <p className="px-3 py-8 text-center text-sm text-gray-400 dark:text-gray-500">
              {t("no_record_found")}
            </p>
          )}
        </nav>

        <div className="border-t border-gray-200 dark:border-gray-700 p-3 shrink-0 space-y-2">
          <div className="flex items-center gap-2.5 rounded-xl bg-gray-50 dark:bg-white/5 px-2.5 py-2">
            <div className="h-8 w-8 shrink-0 flex items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 text-white font-bold text-xs ring-1 ring-gray-200 dark:ring-white/10">
              AQ
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold font-inter text-[#020817] dark:text-white capitalize leading-tight">
                {userData?.name || i18nT("ui_super_admin")}
              </p>
              <p className="text-[11px] text-mutedForeground dark:text-gray-400">
                {userData?.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={openPopup}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 transition-colors hover:bg-red-50 dark:hover:bg-red-500/10"
          >
            <LogOut className="h-5 w-5" />
            {t("sidebar_logout")}
          </button>
        </div>

        <ActionPopup
          ref={popup}
          title={t("logout")}
          description={t("logout_confirmation")}
          confirm={t("yes")}
          cancel={t("cancel")}
          onClick={logOutUser}
          loading={status}
        />
      </div>
    </>
  );
}
