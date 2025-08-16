import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Mail, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useI18n } from "../hooks/useI18n";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { cn } from "@/lib/utils";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const { forgotPassword, isLoading } = useAuth();
  const { t, isRTL } = useI18n();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      await forgotPassword(email);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reset email. Please try again.");
    }
  };

  if (success) {
    return (
      <div className={cn("min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4", isRTL && "rtl")}>
        <Card className="w-full max-w-md shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 bg-green-600 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
            <CardTitle className="text-2xl text-green-900">{t("auth.checkEmail")}</CardTitle>
            <CardDescription>
              We've sent a password reset link to <strong>{email}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Mail className="h-4 w-4" />
              <AlertDescription>
                If an account with this email exists, you'll receive a password reset link within a few minutes. 
                The link will expire in 1 hour for security reasons.
              </AlertDescription>
            </Alert>
            
            <div className="text-sm text-gray-600 text-center">
              <p>Didn't receive the email? Check your spam folder or</p>
              <Button
                variant="link"
                className="p-0 h-auto text-blue-600"
                onClick={() => setSuccess(false)}
              >
                try again
              </Button>
            </div>
            <Button asChild className="w-full">
              <Link to="/login">
                <ArrowLeft className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
                {t("auth.backToLogin")}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
        </div>

        {/* Forgot Password Form */}
        <Card className="shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Forgot your password?</CardTitle>
            <CardDescription className="text-center">
              Enter your email address and we'll send you a link to reset your password.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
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

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className={cn("h-4 w-4 animate-spin", isRTL ? "ml-2" : "mr-2")} />
                    Sending...
                  </>
                ) : (
                  t("auth.sendResetLink")
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Link
                to="/login"
                className={cn("inline-flex items-center text-sm text-blue-600 hover:text-blue-500", isRTL && "flex-row-reverse")}
              >
                <ArrowLeft className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
                {t("auth.backToLogin")}
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Security Notice */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="text-xs text-blue-700">
              <p className="font-medium mb-1">Security Notice:</p>
              <p>For your security, password reset links expire after 1 hour. If you don't receive an email, please check your spam folder or contact support.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
