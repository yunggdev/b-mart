import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { postRegist } from "../utils/api";


function Register() {
  const { t } = useTranslation();
  const navigate = useNavigate()

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    password_confirmation: "",
  });

  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrors({});
    setSuccess("");

    try {
      const response = await postRegist(form)
      const data = await response.data;

      if (!response.ok) {
        setErrors(data);
        return;
      }

      setSuccess(t("auth.regSuccess"));

      setForm({
        username: "",
        email: "",
        password: "",
        password_confirmation: "",
      });

    } catch (error) {
      console.error(error);

      setErrors({
        general: t("auth.serverError"),
      });
    }
  }

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="regist-tittle">
          <div>{t("auth.register")}</div>

          {success && (
            <p>{success}</p>
          )}

          {errors.general && (
            <p>{errors.general}</p>
          )}
        </div>

        <form className="register-form" onSubmit={handleSubmit}>
          <div className="field-group">
            <div className="outlined-input-wrap">
              <label htmlFor="register-username">{t("auth.username")}</label>
              <input
                id="register-username"
                className="input"
                type="text"
                name="username"
                placeholder=" "
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
              />
            </div>

            {errors.username && (
              <p className="field-error">{errors.username[0]}</p>
            )}
          </div>

          <div className="field-group">
            <div className="outlined-input-wrap">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                className="input"
                type="email"
                name="email"
                placeholder=" "
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
              />
            </div>

            {/* {errors.email ? (
              <p className="field-error">{errors.email[0]}</p>
            ) : (
              <span className="field-hint">Contoh: nama@email.com</span>
            )} */}
          </div>

          <div className="field-group">
            <div className="outlined-input-wrap">
              <label htmlFor="register-password">{t("auth.password")}</label>
              <input
                id="register-password"
                className="input"
                type="password"
                name="password"
                placeholder=" "
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            {errors.password && (
              <p className="field-error">{errors.password[0]}</p>
            )}
          </div>

          <div className="field-group">
            <div className="outlined-input-wrap">
              <label htmlFor="register-password-confirm">{t("auth.confirmPassword")}</label>
              <input
                id="register-password-confirm"
                className="input"
                type="password"
                name="password_confirmation"
                placeholder=" "
                value={form.password_confirmation}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            {errors.password_confirmation && (
              <p className="field-error">
                {errors.password_confirmation[0]}
              </p>
            )}
          </div>
          <button type="submit" className="register-btn">{t("auth.register")}</button>
        </form>

        <p className="login-text">
          {t("auth.alreadyHaveAccount")} <Link to="/login/">{t("auth.login")}</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
