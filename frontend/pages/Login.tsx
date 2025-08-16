import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Eye, EyeOff, Mail, Lock, AlertCircle, CheckCircle, Loader2, Shield } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useI18n } from "../hooks/useI18n";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { cn } from "@/lib/utils";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading } = useAuth();
  const { t, isRTL } = useI18n();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [showTwoFactor, setShowTwoFactor] = useState(false);

  // Check for success message from email verification or registration
  const successMessage = location.state?.message;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    if (showTwoFactor && !twoFactorCode) {
      setError("Please enter your 2FA verification code.");
      return;
    }

    try {
      await login(email, password, twoFactorCode);
    } catch (err) {
      if (err instanceof Error) {
        if (err.message.includes("2FA")) {
          setShowTwoFactor(true);
          setError("");
        } else {
          setError(err.message);
        }
      } else {
        setError("Invalid email or password. Please try again.");
      }
    }
  };

  return (
    <div className={cn("min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4", isRTL && "rtl")}>
      <div className="w-full max-w-md space-y-6">
        {/* Language Switcher */}
        <div className={cn("flex justify-end", isRTL && "justify-start")}>
          <LanguageSwitcher />
        </div>

        {/* Logo and Header */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
            <span className="text-white font-bold text-xl">AS</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">AdSellers</h1>
          <p className="text-gray-600 mt-2">AI-Powered Campaign Automation</p>
        </div>

        {/* Login Form */}
        <Card className="shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">{t("dashboard.welcome")}</CardTitle>
            <CardDescription className="text-center">
              Sign in to your account to continue
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {successMessage && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>{successMessage}</AlertDescription>
                </Alert>
              )}

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">{t("auth.email")}</Label>
                <div className="relative">
                  <Mail className={cn(
                    "absolute top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4",
                    isRTL ? "right-3" : "left-3"
                  )} />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={cn(isRTL ? "pr-10" : "pl-10")}
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">{t("auth.password")}</Label>
                <div className="relative">
                  <Lock className={cn(
                    "absolute top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4",
                    isRTL ? "right-3" : "left-3"
                  )} />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={cn(isRTL ? "pr-10 pl-10" : "pl-10 pr-10")}
                    required
                    disabled={isLoading}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "absolute top-0 h-full px-3 py-2 hover:bg-transparent",
                      isRTL ? "left-0" : "right-0"
                    )}
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </Button>
                </div>
              </div>

              {showTwoFactor && (
                <div className="space-y-2">
                  <Label htmlFor="twoFactorCode">2FA Verification Code</Label>
                  <div className="relative">
                    <Shield className={cn(
                      "absolute top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4",
                      isRTL ? "right-3" : "left-3"
                    )} />
                    <Input
                      id="twoFactorCode"
                      type="text"
                      placeholder="Enter 6-digit code"
                      value={twoFactorCode}
                      onChange={(e) => setTwoFactorCode(e.target.value)}
                      className={cn(isRTL ? "pr-10" : "pl-10")}
                      maxLength={6}
                      disabled={isLoading}
                    />
                  </div>
                </div>
              )}

              <div className={cn("flex items-center justify-between", isRTL && "flex-row-reverse")}>
                <div className={cn("flex items-center space-x-2", isRTL && "space-x-reverse")}>
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                    disabled={isLoading}
                  />
                  <Label htmlFor="remember" className="text-sm">
                    {t("auth.rememberMe")}
                  </Label>
                </div>
                <Link
                  to="/forgot-password"
                  className="text-sm text-blue-600 hover:text-blue-500"
                >
                  {t("auth.forgotPassword")}
                </Link>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className={cn("h-4 w-4 animate-spin", isRTL ? "ml-2" : "mr-2")} />
                    Signing in...
                  </>
                ) : (
                  t("auth.signIn")
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                {t("auth.dontHaveAccount")}{" "}
                <Link to="/register" className="text-blue-600 hover:text-blue-500 font-medium">
                  {t("auth.register")}
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Demo Accounts */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-sm text-blue-900">Demo Accounts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-xs text-blue-700">
              <p><strong>Super Admin:</strong> superadmin@adsellers.com</p>
              <p><strong>Admin:</strong> admin@adsellers.com</p>
              <p><strong>Agency:</strong> agency@example.com</p>
              <p><strong>Media Buyer:</strong> buyer@example.com</p>
              <p><strong>Support:</strong> support@adsellers.com</p>
              <p className="mt-2"><strong>Password:</strong> demo123</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
