"use client";

import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import { ConvexProvider } from "convex/react";
import type React from "react";
import { ToastProvider } from "@/hooks/use-toast";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

interface ProvidersProps {
  children: React.ReactNode;
}

function ConvexClientProviderWithAuth({ children }: { children: React.ReactNode }) {
  return (
    <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
      {children}
    </ConvexProviderWithClerk>
  );
}

function ConvexClientProviderWithoutAuth({ children }: { children: React.ReactNode }) {
  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}

export function Providers({ children }: ProvidersProps) {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  
  // If Clerk is not configured, use ConvexProvider without auth
  if (!clerkKey) {
    return (
      <ConvexClientProviderWithoutAuth>
        <ToastProvider>{children}</ToastProvider>
      </ConvexClientProviderWithoutAuth>
    );
  }

  // If Clerk is configured, use ConvexProviderWithClerk
  return (
    <ClerkProvider publishableKey={clerkKey}>
      <ConvexClientProviderWithAuth>
        <ToastProvider>{children}</ToastProvider>
      </ConvexClientProviderWithAuth>
    </ClerkProvider>
  );
}
