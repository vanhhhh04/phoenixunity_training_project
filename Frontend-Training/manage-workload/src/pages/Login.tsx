import { useState, FormEvent, ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getProfileUser, loginApi } from "../api/auth.api";
import { setCurrentUser } from "../utils/storage";

const extractToken = (payload: any, key: "access" | "refresh") => {
  if (!payload) return "";
  return (
    payload?.[key] ||
    payload?.[`${key}_token`] ||
    payload?.user?.[key] ||
    payload?.user?.[`${key}_token`] ||
    ""
  );
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await loginApi({
        user: {
          username: form.username.trim(),
          password: form.password,
        },
      });

      const accessToken = extractToken(response.data, "access");
      const refreshToken = extractToken(response.data, "refresh");

      if (!accessToken || !refreshToken) {
        throw new Error("Missing auth token");
      }

      login(accessToken, refreshToken);

      try {
        const profileResponse = await getProfileUser();
        setCurrentUser(profileResponse.data);
      } catch {
        const fallbackUser = response.data?.user ?? response.data;
        if (fallbackUser) {
          setCurrentUser(fallbackUser);
        }
      }

      navigate("/dashboard");
    } catch {
      setError("Sai tài khoản hoặc mật khẩu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] flex flex-col items-center justify-center px-4 py-12 text-[#111827]">
      <div className="mb-6 flex items-center gap-3">
        <div className="h-11 w-11 rounded-[14px] bg-[#6366f1] text-white grid place-items-center shadow-[0_10px_24px_rgba(99,102,241,0.25)]">
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <rect x="4" y="4" width="16" height="16" rx="4" />
            <path d="M8 12l2.5 2.5L16 9" />
          </svg>
        </div>
        <span className="text-[22px] font-bold text-[#0f172a]">TaskFlow</span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="
          w-full max-w-[440px]
          bg-white
          rounded-2xl
          border border-[#eaecf0]
          shadow-[0_16px_32px_rgba(15,23,42,0.06)]
          px-[22px] pt-6 pb-5
          flex flex-col gap-4
        "
      >
        <div className="text-center">
          <h2 className="text-[22px] font-bold text-[#0f172a]">Đăng nhập</h2>
          <p className="mt-1 text-sm text-[#6b7280]">
            Nhập thông tin đăng nhập để truy cập hệ thống
          </p>
        </div>

        <label className="flex flex-col gap-2 text-sm font-medium text-[#111827]">
          Email hoặc username
          <input
            name="username"
            type="text"
            placeholder="admin@company.com"
            onChange={handleChange}
            className="
              w-full
              rounded-xl
              border border-[#d9dee7]
              bg-[#fff9c2]
              px-4 py-3
              text-sm text-[#111827]
              placeholder:text-[#9ca3af]
              transition
              focus:outline-none
              focus:border-[#6b6ffb]
              focus:ring-2 focus:ring-[#6b6ffb]/30
            "
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-[#111827]">
          Mật khẩu
          <div className="relative">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              onChange={handleChange}
              className="
                w-full
                rounded-xl
                border border-[#d9dee7]
                bg-[#fff9c2]
                px-4 py-3 pr-12
                text-sm text-[#111827]
                placeholder:text-[#9ca3af]
                transition
                focus:outline-none
                focus:border-[#6b6ffb]
                focus:ring-2 focus:ring-[#6b6ffb]/30
              "
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#111827]"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          </div>
        </label>

        {error && (
          <p className="rounded-xl bg-[#fee2e2] px-4 py-2 text-center text-sm text-[#b91c1c]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`
            mt-1
            w-full
            rounded-xl
            bg-[#6366f1]
            py-3
            text-sm font-semibold text-white
            transition
            hover:bg-[#5b5fe8]
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        >
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>

        <div className="pt-4 text-center">
          <p className="text-sm text-[#6b7280]">
            Sử dụng tài khoản được cấp để đăng nhập vào hệ thống
          </p>
        </div>
      </form>
    </div>
  );
}
