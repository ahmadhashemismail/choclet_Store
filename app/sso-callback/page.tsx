"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { HandleSSOCallback } from "@clerk/nextjs";

function SSOCallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect_url");
  const targetUrl =
    rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/";

  return (
    <HandleSSOCallback
      navigateToApp={({ session, decorateUrl }) => {
        const rawDestination = session?.currentTask ? "/auth" : targetUrl;
        const destination = decorateUrl(rawDestination);
        if (destination.startsWith("http")) {
          window.location.href = destination;
          return;
        }
        router.replace(destination);
      }}
      navigateToSignIn={() => {
        router.replace("/auth");
      }}
      navigateToSignUp={() => {
        router.replace("/auth?mode=signup");
      }}
    />
  );
}

export default function SSOCallbackPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#faf5ee",
        color: "#20120b",
        padding: "24px",
      }}
    >
      <div style={{ textAlign: "center", fontFamily: "Georgia, serif" }}>
        <p style={{ fontSize: "18px", marginBottom: "12px" }}>
          We are directing you to the main page...
        </p>
        <Suspense fallback={<p style={{ fontSize: "14px", color: "#766a61" }}>Loading...</p>}>
          <SSOCallbackHandler />
        </Suspense>
      </div>
    </main>
  );
}
