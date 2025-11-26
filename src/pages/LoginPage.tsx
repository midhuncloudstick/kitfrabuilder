import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Link, useNavigate } from "react-router-dom";
import { useAppSelector } from '@/redux/hooks';
import { useDispatch, useSelector } from "react-redux";
import { LoginUser } from "@/redux/slices/authSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { toast } from 'sonner';
import { User } from "@/types/user";
import { encryptData } from "@/components/Cryptojs";
import { Eye, EyeOff, Lock, User as UserIcon} from "lucide-react";
import logo from "@/assets/LOGOwithName.png"
import bcrypt from "bcryptjs";

const LoginPage: React.FC = () => {
  const mockAuthData = useAppSelector(state => state.auth.isAuthenticated);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const isLoading = useSelector((state: RootState) => state.auth.loading);
  const error = useSelector((state: RootState) => state.auth.error);

  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const validateEmail = (email: string) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  // useEffect(() => {
  //   if (error) {
  //     if (error.startsWith("Email")) {
  //       setEmailError(error);
  //     } else if (error.toLowerCase().includes("password")) {
  //       setPasswordError(error);
  //     }
  //   }
  // }, [error]);




  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) return;

    if (!validateEmail(email)) {
      setEmailError("Enter Valid Email");
      return;
    }

    

    const hashedPassword =encryptData(password);
    const user = {
      email,
      password:hashedPassword,
    };

   

    try {
     const response= await dispatch(LoginUser(user)).unwrap();
     localStorage.setItem("userid",response.message.userid)
      toast.success(response.message.message);
      localStorage.setItem('cred', encryptData( JSON.stringify(user)) )    
      navigate("/login-verification");
    } catch (error) {
      toast.error("Login Failed, " + error);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    
    if (token) {
      navigate("/dashboard")}
  },[])

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="mx-auto w-full max-w-md px-8 py-12 space-y-10 animate-fade-in flex flex-col items-center">
        <div className="flex flex-col items-center space-y-4">
          <img
            src={logo}
            alt="KITFRA Logo"
            className="h-24 w-auto"
          />
          <h2 className="text-3xl font-bold text-[#1e2934] text-center">
            Welcome Back
          </h2>
          <p className="text-muted-foreground text-center">
            Sign in to continue to your account
          </p>
        </div>

        <div className="glass-card w-full rounded-2xl p-8 animate-fade-in-slow bg-white shadow-md">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email
              </Label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                id="email"
                type="text"
                value={email}
                onKeyDown={() => emailError ? setEmailError("") : ""}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={(e) => setEmail(e.target.value.trim())}
                placeholder="Enter Email"
                className={`h-11 !pl-10 rounded-md border px-4 py-2 !outline-none hover-scale 
                ${emailError ? "border-red-600 focus:ring-red-600" : "border-gray-300 input-focus-ring"} bg-white`}
                required
              />
              </div>
              
              {emailError && <span className="text-xs text-red-600">{emailError}</span>}
            </div>


            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                  Password
                </Label>
                <Button variant="link" className="px-0 text-xs font-medium hover:text-primary hover:text-ecotech-dark">
                  <Link to="/forgot-password">Forgot password?</Link>
                </Button>
              </div>
              <div className="relative items-center">
                                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                 <Input
                id="password"
                type={showCurrentPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={(e) => setPassword(e.target.value.trim())}
                onKeyDown={() => passwordError ? setPasswordError("") : ""}
                placeholder="Enter Password"
                className={`h-11 !pl-10 rounded-md border px-4 py-2 hover-scale
                ${passwordError ? "border-red-600 focus:ring-red-600" : "border-gray-300 input-focus-ring"} bg-white`}
                autoComplete="current-password"
                required
              />
              <button
                      type="button"
                      className="absolute right-3 top-3 text-muted-foreground"
                      onClick={() =>
                        setShowCurrentPassword(!showCurrentPassword)
                      }
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
              </div>
             
              {passwordError && <span className="text-xs text-red-600">{passwordError}</span>}
            </div>

            <Button
              type="submit"
              className="w-full h-11 rounded-md highlight-button text-blue transition-all duration-300 hover:shadow-md"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </div>

        <div className="text-center text-xs text-black-500 animate-fade-in-slow space-y-3">
          <p>By signing in, you agree to our Terms of Service and Privacy Policy</p>
          <a
            href="https://cloudhousetechnologies.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="block pt-2"
          >
            <p className="text-center text-sm text-muted-foreground mt-8">
              © {new Date().getFullYear()} KITFRA. All rights reserved.
            </p>
          </a>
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
};

export default LoginPage;
