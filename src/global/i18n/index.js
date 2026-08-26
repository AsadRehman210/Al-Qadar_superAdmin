import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import translationEN from "./locales/en.json";
import translationAR from "./locales/ar.json";
import adminEN from "./locales/en/admin.json";
import adminAR from "./locales/ar/admin.json";
import merchantEN from "./locales/en/merchant.json";
import merchantAR from "./locales/ar/merchant.json";
import assetEN from "./locales/en/asset.json";
import assetAR from "./locales/ar/asset.json";
import employeesEN from "./locales/en/employees.json";
import employeesAR from "./locales/ar/employees.json";
import documentsEN from "./locales/en/documents.json";
import documentsAR from "./locales/ar/documents.json";
import productEN from "./locales/en/product.json";
import productAR from "./locales/ar/product.json";
import productionEN from "./locales/en/production.json";
import productionAR from "./locales/ar/production.json";
import warehouseEN from "./locales/en/warehouse.json";
import warehouseAR from "./locales/ar/warehouse.json";
import departmentEN from "./locales/en/department.json";
import departmentAR from "./locales/ar/department.json";
import designationEN from "./locales/en/designation.json";
import designationAR from "./locales/ar/designation.json";
import financeEN from "./locales/en/finance.json";
import financeAR from "./locales/ar/finance.json";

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

export default i18n;
