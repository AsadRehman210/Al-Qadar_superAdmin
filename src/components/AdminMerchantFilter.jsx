import { useEffect, useState } from "react";
import SelectDropdown from "components/SelectDropdown";
import { FAKE_ADMINS } from "pages/AdminManagement/adminFakeData";
import { FAKE_MERCHANTS } from "pages/MerchantManagement/merchantFakeData";

const ALL_ADMINS_OPT = { id: "", title: "All Admins" };
const ALL_MERCHANTS_OPT = { id: "", title: "All Merchants" };

/**
 * Cascading Admin -> Merchant scope filter, reused on every list page.
 * Merchants with adminId === null are Super-Admin-direct and only ever show
 * under "All Admins" (a specific Admin never lists someone else's merchant).
 * Calls onChange({ adminId, merchantId }) — both null when cleared.
 */
export default function AdminMerchantFilter({ onChange, className }) {
  const [admin, setAdmin] = useState(ALL_ADMINS_OPT);
  const [merchant, setMerchant] = useState(ALL_MERCHANTS_OPT);

  const adminOpts = [ALL_ADMINS_OPT, ...FAKE_ADMINS.map((a) => ({ id: a.id, title: a.name }))];
  const merchantOpts = [
    ALL_MERCHANTS_OPT,
    ...FAKE_MERCHANTS.filter((m) => !admin?.id || m.adminId === admin.id).map((m) => ({ id: m.id, title: m.name })),
  ];

  useEffect(() => {
    if (merchant?.id) {
      const stillValid = FAKE_MERCHANTS.some((m) => m.id === merchant.id && (!admin?.id || m.adminId === admin.id));
      if (!stillValid) setMerchant(ALL_MERCHANTS_OPT);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [admin]);

  useEffect(() => {
    onChange?.({ adminId: admin?.id || null, merchantId: merchant?.id || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [admin, merchant]);

  return (
    <div className={`flex flex-wrap gap-3 ${className || ""}`}>
      <div className="min-w-[180px]">
        <SelectDropdown data={adminOpts} selected={admin} setSelected={setAdmin} hideClear classes="!h-[40px] !rounded-lg" />
      </div>
      <div className="min-w-[180px]">
        <SelectDropdown data={merchantOpts} selected={merchant} setSelected={setMerchant} hideClear classes="!h-[40px] !rounded-lg" />
      </div>
    </div>
  );
}
