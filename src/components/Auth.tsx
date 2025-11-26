import React, { useEffect, useState } from "react"
import { Navigate, useLocation } from "react-router-dom"
import SplashScreen from "./SplashScreen";


const Auth = ({children,auth}) => {
    const [showSplash,setShowSplash]=useState(false)
    const location = useLocation();
const token = localStorage.getItem('token')

    useEffect(() => {
  // Only show splash if flag is set (after OTP submit)
  if (token&&localStorage.getItem('showSplashOnce')==='true') {
    setShowSplash(true);
    const timer = setTimeout(() => {
      setShowSplash(false);
      localStorage.removeItem('showSplashOnce')
    }, 2800);
    return () => clearTimeout(timer);
  }
}, [token, location.pathname]);
    if(auth){
        if(token&&showSplash){
             return <SplashScreen />;
        }
        if(token){
            return children
        }else{
            return <Navigate to="/" replace />
        }
        
    }if(!auth){
        if(token){

            
            
            return <Navigate to="/dashboard" replace />
        }else{
            return children
        }
    }

}

export default Auth