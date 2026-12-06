import { Show, UserButton } from "@clerk/nextjs";
import { Suspense } from "react";
import Link from "next/link";
import ClerkNameSync from "./ClerkNameSync";

export default function Authantication() {
  return (
    <div className="storefront-auth">
      <Suspense
        fallback={
          <span
            className="storefront-auth__skeleton"
            role="status"
            aria-label="Loading account"
          />
        }
      >
        <Show when="signed-out">
          <Link
            href="/auth"
            className="storefront-auth__button storefront-auth__button--quiet"
          >
            Sign in
          </Link>
          <Link
            href="/auth?mode=signup"
            className="storefront-auth__button storefront-auth__button--primary"
          >
            Create account
          </Link>
        </Show>
        <Show when="signed-in">
          <ClerkNameSync />
          <UserButton
            appearance={{
              elements: {
                userButtonTrigger: "storefront-auth__user-trigger",
                avatarBox: "storefront-auth__avatar",
              },
            }}
          />
        </Show>
      </Suspense>
    </div>
  );
}
