import Button from "components/Button";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { showStatus, loginErp, setStatus } from "store/slices/authSlice";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import FormInput from "components/FormInput";
import "./Login.css";

const Login = () => {
  const { t } = useTranslation();
  const [loginError, setLoginError] = useState("");
  const status = useSelector(showStatus);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isValid },
  } = useForm({ mode: "onChange" });

  const handleLogin = async (field) => {
    setLoginError("");
    try {
      await dispatch(loginErp(field)).unwrap();
      toast.success(t("auth_login_success", { defaultValue: "Login successful." }));
      navigate("/dashboard");
    } catch (err) {
      const msg = typeof err === "string" ? err : err?.message || t("auth_login_failed", { defaultValue: "Login failed" });
      setLoginError(msg);
      toast.error(msg);
    } finally {
      dispatch(setStatus(false));
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg">
        <div className="login-shape login-shape-1" />
        <div className="login-shape login-shape-2" />
        <div className="login-shape login-shape-3" />
        <div className="login-grid" />
      </div>

      <div className="login-content">
        <div className="login-card">
          <div className="login-card-glow" />
          <div className="login-header">
            <div className="login-logo">
              <span className="login-logo-icon">AQ</span>
              <span className="login-logo-text">Al-Qadar</span>
            </div>
            <p className="login-subtitle">{t("auth_sa_portal", { defaultValue: "Super Admin Portal" })}</p>
          </div>

          <form onSubmit={handleSubmit(handleLogin)} className="login-form">
            {loginError && <div className="login-error">{loginError}</div>}
            <FormInput
              label={t("email")}
              placeholder="superadmin@alqadar.com"
              type="email"
              name="email"
              errors={errors}
              register={register}
              required={t("auth_enter_email", { defaultValue: "Enter your email" })}
              labelClass="!text-white"
              inputClass="!bg-white/10 !border-white/20 !text-white placeholder:!text-white/50 focus:!border-teal-400"
            />
            <FormInput
              label={t("password")}
              placeholder={t("auth_enter_password", { defaultValue: "Enter your password" })}
              type="password"
              name="password"
              errors={errors}
              register={register}
              required={t("enter_password")}
              skipPasswordStrength
              getValues={getValues}
              labelClass="!text-white"
              inputClass="!bg-white/10 !border-white/20 !text-white placeholder:!text-white/50 focus:!border-teal-400"
            />
            <div className="login-options">
              <Link to="/forget-password" className="login-forgot-link">
                {t("forgot_password?")}
              </Link>
            </div>
            <Button
              type="submit"
              title={t("auth_sign_in", { defaultValue: "Sign In" })}
              btn="primary"
              loading={status}
              disabled={status || !isValid}
              className="login-theme-btn !w-full !h-[52px] border-none"
            />
          </form>

          <p className="login-footer">
            {t("auth_sa_only", { defaultValue: "Only Super Admin accounts can access this portal." })}
          </p>
        </div>

        <div className="login-welcome">
          <h1>{t("auth_sa_welcome", { defaultValue: "Run the whole platform" })}</h1>
          <p>
            {t("auth_sa_welcome_text", { defaultValue: "Create and manage every Admin and Merchant on Al-Qadar from one place, with full oversight and control." })}
          </p>
          <ul className="login-features">
            <li>{t("auth_sa_feature_admins", { defaultValue: "Admin account management" })}</li>
            <li>{t("auth_sa_feature_merchants", { defaultValue: "Merchant onboarding & billing" })}</li>
            <li>{t("auth_sa_feature_oversight", { defaultValue: "Platform-wide oversight" })}</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Login;
