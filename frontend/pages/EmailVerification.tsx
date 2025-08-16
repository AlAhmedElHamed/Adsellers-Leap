import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, AlertCircle, Mail, Loader2, ArrowLeft } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useI18n } from "../hooks/useI18n";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { cn } from "@/lib/utils";

export default function EmailVerification() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<"verifying" | "success" | "error" | "expired">("verifying");
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const { verifyEmail, resendVerification } = useAuth();
  const { t, isRTL } = useI18n();

  const token = searchParams.get("token");
  const email = searchParams.get("email");

  useEffect(() => {
    if (token) {
      handleVerifyEmail(token);
    } else {
      setStatus("error");
    }
  }, [token]);

  const handleVerifyEmail = async (verificationToken: string) => {
    try {
      await verifyEmail(verificationToken);
      setStatus("success");
      // Redirect to login after successful verification
      setTimeout(() => {
        navigate("/login", { 
          state: { message: t("auth.emailVerified") + " You can now log in." }
        });
      }, 3000);
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes("expired")) {
          setStatus("expired");
        } else {
          setStatus("error");
        }
      } else {
        setStatus("error");
      }
    }
  };

  const handleResendVerification = async () => {
    if (!email) return;
    
    setIsResending(true);
    try {
      await resendVerification(email);
      setResendSuccess(true);
    } catch (error) {
      // Handle error
    } finally {
      setIsResending(false);
    }
  };

  const renderContent = () => {
    switch (status) {
      case "verifying":
        return (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto h-12 w-12 bg-blue-600 rounded-full flex items-center justify-center mb-4">
                <Loader2 className="h-6 w-6 text-white animate-spin" />
              </div>
              <CardTitle className="text-2xl text-blue-900">Verifying your email</CardTitle>
              <CardDescription>
                Please wait while we verify your email address...
              </CardDescription>
            </CardHeader>
          </>
        );

      case "success":
        return (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto h-12 w-12 bg-green-600 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl text-green-900">{t("auth.emailVerified")}</CardTitle>
              <CardDescription>
                Your email has been successfully verified. You will be redirected to the login page shortly.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link to="/login">Continue to Login</Link>
              </Button>
            </CardContent>
          </>
        );

      case "expired":
        return (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto h-12 w-12 bg-yellow-600 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl text-yellow-900">Verification link expired</CardTitle>
              <CardDescription>
                This verification link has expired. Please request a new verification email.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {resendSuccess && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    A new verification email has been sent to {email}
                  </AlertDescription>
                </Alert>
              )}
              {email && (
                <Button 
                  onClick={handleResendVerification} 
                  disabled={isResending || resendSuccess}
                  className="w-full"
                >
                  {isResending ? (
                    <>
                      <Loader2 className={cn("h-4 w-4 animate-spin", isRTL ? "ml-2" : "mr-2")} />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
                      {t("auth.resendVerification")}
                    </>
                  )}
                </Button>
              )}
              <Button variant="outline" asChild className="w-full">
                <Link to="/login">
                  <ArrowLeft className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
                  {t("auth.backToLogin")}
                </Link>
              </Button>
            </CardContent>
          </>
        );

      case "error":
      default:
        return (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto h-12 w-12 bg-red-600 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl text-red-900">{t("auth.verificationFailed")}</CardTitle>
              <CardDescription>
                We couldn't verify your email address. The link may be invalid or expired.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  The verification link is invalid or has expired. Please try registering again or contact support.
                </AlertDescription>
              </Alert>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" asChild>
                  <Link to="/register">Register Again</Link>
                </Button>
                <Button variant="outline" className="flex-1" asChild>
                  <Link to="/login">
                    <ArrowLeft className={cn("h-4 w-4", isRTL ? "ml-2" : "mr-2")} />
                    Back to Login
                  </Link>
                </Button>
              </div>
            </CardContent>
          </>
        );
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
        </div>

        {/* Verification Content */}
        <Card className="shadow-lg">
          {renderContent()}
        </Card>
      </div>
    </div>
  );
}
