import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { KeyRound, ArrowLeft, ArrowRight } from "lucide-react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { getUserDetialById, LoginUser, otpverify } from "@/redux/slices/authSlice";
import { getPermissions } from "@/redux/slices/permissionSlice";
import { setError } from "@/redux/slices/deparmentSlice";
import { decryptData } from "@/components/Cryptojs";
import { useAppSelector } from "@/redux/hooks";
import logo from "@/assets/LOGOwithName.png"

export default function OtpVerify() {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error,setError]=useState(false)
  const cred = localStorage.getItem("cred")
  const decryptedUser = decryptData(cred);
  const parsedUser = JSON.parse(decryptedUser);
  const [showresend,setShowResend]= useState(false)
    const [resendTimer, setResendTimer] = useState(60);
    const currentUser = useAppSelector((state)=>state.auth.user)




const handleResendOtp = async()=>{
  setShowResend(false)
  if(parsedUser){
    const response= await dispatch(LoginUser(parsedUser)).unwrap();
    toast.success("OTP send Successfull",{
      description:"A 6-digit code to your device"
    })
     setResendTimer(60); // Restart timer
  }
}
  // Handle OTP input change
  const handleOtpChange = (index: number, value: string) => {
    if (value && !/^\d*$/.test(value)) {
      return;
    }
    
    const newOtp = [...otp];
    
    // If input already has a value and we're typing a new one, replace it
    if (newOtp[index] && value) {
      newOtp[index] = value.substring(value.length - 1);
    } else {
      newOtp[index] = value.substring(value.length - 1);
    }
    
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`) as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
      }
    }
  };

  // Handle backspace key to clear and move back
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (otp[index] === "") {
        if (index > 0) {
          const prevInput = document.getElementById(`otp-input-${index - 1}`) as HTMLInputElement;
          if (prevInput) {
            const newOtp = [...otp];
            newOtp[index - 1] = "";
            setOtp(newOtp);
            prevInput.focus();
          }
        }
      } else {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      }
    }
  };

  // Handle click to select the input and clear if typing a new number
  const handleClick = (index: number) => {
    const input = document.getElementById(`otp-input-${index}`) as HTMLInputElement;
    if (input) {
      // Select the input content
      input.select();
      
      // Clear the input if the user starts typing
      input.oninput = () => {
        if (input.value && otp[index]) {
          const newOtp = [...otp];
          newOtp[index] = input.value;
          setOtp(newOtp);
          input.oninput = null; // Remove the event after first input
        }
      };
    }
  };

  const handleSubmit = async(e: React.FormEvent) => {
    e.preventDefault();
    try{
    setLoading(true);
    if (otp.some(digit => digit === "")) {
      toast.error("Please enter a complete OTP");
      setLoading(false);
      return;
    }
    const response = await dispatch(otpverify(otp.join(""))).unwrap()
    const userDetial = await dispatch(getUserDetialById()).unwrap()
    const permissions = await dispatch(getPermissions(response.message.role_id)).unwrap()
    setLoading(false);
    
    const permissionData:any = permissions.message


    setTimeout(() => {
      toast.success("Login Successfull");
      
      if(userDetial?.message?.role?.access_control=="Zonal_level"){
        navigate('/regional-head')
      }else{
                navigate("/dashboard")

      }
      localStorage.setItem("showSplashOnce",`true`)
    }, 1000);
  }catch(error){
    setLoading(false)
    setError(true)
    toast.error("OTP Verification failed",{
      description:error.error
    })
  }
  };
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

  useEffect(()=>{
    if(!showresend){
      setTimeout(()=>{
        setShowResend(true)
      },60000)
    }
  },[showresend])
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center space-y-4">
          <img
            src={logo}
            alt="KITFRA Logo"
            className="h-20 w-auto"
          />
          <h2 className="text-2xl font-bold text-foreground">Enter Verification Code</h2>
          <p className="text-muted-foreground text-center">
            We've sent a 6-digit code to your device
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
                    className={`w-11 h-11 text-center text-lg ${error&&"!border-red-600 !outline-red-600 !text-red-600"}`}
                    value={digit}
                    onChange={(e) => {handleOtpChange(index, e.target.value)
                      setError(false)
                    }}
                    onKeyDown={(e) => {handleKeyDown(index, e)
                      setError(false)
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