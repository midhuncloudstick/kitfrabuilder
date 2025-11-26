import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from '@/redux/hooks';
import { useDispatch, useSelector } from "react-redux";
import { ForgotPasswordUser } from "@/redux/slices/authSlice"; // new thunk
import { AppDispatch, RootState } from "@/redux/store";
import { toast } from 'sonner';

const ForgottenPassword: React.FC = () => {

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("")
  const isLoading = useSelector((state: RootState) => state.auth.loading)
  const error = useSelector((state: RootState) => state.auth.error)

  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const validateEmail = (email: string) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  useEffect(() => {
    if (error) {
      if (error.toLowerCase().includes("email")) {
        setEmailError(error);
      }
    }
  }, [error]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) return;

    if (!validateEmail(email)) {
      setEmailError('Enter Valid Email');
      return;
    }

    try {
      await dispatch(ForgotPasswordUser(email)).unwrap()
      toast.success('New Password sent to your email');
      navigate('/'); // redirect to login or whereveree
    } catch (error) {
      toast.error('Failed: ' + error);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="mx-auto w-full max-w-md space-y-4 px-8 ">
      <div className="flex flex-col items-center text-center">
          <img
            src="/lovable-uploads/1edb1b7b-e32f-44bf-8be4-8d4e3ddf9354.png"
            alt="Ecotech Logo"
            className="h-24 mb-6 animate-scale-in"
          />
       
        </div>
        <div className="flex flex-col items-center text-center">
          <h1 className="text-2xl font-medium tracking-tight text-gray-900">Forgot Password</h1>
          <p className="mt-2 text-sm text-gray-500 max-w-sm">
            Enter your email to recover or set a new password.
          </p>
        </div>
<div className="glass-card rounded-2xl p-8 animate-fade-in-slow ">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="text"
              value={email}
              onKeyDown={() => emailError ? setEmailError("") : ''}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@ecotech.com"
              className={`h-11 border ${emailError ? 'border-red-600' : 'border-gray-300'}`}
              required
            />
            {emailError && <span className="text-xs text-red-600">{emailError}</span>}
          </div>

          <Button
            type="submit"
            className="w-full h-11 bg-ecotech text-white"
            disabled={isLoading}
          >
            {isLoading ? "Sending..." : "Sent New Password"}
          </Button>
        </form>

        
        </div>
        <div className="text-center text-xs text-gray-500 animate-fade-in-slow space-y-3">
          <p>By signing in, you agree to our Terms of Service and Privacy Policy</p>

          <a
            href="https://cloudhousetechnologies.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="block pt-2"
          >
            <div className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-purple-500 to-ecotech font-medium text-sm hover:opacity-90 transition-opacity">
              ERPFusion - A product from CloudHouse
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default ForgottenPassword;
