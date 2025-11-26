import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { KeyRound } from "lucide-react";
import { ForgotPasswordUser, otpverifyForgot } from "@/redux/slices/authSlice";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import logo from "@/assets/LOGOwithName.png"

export default function OtpVerification() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const phone = localStorage.getItem("phone");
  const [loading, setLoading] = useState(false);

  // Start countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleResendOtp = async (e) => {
    e.preventDefault();
    if (!phone) return;
    try {
      await dispatch(ForgotPasswordUser(phone)).unwrap();
      toast.success("OTP sent successfully", {
        description: "A 6-digit code was sent to your device",
      });
      setResendTimer(60); // Restart timer
    } catch (err) {
      toast.error("Failed to resend OTP");
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value && !/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`) as HTMLInputElement;
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      const newOtp = [...otp];
      if (otp[index] === "" && index > 0) {
        newOtp[index - 1] = "";
        setOtp(newOtp);
        const prevInput = document.getElementById(`otp-input-${index - 1}`) as HTMLInputElement;
        prevInput?.focus();
      } else {
        newOtp[index] = "";
        setOtp(newOtp);
      }
    }
  };

  const handleClick = (index: number) => {
    const input = document.getElementById(`otp-input-${index}`) as HTMLInputElement;
    if (input) {
      input.select();
      input.oninput = () => {
        if (input.value && otp[index]) {
          const newOtp = [...otp];
          newOtp[index] = input.value;
          setOtp(newOtp);
          input.oninput = null;
        }
      };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (otp.some(digit => digit === "")) {
      toast.error("Please enter a complete OTP");
      setLoading(false);
      return;
    }

    try {
      const encodedPhone = localStorage.getItem("phone");
      const response = await dispatch(
        otpverifyForgot({ phone: encodedPhone, otp: otp.join("") })
      ).unwrap();
      localStorage.setItem("userid", response.userID.toString());
      localStorage.setItem("token", response.token);
      toast.success("OTP verified successfully!");
      localStorage.removeItem("phone");
      setLoading(false);
      navigate("/reset-password");
    } catch (error: any) {
      setLoading(false);
     //console.log("verify",error);
      
      toast.error("Failed: " + error.error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center space-y-4">
          <img
            src={logo}
            alt="KITFRA Logo"
            className="h-20 w-auto"
          />
          <h2 className="text-2xl font-bold text-foreground">Verify OTP</h2>
          <p className="text-muted-foreground text-center">
            Enter the 6-digit OTP sent to your device.
          </p>
        </div>

        <div className="glass-card p-6 rounded-lg space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <Label htmlFor="otp-input-0">One-Time Password</Label>
              <div className="flex justify-center gap-2">
                {otp.map((digit, index) => (
                  <Input
                    key={index}
                    id={`otp-input-${index}`}
                    type="text"
                    maxLength={1}
                    className={`w-11 h-11 text-center text-lg ${error && "!border-red-600 !outline-red-600 !text-red-600"}`}
                    value={digit}
                    onChange={(e) => {
                      handleOtpChange(index, e.target.value);
                      setError(false);
                    }}
                    onKeyDown={(e) => {
                      handleKeyDown(index, e);
                      setError(false);
                    }}
                    onClick={() => handleClick(index)}
                    autoFocus={index === 0}
                  />
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full highlight-button" disabled={loading}>
              {loading ? "Verifying..." : "Verify OTP"}
            </Button>

            <Button
            type="button"
              variant="ghost"
              className="w-full"
              onClick={handleResendOtp}
              disabled={resendTimer > 0}
            >
              <KeyRound className="mr-2 h-4 w-4" />
              {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : "Resend OTP"}
            </Button>
          </form>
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
