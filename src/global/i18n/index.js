import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import translationEN from "./locales/en.json";
import translationAR from "./locales/ar.json";
import translationUR from "./locales/ur.json";
import adminEN from "./locales/en/admin.json";
import adminAR from "./locales/ar/admin.json";
import adminUR from "./locales/ur/admin.json";
import merchantEN from "./locales/en/merchant.json";
import merchantAR from "./locales/ar/merchant.json";
import merchantUR from "./locales/ur/merchant.json";
import assetEN from "./locales/en/asset.json";
import assetAR from "./locales/ar/asset.json";
import assetUR from "./locales/ur/asset.json";
import employeesEN from "./locales/en/employees.json";
import employeesAR from "./locales/ar/employees.json";
import employeesUR from "./locales/ur/employees.json";
import documentsEN from "./locales/en/documents.json";
import documentsAR from "./locales/ar/documents.json";
import documentsUR from "./locales/ur/documents.json";
import productEN from "./locales/en/product.json";
import productAR from "./locales/ar/product.json";
import productUR from "./locales/ur/product.json";
import productionEN from "./locales/en/production.json";
import productionAR from "./locales/ar/production.json";
import productionUR from "./locales/ur/production.json";
import warehouseEN from "./locales/en/warehouse.json";
import warehouseAR from "./locales/ar/warehouse.json";
import warehouseUR from "./locales/ur/warehouse.json";
import departmentEN from "./locales/en/department.json";
import departmentAR from "./locales/ar/department.json";
import departmentUR from "./locales/ur/department.json";
import designationEN from "./locales/en/designation.json";
import designationAR from "./locales/ar/designation.json";
import designationUR from "./locales/ur/designation.json";
import financeEN from "./locales/en/finance.json";
import financeAR from "./locales/ar/finance.json";
import financeUR from "./locales/ur/finance.json";

const resources = {
  en: {
    translation: translationEN,
    admin: adminEN,
    merchant: merchantEN,
    asset: assetEN,
    employees: employeesEN,
    documents: documentsEN,
    product: productEN,
    production: productionEN,
    warehouse: warehouseEN,
    finance: financeEN,
    department: departmentEN,
    designation: designationEN,
  },
  ar: {
    translation: translationAR,
    admin: adminAR,
    merchant: merchantAR,
    asset: assetAR,
    employees: employeesAR,
    documents: documentsAR,
    product: productAR,
    production: productionAR,
    warehouse: warehouseAR,
    finance: financeAR,
    department: departmentAR,
    designation: designationAR,
  },
  ur: {
    translation: translationUR,
    admin: adminUR,
    merchant: merchantUR,
    asset: assetUR,
    employees: employeesUR,
    documents: documentsUR,
    product: productUR,
    production: productionUR,
    warehouse: warehouseUR,
    finance: financeUR,
    department: departmentUR,
    designation: designationUR,
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  ns: ["translation", "admin", "merchant", "asset", "employees", "documents", "product", "production", "warehouse", "finance", "department", "designation"],
  defaultNS: "translation",
  interpolation: { escapeValue: false },
  transSupportBasicHtmlNodes: true,
});

// Arabic and Urdu are right-to-left; keep <body dir> and <html lang> in step.
export const RTL_LANGUAGES = ["ar", "ur"];
i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
  if (document.body) document.body.dir = i18n.dir(lng);
});

export default i18n;
