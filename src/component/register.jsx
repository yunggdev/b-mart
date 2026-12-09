import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useState, useRef, useEffect } from "react";
import { Modal } from "antd";
import { CheckCircleFilled } from "@ant-design/icons";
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
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const modalTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (modalTimeoutRef.current) {
        clearTimeout(modalTimeoutRef.current);
      }
    };
  }, []);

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
      const response = await postRegist(form);
      console.log(response)
      const data = response.data;

      if (response.status !== 201) {
        setErrors(data);
        return;
      }

      setForm({
        username: "",
        email: "",
        password: "",
        password_confirmation: "",
      });


      setIsSuccessModalOpen(true);

      if (modalTimeoutRef.current) {
        clearTimeout(modalTimeoutRef.current);
      }

      modalTimeoutRef.current = setTimeout(() => {
        setIsSuccessModalOpen(false);
        navigate("/login");
      }, 800);



    } catch (error) {
      console.log("Error response:", error.response?.data);

      const data = error.response?.data;

      if (data) {
        setErrors(data);
      } else {
        setErrors({
          general: t("auth.serverError"),
        });
      }
    }
  };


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

      <Modal
        open={isSuccessModalOpen}
        closable={false}
        footer={null}
        mask={false}
        centered={false}
        width={400}
        style={{ top: 0, paddingBottom: 0, margin: 0 }}
        className="regist-success-modal"
        wrapClassName="regist-success-modal-wrap"
        transitionName="regist-top-slide"
        getContainer={false}
        maskTransitionName=""
        onCancel={() => setIsSuccessModalOpen(false)}
      >
        <div className="regist-success-modal-body">
          <CheckCircleFilled className="regist-success-modal-icon" />
          <div className="regist-success-modal-text">
            <h4>Registrasi Berhasil!</h4>
            <p>Akun Anda berhasil dibuat. Silakan login.</p>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default Register;
