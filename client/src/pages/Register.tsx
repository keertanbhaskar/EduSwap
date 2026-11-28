import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { HiEye, HiEyeOff, HiLightBulb, HiShieldCheck } from "react-icons/hi";
import api from "../api/axios";
import { useAppDispatch } from "../store/hooks";
import { setCredentials } from "../store/authSlice";

const schema = z.object({
  name: z.string().min(2, "Name is too short"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
});
type FormData = z.infer<typeof schema>;

export default function Register() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const onSubmit = async (data: FormData) => {
    if (!agreedToTerms) {
      setServerError("Please agree to the Terms of Service and Privacy Policy");
      return;
    }
    setServerError("");
    setIsLoading(true);
    try {
      const res = await api.post("/auth/register", data);
      dispatch(setCredentials({ user: res.data.user, accessToken: res.data.accessToken }));
      navigate("/dashboard");
    } catch (err: any) {
      console.error("Registration error", err);
      setServerError(
        err?.response?.data?.message || err?.message || "Registration failed"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-tomato/20 via-offwhite to-sage/10 flex items-center justify-center p-4">
      {/* Floating Card */}
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex" style={{ maxHeight: '600px' }}>
        {/* Left Side - Form */}
        <div className="w-full lg:w-1/2 p-8 flex flex-col justify-center overflow-y-auto">
          {/* Logo */}
          <Link to="/" className="inline-block mb-6">
            <h1 className="font-display text-xl font-bold">
              Edu<span className="text-tomato">Swap</span>
            </h1>
          </Link>

          {/* Form Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-ink mb-1">Create account</h2>
            <p className="text-ink/60 text-xs">Start your skill exchange journey today</p>
          </div>

          {/* Error Message */}
          {serverError && (
            <div className="mb-4 p-2.5 rounded-lg bg-tomato/10 border border-tomato/20">
              <p className="text-xs text-tomato">{serverError}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            {/* Name */}
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Full name</label>
              <input
                {...register("name")}
                type="text"
                placeholder="John Doe"
                className="w-full px-3 py-2.5 bg-gray-50 border border-transparent rounded-lg focus:outline-none focus:bg-white focus:border-sage focus:ring-2 focus:ring-sage/20 transition-all text-ink placeholder:text-ink/40 text-sm"
              />
              {errors.name && (
                <p className="text-xs text-tomato mt-1">{errors.name.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Email address</label>
              <input
                {...register("email")}
                type="email"
                placeholder="you@example.com"
                className="w-full px-3 py-2.5 bg-gray-50 border border-transparent rounded-lg focus:outline-none focus:bg-white focus:border-sage focus:ring-2 focus:ring-sage/20 transition-all text-ink placeholder:text-ink/40 text-sm"
              />
              {errors.email && (
                <p className="text-xs text-tomato mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Password</label>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 bg-gray-50 border border-transparent rounded-lg focus:outline-none focus:bg-white focus:border-sage focus:ring-2 focus:ring-sage/20 transition-all text-ink placeholder:text-ink/40 pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink transition-colors"
                >
                  {showPassword ? <HiEyeOff className="w-4 h-4" /> : <HiEye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-tomato mt-1">{errors.password.message}</p>
              )}
              <p className="text-xs text-ink/50 mt-1">Must be at least 8 characters</p>
            </div>

            {/* Terms Checkbox */}
            <div className="pt-1">
              <label className="flex items-start gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-ink/30 text-sage focus:ring-sage/20 mt-0.5"
                />
                <span className="text-xs text-ink/70">
                  I agree to the{" "}
                  <Link to="/terms" className="text-sage hover:text-sage/80 font-medium">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link to="/privacy" className="text-sage hover:text-sage/80 font-medium">
                    Privacy Policy
                  </Link>
                </span>
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-sage text-white py-2.5 rounded-lg font-semibold hover:bg-sage/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm mt-4"
            >
              {isLoading ? "Creating account..." : "Create account"}
            </button>

            {/* Divider */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-ink/10" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-2 text-ink/50">or</span>
              </div>
            </div>

            {/* Google OAuth */}
            <button
              type="button"
              className="w-full bg-white border border-ink/20 text-ink py-2.5 rounded-lg font-medium hover:bg-gray-50 transition-all flex items-center justify-center gap-2 text-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign up with Google
            </button>
          </form>

          {/* Login Link */}
          <p className="text-center text-xs text-ink/60 mt-4">
            Already have an account?{" "}
            <Link to="/login" className="text-sage font-semibold hover:text-sage/80">
              Sign in
            </Link>
          </p>
        </div>

        {/* Right Side - Illustration */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-tomato to-tomato/90 items-center justify-center p-8 relative overflow-hidden">
          {/* Decorative Grid */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-1/4 left-0 right-0 h-px bg-white/30" />
            <div className="absolute top-1/2 left-0 right-0 h-px bg-white/30" />
            <div className="absolute top-3/4 left-0 right-0 h-px bg-white/30" />
            <div className="absolute left-1/4 top-0 bottom-0 w-px bg-white/30" />
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/30" />
            <div className="absolute left-3/4 top-0 bottom-0 w-px bg-white/30" />
          </div>

          {/* Decorative Shapes */}
          <div className="absolute top-12 right-12 w-20 h-20 border-2 border-white/20 rounded-3xl rotate-12" />
          <div className="absolute bottom-16 left-12 w-16 h-16 border-2 border-white/20 rounded-full" />
          
          {/* Main Content */}
          <div className="relative z-10 text-center">
            {/* Skill Exchange Illustration */}
            <div className="mb-6">
              <div className="relative inline-block">
                <div className="flex items-center justify-center gap-5 mb-5">
                  {/* Person 1 */}
                  <div className="flex flex-col items-center">
                    <div className="w-14 h-14 bg-ink rounded-full mb-2" />
                    <div className="w-10 h-10 bg-sage/30 backdrop-blur-sm rounded-xl flex items-center justify-center">
                      <HiLightBulb className="w-5 h-5 text-white" />
                    </div>
                  </div>

                  {/* Exchange Arrows */}
                  <div className="flex flex-col items-center gap-0.5 text-white text-lg">
                    <span>→</span>
                    <span>←</span>
                  </div>

                  {/* Person 2 */}
                  <div className="flex flex-col items-center">
                    <div className="w-14 h-14 bg-white rounded-full mb-2" />
                    <div className="w-10 h-10 bg-sage/30 backdrop-blur-sm rounded-xl flex items-center justify-center">
                      <HiShieldCheck className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </div>

                {/* AI Badge */}
                <div className="inline-block px-4 py-2 bg-white rounded-full shadow-xl">
                  <span className="text-xs font-bold text-tomato">AI-Powered Matching</span>
                </div>
              </div>
            </div>
            
            <h3 className="text-2xl font-bold text-white mb-2">
              Join 2,400+ Learners
            </h3>
            <p className="text-white/90 text-sm leading-relaxed max-w-xs mx-auto mb-6">
              Exchange skills with verified mentors in a collaborative community
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">95%</div>
                <div className="text-xs text-white/80">Success Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">10k+</div>
                <div className="text-xs text-white/80">Sessions</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">50+</div>
                <div className="text-xs text-white/80">Skills</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
