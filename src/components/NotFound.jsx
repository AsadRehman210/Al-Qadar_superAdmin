import { Link } from "react-router-dom";
import Button from "components/Button";
import { useTranslation } from "react-i18next";

const NotFound = () => {
  const { t } = useTranslation();
  return (
    <div className="h-screen overflow-hidden">
      <div className="flex items-stretch justify-center">
        <div className="h-screen overflow-auto flex items-center justify-center py-12 px-6">
          <div className="w-full mx-auto text-center">
            <h1 className="text-2xl mb-5">{t("404_not_found")}</h1>
            <Link to="/dashboard">
              <Button btn="primary" title={t("go_back")} className="!w-auto px-8" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
