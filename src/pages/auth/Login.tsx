import { useState } from "react";
import { FiBookOpen, FiMail, FiLock } from "react-icons/fi";
import InputField from "../../components/inputs/InputField";
import { useSchoolStore } from "../../store/useSchoolStore";
import { toast } from "react-toastify";
import { supabase } from "../../lib/supabase";
import {
  validateLogin,
  type LoginFormErrors,
} from "../../lib/utils/validateLogin";
import { useNavigate } from "react-router";

const Login = () => {
  const { login } = useSchoolStore();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate();

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validation
    const validationErrors = validateLogin(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      // 1. Login through Supabase Auth
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

      if (authError) {
        toast.error("Invalid credentials");
        return;
      }

      if (!authData.user) {
        toast.error("User not found");
        return;
      }

      // 2. Get user's profile from public.users
      const { data: foundUser, error: userError } = await supabase
        .from("users")
        .select("*")
        .eq("id", authData.user.id)
        .single();

      if (userError || !foundUser) {
        toast.error("User profile not found");
        return;
      }

      // 3. Store user in Zustand
      login(foundUser);

      toast.success("Login successful");

      //  Navigation already in ProtectedRoute.tsx, so no need to navigate here
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-[#071c1a] px-4">
      {/* Background decorations */}
      <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl" />

      <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-orange-500/20 blur-3xl" />

      <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/10 blur-3xl" />

      {/* Main card */}
      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        {/* Left section */}
        <div className="relative hidden overflow-hidden bg-linear-to-br from-teal-700 via-teal-600 to-emerald-600 p-10 text-white md:flex md:flex-col md:justify-between">
          {/* Decorative circles */}
          <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full border-40 border-white/10" />

          <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full border-50 border-white/10" />

          <div className="relative z-10">
            {/* Logo */}
            <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 shadow-lg backdrop-blur">
              <FiBookOpen size={28} />
            </div>

            <h1 className="text-4xl font-bold leading-tight">
              Welcome to
              <br />
              School
              <br />
              Management
              <br />
              System
            </h1>

            <p className="mt-5 max-w-md leading-7 text-teal-50">
              A simple and powerful platform to manage students, teachers,
              classes, attendance and academic performance.
            </p>
          </div>

          {/* Bottom card */}
          <div className="relative z-10 rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-400 text-white">
                <FiBookOpen size={19} />
              </div>

              <div>
                <p className="font-semibold">Everything in one place</p>

                <p className="text-sm text-teal-100">Learn. Manage. Grow.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right section */}
        <div className="p-7 sm:p-10 lg:p-12">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-3 md:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-linear-to-br from-teal-600 to-emerald-600 text-white">
              <FiBookOpen size={22} />
            </div>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <p className="mb-2 text-sm font-semibold text-teal-600">
              SCHOOL MANAGEMENT SYSTEM
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Sign in to continue to your account
            </p>
          </div>

          {/* Form UI */}
          <form onSubmit={handleSubmit} className="space-y-5 ">
            {/* Email */}
            <InputField
              label="Email address"
              type="email"
              placeholder="you@gmail.com"
              value={formData.email}
              setFormData={setFormData}
              name="email"
              style="pl-11"
              icon={FiMail}
              error={errors.email}
            />

            {/* Password */}
            <div className="mb-1 flex items-center justify-end">
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-teal-600 hover:text-teal-700"
              >
                Forgot password?
              </button>
            </div>

            <div className="relative">
              <InputField
                label="Password"
                type={"password"}
                placeholder="Enter your password"
                value={formData.password}
                setFormData={setFormData}
                name="password"
                style="pl-11"
                icon={FiLock}
                error={errors.password}
                setShowPassword={setShowPassword}
                showPassword={showPassword}
                showPasswordToggle
              />
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />

              <label htmlFor="remember" className="text-sm text-slate-500">
                Remember me
              </label>
            </div>

            {/* Submit */}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-teal-600 to-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-teal-700 hover:to-emerald-700  hover:scale-105 active:scale-95"
            >
              {loading && (
                <span className="loading loading-spinner  loading-sm "></span>
              )}
              Sign In
            </button>
          </form>

          {/* Divider */}
          <div className="mt-5 mb-3 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />

            <span className="text-xs font-medium text-slate-400">
              NEW HERE?
            </span>

            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* Register */}
          <div className="flex items-center justify-center gap-2">
            <p className="text-center text-sm text-slate-500">
              Don't have an account?
            </p>
            <button
              onClick={() => navigate("/register")}
              className="font-bold cursor-pointer text-teal-600 transition-all duration-300  hover:scale-105 active:scale-95"
            >
              Create an account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
