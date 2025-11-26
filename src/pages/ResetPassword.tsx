
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Eye, EyeOff, Lock, ArrowLeft, CheckCircle, Circle } from "lucide-react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { ChangePasswordThroughOtp } from "@/redux/slices/authSlice";
import logo from "@/assets/LOGOwithName.png"
import { encryptData } from "@/components/Cryptojs";

export default function ResetPassword() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
 const [hasMinLength, setHasMinLength] = useState(false);
  const [hasLowerCase, setHasLowerCase] = useState(false);
  const [hasUpperCase, setHasUpperCase] = useState(false);
  const [hasNumber, setHasNumber] = useState(false);
  const [hasSpecialChar, setHasSpecialChar] = useState(false);
  const [error, setError] = useState("");

    const validatePassword = () => {
      return (
        hasMinLength &&
        hasLowerCase &&
        hasUpperCase &&
        hasNumber &&
        hasSpecialChar
      );
    };

     const isButtonDisabled =
    !newPassword ||
    !confirmPassword ||
    newPassword !== confirmPassword ||
    !validatePassword();

    
  const handleSubmit = async(e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate passwords
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }


    
       try {
        const userId = localStorage.getItem("userid")
            await dispatch(ChangePasswordThroughOtp({password:encryptData(newPassword),confirm_password:encryptData(confirmPassword),userid:Number(userId)})).unwrap();
          toast.success("Password reset successfully!");
          setNewPassword("")
          setConfirmPassword("")
          localStorage.removeItem("token");
            navigate("/");
          } catch (error) {
            console.error("Forgot password error", error.error);
            toast.error("Failed: " + error.error);
          }
    
    // Show success toast
    // toast.success("Password reset successfully!");
    
    // Navigate to login page after a short delay
    // setTimeout(() => {
    //   navigate("/login");
    // }, 2000);
  };

   useEffect(() => {
      try {
        const minLength = newPassword.length >= 8;
        const hasLower = /[a-z]/.test(newPassword);
        const hasUpper = /[A-Z]/.test(newPassword);
        const hasNum = /\d/.test(newPassword);
        const hasSpecial = /[!@#$%^&*]/.test(newPassword);
  
        setHasMinLength(minLength);
        setHasLowerCase(hasLower);
        setHasUpperCase(hasUpper);
        setHasNumber(hasNum);
        setHasSpecialChar(hasSpecial);
  
        // Clear error if all requirements are met
        if (minLength && hasLower && hasUpper && hasNum && hasSpecial) {
          setError("");
        }
      } catch (error) {
        console.error(error);
      }
    }, [newPassword]);
  

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center space-y-4">
          <img
            src={logo}
            alt="KITFRA Logo"
            className="h-20 w-auto"
          />
          <h2 className="text-2xl font-bold text-foreground">
            Create New Password
          </h2>
          <p className="text-muted-foreground text-center">
          </p>
        </div>

        <div className="glass-card p-6 rounded-lg space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  className="pl-10 pr-10"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-3 text-muted-foreground"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {error&&<p className="text-xs text-red-500 pl-4 !py-0 !my-0 ">*{error}</p>}
                <div>
                  <p className="pl-4 flex items-center gap-2 text-xs">
                    {hasMinLength ? (
                      <CheckCircle className="text-green-600" size={12} />
                    ) : (
                      <Circle size={12} />
                    )}{" "}
                    At least 8 characters
                  </p>
                  <p className="pl-4 flex items-center gap-2 text-xs">
                    {hasLowerCase ? (
                      <CheckCircle className="text-green-600" size={12} />
                    ) : (
                      <Circle size={12} />
                    )}{" "}
                   At least one lowercase letter
                  </p>

                  <p className="pl-4 flex items-center gap-2 text-xs">
                    {hasUpperCase ? (
                      <CheckCircle className="text-green-600" size={12} />
                    ) : (
                      <Circle size={12} />
                    )}{" "}
                     At least one uppercase letter
                  </p>

                  <p className="pl-4 flex items-center gap-2 text-xs">
                    {hasNumber ? (
                      <CheckCircle className="text-green-600" size={12} />
                    ) : (
                      <Circle size={12} />
                    )}{" "}
                    At least one number
                  </p>

                  <p className="pl-4 flex items-center gap-2 text-xs">
                    {hasSpecialChar ? (
                      <CheckCircle className="text-green-600" size={12} />
                    ) : (
                      <Circle size={12} />
                    )}{" "}
                    At least one special character (!@#$%^&*)
                  </p>
                </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  className="pl-10 pr-10"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-3 text-muted-foreground"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button disabled={isButtonDisabled} type="submit" className="w-full highlight-button mt-4">
              Reset Password
            </Button>
          </form>

          <Button
            variant="ghost"
            className="w-full"
            onClick={() => {
              localStorage.clear()
              navigate("/")}}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Login
          </Button>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} KSITIL. All rights reserved.
        </p>
        <div className="flex justify-center items-center">
           <a 
            href="https://cloudhousetechnologies.com/" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="inline-block text-sm  bg-gradient-to-r from-pink-500 via-violet-500 to-orange-400 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
          >
            Powered by CloudHouse
          </a>
        </div>
      </div>
    </div>
  );
}