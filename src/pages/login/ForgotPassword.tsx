import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User, ArrowLeft, ShieldCheck, RefreshCw, ArrowRight } from "lucide-react";
import { ForgotPasswordUser } from "@/redux/slices/authSlice"; // new thunk
import { useAppSelector } from '@/redux/hooks';
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/redux/store";
import logo from "@/assets/LOGOwithName.png"


export default function ForgotPassword() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [email, setEmail] = useState("");
  const [phone,setPhone] = useState("");
  const [emailError, setEmailError] = useState("")

  // const validateEmail = (email: string) => {
  //   const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  //   return emailRegex.test(email);
  // };
 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!phone) return;

  let formattedPhone = phone.trim();


  if (!formattedPhone.startsWith("+")) {
    if (formattedPhone.startsWith("91")) {
      formattedPhone = `+${formattedPhone}`;
    } else {
      formattedPhone = `+91${formattedPhone}`;
    }
  }

  // const encodedPhone = encodeURIComponent(formattedPhone);
  
  try {
    localStorage.setItem("phone", formattedPhone);
    await dispatch(ForgotPasswordUser(formattedPhone)).unwrap();
    toast.success("New Password sent to your email");
    navigate("/otp-verification");
  } catch (error) {
    console.error("Forgot password error", error);
    toast.error("Failed: " + error);
  }
};


  // const [captchaInput, setCaptchaInput] = useState("");
  // const [captchaText, setCaptchaText] = useState("");
  // const [isVerified, setIsVerified] = useState(false);

  // Generate a random captcha text
  // const generateCaptcha = () => {
  //   const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  //   let result = "";
  //   for (let i = 0; i < 6; i++) {
  //     result += characters.charAt(Math.floor(Math.random() * characters.length));
  //   }
  //   setCaptchaText(result);
  //   setIsVerified(false);
  //   setCaptchaInput("");
  // };

  // useEffect(() => {
  //   generateCaptcha();
  // }, []);

  // Verify CAPTCHA
  // const verifyCaptcha = () => {
  //   if (captchaInput === captchaText) {
  //     setIsVerified(true);
  //     toast.success("CAPTCHA verified successfully!");
  //   } else {
  //     toast.error("Incorrect CAPTCHA. Please try again.");
  //     generateCaptcha();
  //   }
  // };

  // const handleSubmit = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (!isVerified) {
  //     toast.error("Please verify the CAPTCHA first");
  //     return;
  //   }
  //   toast.success("Password reset OTP has been sent to your email!");
  //   setTimeout(() => {
  //     navigate("/login/otp-verification");
  //   }, 2000);
  // };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center space-y-4">
          <img
            src={logo}
            alt="KITFRA Logo"
            className="h-20 w-auto"
          />
          <h2 className="text-2xl font-bold text-foreground">Reset Your Password</h2>
          <p className="text-muted-foreground text-center">
            Enter your Phone number and we'll send you an OTP to reset your password.
          </p>
        </div>

        <div className="glass-card p-6 rounded-lg space-y-6">
          <form onClick={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter your phone"
                  className="pl-10"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* CAPTCHA Section */}
            <div className="space-y-4">
              {/* <div className="flex items-center justify-between">
                <Label htmlFor="captcha">CAPTCHA Verification</Label>
                <button 
                  type="button"
                  className="text-primary hover:underline flex items-center text-xs"
                  onClick={generateCaptcha}
                >
                  <RefreshCw className="h-3 w-3 mr-1" /> Refresh
                </button>
              </div> */}

              {/* <div className="bg-muted p-3 rounded-md text-center text-lg font-mono tracking-widest relative">
                <span className="select-none">{captchaText}</span>
                <div className="absolute inset-0 bg-gray-500/20 pointer-events-none select-none flex items-center justify-center opacity-10">
                  <ShieldCheck className="h-20 w-20" />
                </div>
              </div> */}

              <div className="space-y-2">
                {/* <Label htmlFor="captcha-input">Enter CAPTCHA</Label>
                <div className="flex space-x-2">
                  <Input
                    id="captcha-input"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="Enter characters shown above"
                    className="flex-1"
                    disabled={isVerified}
                  />
                  <Button 
                    type="button" 
                    onClick={verifyCaptcha}
                    variant={isVerified ? "outline" : "default"}
                    disabled={isVerified}
                  >
                    {isVerified ? "Verified" : "Verify"}
                  </Button>
                </div> */}
              </div>
            </div>

            {/* <Button type="submit" className="w-full highlight-button" disabled={!isVerified}>
              Send Reset OTP
            </Button> */}
          </form>

          <Button type="submit" variant="ghost" className="w-full" onClick={handleSubmit}>
            <ArrowRight className="mr-2 h-4 w-4" /> sent otp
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
