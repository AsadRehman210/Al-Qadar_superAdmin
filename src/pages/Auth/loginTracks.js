import { BookOpen, Building2, CalendarClock, ShieldCheck, Store } from "lucide-react";

/** How the platform is set up, shown on the sign-in page. */
const loginTracks = (t) => [
  {
    id: "platform",
    label: "",
    steps: [
      { icon: Building2, title: t("lf_admin_t"), text: t("lf_admin_d"), effect: t("lf_admin_e") },
      { icon: Store, title: t("lf_merchant_t"), text: t("lf_merchant_d"), effect: t("lf_merchant_e") },
      { icon: CalendarClock, title: t("lf_access_t"), text: t("lf_access_d"), effect: t("lf_access_e") },
      { icon: ShieldCheck, title: t("lf_roles_t"), text: t("lf_roles_d"), effect: t("lf_roles_e") },
      { icon: BookOpen, title: t("lf_platform_t"), text: t("lf_platform_d"), effect: t("lf_platform_e") },
    ],
  },
];

export default loginTracks;
