import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { showUserData } from "store/slices/uniqueSlice";
import Error from "images/icons/error.png";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { parsePhoneNumberFromString, getCountryCallingCode } from "libphonenumber-js";
import "./index.css";
import { t } from "i18next";

export default function PhoneNumberInput({
  country,
  name,
  register,
  required,
  errors,
  label,
  labelClass,
  setValue,
  disabled,
  readonly,
  defPhone,
  inputClass,
  trigger,
  isReset,
  // Controlled mode (no react-hook-form): `value` in, `onChange(phone)` out,
  // `error` shown under the field. Used when `register` is not passed.
  value,
  onChange,
  error,
}) {
  const [code, setCode] = useState("");
  // Default country = this tenant's country (session tenant.countryCode, set
  // from Settings > Company), unless the caller passes one. Saudi Arabia
  // when the tenant has no country yet.
  const tenantCountry = useSelector(showUserData)?.tenant?.countryCode;
  const defaultCountry = (country || tenantCountry || "sa").toLowerCase();
  const controlled = !register;
  const emit = (v) => {
    if (setValue && name) setValue(name, v, { shouldValidate: true });
    if (trigger && name) trigger(name);
    onChange?.(v);
  };
  const initialPhone = controlled ? value : defPhone;

  // When the caller switches the country (e.g. the form's Country picker), the
  // flag/dial code follows it. A number typed for the old country no longer
  // fits, so it is cleared.
  const prevCountry = useRef(country);
  useEffect(() => {
    if (prevCountry.current === country) return;
    prevCountry.current = country;
    if (!country) return;
    let dial = "";
    try {
      dial = `+${getCountryCallingCode(String(country).toUpperCase())}`;
    } catch {
      // unknown country code: fall back to an empty field
    }
    setCode(dial);
    emit("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country]);

  // Add this effect to sync with defPhone changes
  useEffect(() => {
    if (initialPhone) {
      const formattedPhone = initialPhone.startsWith("+")
        ? initialPhone
        : `+${initialPhone}`;
      setCode((cur) => (cur === formattedPhone ? cur : formattedPhone));
      if (!controlled && setValue) setValue(name, formattedPhone, { shouldValidate: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPhone, name, setValue, isReset]);

  useEffect(() => {
    if (isReset) {
      setCode("");
    }
  }, [isReset]);

  const changePhone = (phone) => {
    if (!phone) {
      setCode("");
      emit("");
      return;
    }

    const formattedPhone = phone.startsWith("+") ? phone : `+${phone}`;
    const parsedNumber = parsePhoneNumberFromString(formattedPhone);

    if (parsedNumber?.isValid()) {
      setCode(formattedPhone);
      emit(formattedPhone);
    } else {
      emit("");
      setCode(formattedPhone);
    }
  };

  const getErrorMessage = () => {
    if (!name) return null;
    const nameParts = name.split(/[[\].]+/).filter(Boolean);
    let error = errors;
    for (const part of nameParts) {
      error = error?.[part];
      if (!error) break;
    }
    return error?.message;
  };

  const errorMessage = error || getErrorMessage();

  return (
    <div>
      {label && (
        <label
          className={`text-sm text-linkText font-medium leading-6 mb-1 block ${
            labelClass || ""
          }`}
        >
          {label} {required && <span className="text-[#EC1212]">*</span>}
        </label>
      )}

      {/* Hidden input for RHF control */}
      {register && (
      <input
        type="hidden"
        {...register(name, {
          required: required ? t("phone_number_required") : false,
        })}
        value={code || ""}
      />
      )}

      <div
        dir="ltr"
        className={`flex items-stretch h-10 rounded-md transition duration-300 ${inputClass} border ${
          errorMessage ? "border-red" : "border-[#E0E5F2]"
        } hover:border-primary focus:border-primary`}
      >
        <div className="grow">
          <PhoneInput
            country={defaultCountry}
            value={code}
            onChange={changePhone}
            inputProps={{
              name: "phone",
              disabled,
              readOnly: readonly,
            }}
            enableSearch
          />
        </div>
      </div>

      {errorMessage && (
        <p className="text-red text-xs flex items-center gap-2 mt-1 font-medium">
          <img src={Error} alt="Error" />
          {errorMessage}
        </p>
      )}
    </div>
  );
}
