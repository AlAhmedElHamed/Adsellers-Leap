import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Eye, EyeOff, Mail, Lock, User, Building, AlertCircle, CheckCircle, Loader2, Shield } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useI18n } from "../hooks/useI18n";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { cn } from "@/lib/utils";

export default function Register() {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();
  const { t, isRTL } = useI18n();
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    companyName: "",
    role: "",
    agreeToTerms: false,
    subscribeToUpdates: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Calculate password strength
    if (field === "password") {
      const password = value as string;
      let strength = 0;
      
      if (password.length >= 8) strength += 25;
      if (/[a-z]/.test(password)) strength += 25;
      if (/[A-Z]/.test(password)) strength += 25;
      if (/\d/.test(password)) strength += 25;
      
      setPasswordStrength(strength);
    }
  };

  const validateForm = () => {
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
      return "Please fill in all required fields.";
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      return "Please enter a valid email address.";
    }
    
    if (formData.password !== formData.confirmPassword) {
      return "Passwords do not match.";
    }
    
    if (formData.password.length < 8) {
      return "Password must be at least 8 characters long.";
    }
    
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(formData.password)) {
      return "Password must contain at least one uppercase letter, one lowercase letter, and one number.";
    }
    
    if (!formData.agreeToTerms) {
      return "Please agree to the Terms of Service and Privacy Policy.";
    }
    
    return null;
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 50) return "bg-red-500";
    if (passwordStrength < 75) return "bg-yellow-500";
    return "bg-green-500";
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength < 25) return "Very Weak";
    if (passwordStrength < 50) return "Weak";
    if (passwordStrength < 75) return "Good";
    return "Strong";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        companyName: formData.companyName,
        role: formData.role,
      });
      
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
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
              We've sent a verification link to <strong>{formData.email}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Mail className="h-4 w-4" />
              <AlertDescription>
                Please check your email and click the verification link to activate your account. 
                The link will expire in 24 hours.
              </AlertDescription>
            </Alert>
            
            <div className="text-sm text-gray-600 text-center space-y-2">
              <p>Didn't receive the email?</p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSuccess(false)}
                  className="flex-1"
                >
                  Try again
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Simulate resend verification
                    alert("Verification email resent!");
                  }}
                  className="flex-1"
                >
                  Resend email
                </Button>
              </div>
            </div>
            
            <Button asChild className="w-full">
              <Link to="/login">Continue to Login</Link>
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
          <p className="text-gray-600 mt-2">Join the AI-Powered Campaign Revolution</p>
        </div>

        {/* Registration Form */}
        <Card className="shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">{t("auth.createAccount")}</CardTitle>
            <CardDescription className="text-center">
              Start optimizing your campaigns with AI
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

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">{t("auth.firstName")} *</Label>
                  <div className="relative">
                    <User className={cn(
                      "absolute top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4",
                      isRTL ? "right-3" : "left-3"
                    )} />
                    <Input
                      id="firstName"
                      placeholder="John"
                      value={formData.firstName}
                      onChange={(e) => handleInputChange("firstName", e.target.value)}
                      className={cn(isRTL ? "pr-10" : "pl-10")}
                      required
                      disabled={isLoading}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">{t("auth.lastName")} *</Label>
                  <Input
                    id="lastName"
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">{t("auth.email")} *</Label>
                <div className="relative">
                  <Mail className={cn(
                    "absolute top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4",
                    isRTL ? "right-3" : "left-3"
                  )} />
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@company.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className={cn(isRTL ? "pr-10" : "pl-10")}
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="companyName">{t("auth.companyName")}</Label>
                <div className="relative">
                  <Building className={cn(
                    "absolute top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4",
                    isRTL ? "right-3" : "left-3"
                  )} />
                  <Input
                    id="companyName"
                    placeholder="Your Company"
                    value={formData.companyName}
                    onChange={(e) => handleInputChange("companyName", e.target.value)}
                    className={cn(isRTL ? "pr-10" : "pl-10")}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">I am a *</Label>
                <Select 
                  value={formData.role} 
                  onValueChange={(value) => handleInputChange("role", value)}
                  disabled={isLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="agency">Agency Owner</SelectItem>
                    <SelectItem value="media_buyer">Media Buyer</SelectItem>
                    <SelectItem value="marketing_manager">Marketing Manager</SelectItem>
                    <SelectItem value="freelancer">Freelancer</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">{t("auth.password")} *</Label>
                <div className="relative">
                  <Lock className={cn(
                    "absolute top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4",
                    isRTL ? "right-3" : "left-3"
                  )} />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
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
                {formData.password && (
                  <div className="space-y-1">
                    <div className={cn("flex items-center justify-between text-xs", isRTL && "flex-row-reverse")}>
                      <span>Password strength:</span>
                      <span className={cn(
                        "font-medium",
                        passwordStrength < 50 ? "text-red-600" : 
                        passwordStrength < 75 ? "text-yellow-600" : "text-green-600"
                      )}>
                        {getPasswordStrengthText()}
                      </span>
                    </div>
                    <Progress 
                      value={passwordStrength} 
                      className="h-2"
                    />
                  </div>
                )}
                <div className="text-xs text-gray-500">
                  Must be at least 8 characters with uppercase, lowercase, and number
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t("auth.confirmPassword")} *</Label>
                <div className="relative">
                  <Lock className={cn(
                    "absolute top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4",
                    isRTL ? "right-3" : "left-3"
                  )} />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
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
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    disabled={isLoading}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <div className={cn("flex items-start space-x-2", isRTL && "space-x-reverse flex-row-reverse")}>
                  <Checkbox
                    id="terms"
                    checked={formData.agreeToTerms}
                    onCheckedChange={(checked) => handleInputChange("agreeToTerms", checked as boolean)}
                    className="mt-1"
                    disabled={isLoading}
                  />
                  <Label htmlFor="terms" className="text-sm leading-5">
                    I agree to the{" "}
                    <Link to="/terms" className="text-blue-600 hover:text-blue-500">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link to="/privacy" className="text-blue-600 hover:text-blue-500">
                      Privacy Policy
                    </Link>
                  </Label>
                </div>

                <div className={cn("flex items-start space-x-2", isRTL && "space-x-reverse flex-row-reverse")}>
                  <Checkbox
                    id="updates"
                    checked={formData.subscribeToUpdates}
                    onCheckedChange={(checked) => handleInputChange("subscribeToUpdates", checked as boolean)}
                    className="mt-1"
                    disabled={isLoading}
                  />
                  <Label htmlFor="updates" className="text-sm leading-5">
                    I'd like to receive product updates and marketing emails
                  </Label>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className={cn("h-4 w-4 animate-spin", isRTL ? "ml-2" : "mr-2")} />
                    Creating account...
                  </>
                ) : (
                  t("auth.createAccount")
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                {t("auth.alreadyHaveAccount")}{" "}
                <Link to="/login" className="text-blue-600 hover:text-blue-500 font-medium">
                  {t("auth.signIn")}
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
