"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSignIn, useSignUp } from "@clerk/nextjs";

export default function SSOCallbackPage() {
  const router = useRouter();
  const { signIn, setActive: setActiveSignIn, isLoaded: signInLoaded } = useSignIn();
  const { signUp, setActive: setActiveSignUp, isLoaded: signUpLoaded } = useSignUp();
  const [error, setError] = useState("");

  useEffect(() => {
    const handleCallback = async () => {
      if (!signInLoaded && !signUpLoaded) {
        return; // Still loading
      }

      try {
        if (signIn) {
          const result = await signIn.handleRedirectCallback();
          if (result.status === "complete") {
            await setActiveSignIn({ session: result.createdSessionId });
            router.push("/");
            return;
          }
        }
        
        if (signUp) {
          const result = await signUp.handleRedirectCallback();
          if (result.status === "complete") {
            await setActiveSignUp({ session: result.createdSessionId });
            router.push("/");
            return;
          }
        }

        // If we get here, something went wrong
        setError("שגיאה בהתחברות. נסה שוב.");
        setTimeout(() => {
          router.push("/sign-in");
        }, 2000);
      } catch (error) {
        console.error("SSO callback error:", error);
        setError("שגיאה בהתחברות. נסה שוב.");
        setTimeout(() => {
          router.push("/sign-in");
        }, 2000);
      }
    };

    handleCallback();
  }, [signIn, signUp, setActiveSignIn, setActiveSignUp, router, signInLoaded, signUpLoaded]);

  if (error) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <p className="text-black">מעביר לדף ההתחברות...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center" dir="rtl">
      <div className="text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-black mx-auto mb-4"></div>
        <p className="text-black">מתחבר...</p>
      </div>
    </div>
  );
}
