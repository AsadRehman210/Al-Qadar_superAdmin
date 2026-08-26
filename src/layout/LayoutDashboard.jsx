import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "components/Sidebar";
import Header from "components/Header";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { showToken } from "store/slices/uniqueSlice";
import { useTranslation } from "react-i18next";

const LayoutDashboard = () => {
  const navigate = useNavigate();
  const token = useSelector(showToken);
  const { i18n } = useTranslation();

  useEffect(() => {
    if (!token) {
      navigate("/");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!token) return null;

  const isRTL = i18n.language === "ar";

  return (
    <div className="bg-slate-50 dark:bg-gray-900 w-full">
      <Sidebar />
      <div
        className={`min-h-screen w-full transition-all duration-300 ${
          isRTL ? "lg:pr-[280px]" : "lg:pl-[280px]"
        }`}
      >
        <Header />
        <div className="p-6 w-full">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default LayoutDashboard;
