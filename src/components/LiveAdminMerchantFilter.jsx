import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import SelectDropdown from "components/SelectDropdown";
import { erpUrls } from "global/config";
import { DROPDOWN_PAGE_LIMIT } from "global/constant";
import { erpGet, buildQuery } from "api/erpClient";
import { fetchAdminsForPicker, showAdminPickerOptions } from "store/slices/merchantSlice";

const ALL_ADMINS_OPT = { id: "", title: "All Admins" };
const ALL_MERCHANTS_OPT = { id: "", title: "All Merchants" };

/**
 * Cascading Admin -> Merchant scope filter backed by the REAL backend (admins
 * from /api/admin, merchants from /api/merchant). Unlike the legacy
 * AdminMerchantFilter (fake admin/merchant ids), the ids emitted here are real
 * ObjectIds, so they can be sent straight to list endpoints as
 * `adminId` / `merchantId` query params.
 * Calls onChange({ adminId, merchantId }) — both null when cleared.
 */
export default function LiveAdminMerchantFilter({ onChange, className }) {
  const dispatch = useDispatch();
  const admins = useSelector(showAdminPickerOptions);
  const [admin, setAdmin] = useState(ALL_ADMINS_OPT);
  const [merchant, setMerchant] = useState(ALL_MERCHANTS_OPT);
  const [merchants, setMerchants] = useState([]);
  const isFirstRender = useRef(true);

  useEffect(() => {
    dispatch(fetchAdminsForPicker());
  }, [dispatch]);

  // Merchant options follow the selected admin (all merchants when none).
  useEffect(() => {
    let cancelled = false;
    const query = buildQuery({
      page: 1,
      limit: DROPDOWN_PAGE_LIMIT * 5,
      adminId: admin?.id || undefined,
    });
    erpGet(`${erpUrls.merchants}?${query}`).then((res) => {
      if (cancelled) return;
      setMerchants(res?.success && Array.isArray(res.result) ? res.result : []);
    });
    return () => {
      cancelled = true;
    };
  }, [admin]);

  useEffect(() => {
    if (merchant?.id && !merchants.some((m) => m.id === merchant.id)) {
      setMerchant(ALL_MERCHANTS_OPT);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [merchants]);

  useEffect(() => {
    // Parents start from an empty scope, so the initial mount needs no emit.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    onChange?.({ adminId: admin?.id || null, merchantId: merchant?.id || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [admin, merchant]);

  const adminOpts = [ALL_ADMINS_OPT, ...admins.map((a) => ({ id: a.id, title: a.name }))];
  const merchantOpts = [ALL_MERCHANTS_OPT, ...merchants.map((m) => ({ id: m.id, title: m.name }))];

  return (
    <div className={`flex flex-wrap gap-3 ${className || ""}`}>
      <div className="min-w-[180px]">
        <SelectDropdown
          data={adminOpts}
          selected={admin}
          setSelected={(v) => setAdmin(v?.id !== undefined ? v : ALL_ADMINS_OPT)}
          hideClear
          classes="!h-[40px] !rounded-lg"
        />
      </div>
      <div className="min-w-[180px]">
        <SelectDropdown
          data={merchantOpts}
          selected={merchant}
          setSelected={(v) => setMerchant(v?.id !== undefined ? v : ALL_MERCHANTS_OPT)}
          hideClear
          classes="!h-[40px] !rounded-lg"
        />
      </div>
    </div>
  );
}
