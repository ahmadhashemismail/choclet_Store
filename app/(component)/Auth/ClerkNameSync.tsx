"use client";

import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";

export default function ClerkNameSync() {
  const { isLoaded, isSignedIn, user } = useUser();
  const fullName = user?.fullName?.trim() ?? "";

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !fullName) return;

    const controller = new AbortController();

    async function syncName() {
      try {
        const response = await fetch("/api/neon/accounts/syncName", {
          method: "POST",
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error ?? "Could not sync your account name.");
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Could not sync Clerk name to Neon:", error);
        }
      }
    }

    void syncName();
    return () => controller.abort();
  }, [fullName, isLoaded, isSignedIn]);

  return null;
}
