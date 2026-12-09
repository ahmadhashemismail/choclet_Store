"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, useSignIn, useSignUp } from "@clerk/nextjs";

// Exact 12-block chocolate palette from the reference design
const CHOCOLATE_PALETTE = [
  "#bd6228", "#8c4422", "#bd6228", "#ca6e33",
  "#ca6e33", "#ba6027", "#e5b07e", "#e5b07e",
  "#e5b07e", "#4a3329", "#4a3329", "#4a3329",
];

type VerifyKind = "signup_email" | "signin_mfa" | "reset_password";

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "signup" ? "signup" : "signin";

  const { isLoaded: isAuthLoaded } = useAuth();
  const { signIn, errors: signInErrors, fetchStatus: signInFetchStatus } = useSignIn();
  const { signUp, errors: signUpErrors, fetchStatus: signUpFetchStatus } = useSignUp();

  const [mode, setMode] = useState<"signin" | "signup" | "forgot">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyKind, setVerifyKind] = useState<VerifyKind>("signup_email");
  const [needsNewPassword, setNeedsNewPassword] = useState(false);

  const rawRedirect = searchParams.get("redirect_url");
  const redirectUrl =
    rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/";

  const isBusy =
    loading || signInFetchStatus === "fetching" || signUpFetchStatus === "fetching";

  const navigateWithDecorate = (decorateUrl: (url: string) => string) => {
    const destination = decorateUrl(redirectUrl);
    if (destination.startsWith("http")) {
      window.location.href = destination;
      return;
    }
    router.push(destination);
  };

  const hookError =
    mode === "signup"
      ? signUpErrors.global?.[0]?.longMessage ||
        signUpErrors.global?.[0]?.message ||
        signUpErrors.fields.captcha?.longMessage ||
        signUpErrors.fields.captcha?.message ||
        null
      : signInErrors.global?.[0]?.longMessage ||
        signInErrors.global?.[0]?.message ||
        null;

  const displayError = error || hookError;

  // Handle Sign In submission
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in both email and password.");
      return;
    }

    if (!isAuthLoaded) {
      router.push(redirectUrl);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const { error: signInError } = await signIn.password({
        emailAddress: email,
        password,
      });

      if (signInError) {
        setError(
          signInError.longMessage ||
            signInError.message ||
            "Invalid email or password. Please try again."
        );
        return;
      }

      if (signIn.status === "complete") {
        const { error: finalizeError } = await signIn.finalize({
          navigate: ({ decorateUrl }) => navigateWithDecorate(decorateUrl),
        });
        if (finalizeError) {
          setError(
            finalizeError.longMessage ||
              finalizeError.message ||
              "Could not complete sign in."
          );
        }
      } else if (
        signIn.status === "needs_second_factor" ||
        signIn.status === "needs_client_trust"
      ) {
        const { error: mfaSendError } = await signIn.mfa.sendEmailCode();
        if (mfaSendError) {
          setError(
            mfaSendError.longMessage ||
              mfaSendError.message ||
              "Could not send verification code."
          );
          return;
        }
        setVerifyKind("signin_mfa");
        setVerifying(true);
        setSuccessMessage("Please check your email for a verification code.");
      } else {
        setError(`Status: ${signIn.status}. Please check your account.`);
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Sign Up submission
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter your email and a password.");
      return;
    }

    if (!isAuthLoaded) {
      router.push(redirectUrl);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const { error: signUpError } = await signUp.password({
        emailAddress: email,
        password,
      });

      if (signUpError) {
        setError(
          signUpError.longMessage ||
            signUpError.message ||
            "Could not create account. Please check your details."
        );
        return;
      }

      if (signUp.status === "complete") {
        const { error: finalizeError } = await signUp.finalize({
          navigate: ({ decorateUrl }) => navigateWithDecorate(decorateUrl),
        });
        if (finalizeError) {
          setError(
            finalizeError.longMessage ||
              finalizeError.message ||
              "Could not complete sign up."
          );
        }
        return;
      }

      if (signUp.unverifiedFields.includes("email_address")) {
        const { error: sendError } = await signUp.verifications.sendEmailCode();
        if (sendError) {
          setError(
            sendError.longMessage ||
              sendError.message ||
              "Could not send verification code."
          );
          return;
        }
        setVerifyKind("signup_email");
        setVerifying(true);
        setSuccessMessage("A verification code has been sent to your email.");
      } else {
        setError("Additional verification is required to complete sign up.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Verification Code confirmation
  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode) {
      setError("Please enter the verification code.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (verifyKind === "signup_email") {
        const { error: verifyError } = await signUp.verifications.verifyEmailCode({
          code: verificationCode,
        });
        if (verifyError) {
          setError(verifyError.longMessage || verifyError.message || "Invalid verification code.");
          return;
        }
        if (signUp.status === "complete") {
          const { error: finalizeError } = await signUp.finalize({
            navigate: ({ decorateUrl }) => navigateWithDecorate(decorateUrl),
          });
          if (finalizeError) {
            setError(
              finalizeError.longMessage ||
                finalizeError.message ||
                "Could not complete sign up."
            );
          }
        }
      } else if (verifyKind === "signin_mfa") {
        const { error: verifyError } = await signIn.mfa.verifyEmailCode({
          code: verificationCode,
        });
        if (verifyError) {
          setError(verifyError.longMessage || verifyError.message || "Invalid verification code.");
          return;
        }
        if (signIn.status === "complete") {
          const { error: finalizeError } = await signIn.finalize({
            navigate: ({ decorateUrl }) => navigateWithDecorate(decorateUrl),
          });
          if (finalizeError) {
            setError(
              finalizeError.longMessage ||
                finalizeError.message ||
                "Could not complete sign in."
            );
          }
        }
      } else {
        const { error: verifyError } = await signIn.resetPasswordEmailCode.verifyCode({
          code: verificationCode,
        });
        if (verifyError) {
          setError(verifyError.longMessage || verifyError.message || "Invalid verification code.");
          return;
        }
        if (signIn.status === "needs_new_password") {
          setVerifying(false);
          setNeedsNewPassword(true);
          setSuccessMessage("Code verified. Please enter your new password.");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Forgot Password
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address to reset your password.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const { error: createError } = await signIn.create({ identifier: email });
      if (createError) {
        setError(createError.longMessage || createError.message || "Failed to locate account.");
        return;
      }

      const { error: sendError } = await signIn.resetPasswordEmailCode.sendCode();
      if (sendError) {
        setError(sendError.longMessage || sendError.message || "Failed to send reset code.");
        return;
      }

      setVerifyKind("reset_password");
      setVerifying(true);
      setSuccessMessage("Password reset code sent to your email.");
    } finally {
      setLoading(false);
    }
  };

  // Handle setting new password after reset code verification
  const handleSetNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword) {
      setError("Please enter a new password.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const { error: submitError } = await signIn.resetPasswordEmailCode.submitPassword({
        password: newPassword,
      });
      if (submitError) {
        setError(submitError.longMessage || submitError.message || "Failed to reset password.");
        return;
      }
      if (signIn.status === "complete") {
        const { error: finalizeError } = await signIn.finalize({
          navigate: ({ decorateUrl }) => navigateWithDecorate(decorateUrl),
        });
        if (finalizeError) {
          setError(
            finalizeError.longMessage ||
              finalizeError.message ||
              "Could not complete sign in."
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!isAuthLoaded) return;
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    const callbackUrl = `/sso-callback?redirect_url=${encodeURIComponent(redirectUrl)}`;
    const { error: ssoError } =
      mode === "signup"
        ? await signUp.sso({
            strategy: "oauth_google",
            redirectUrl,
            redirectCallbackUrl: callbackUrl,
          })
        : await signIn.sso({
            strategy: "oauth_google",
            redirectUrl,
            redirectCallbackUrl: callbackUrl,
          });

    if (ssoError) {
      setError(
        ssoError.longMessage ||
          ssoError.message ||
          "Could not sign in with Google. Please try again."
      );
      setLoading(false);
    }
  };

  return (
    <main className="cacao-auth-page">
      {/* Left Column: Branding, Chocolate Grid, Story */}
      <section className="cacao-auth-brand-panel" aria-label="Cacao & Co.">
        <Link className="cacao-auth-brand-name" href="/">
          Cacao &amp; Co.
        </Link>

        <div className="cacao-auth-brand-middle">
          <div className="cacao-auth-chocolate-grid" aria-hidden="true">
            {CHOCOLATE_PALETTE.map((color, index) => (
              <span
                key={index}
                className="cacao-auth-chocolate-piece"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <div className="cacao-auth-brand-footer">
          <h1 className="cacao-auth-headline">
            Good chocolate is
            <br />
            worth the wait.
          </h1>
          <p className="cacao-auth-subtext">
            Sign in to track your orders, save your favourite bars and check out faster.
          </p>
        </div>
      </section>

      {/* Right Column: Authentication Card matching the reference design */}
      <section className="cacao-auth-form-panel" aria-label="Authentication form">
        <div className="cacao-auth-card">
          {/* Header */}
          <h2 className="cacao-auth-heading">
            {mode === "signin"
              ? "Welcome back"
              : mode === "signup"
              ? "Create account"
              : "Reset password"}
          </h2>
          <p className="cacao-auth-subheading">
            {mode === "signin"
              ? "Sign in to your account to continue."
              : mode === "signup"
              ? "Create your account to start ordering."
              : "Enter your email to receive a recovery code."}
          </p>

          {/* Feedback messages */}
          {displayError && (
            <div className="cacao-auth-alert cacao-auth-alert--error" role="alert">
              {displayError}
            </div>
          )}
          {successMessage && (
            <div className="cacao-auth-alert cacao-auth-alert--success" role="status">
              {successMessage}
            </div>
          )}

          {verifying ? (
            /* Verification code view */
            <form onSubmit={handleVerifyCode}>
              <div className="cacao-auth-field">
                <label className="cacao-auth-label" htmlFor="code">
                  Verification Code
                </label>
                <input
                  id="code"
                  type="text"
                  className="cacao-auth-input"
                  placeholder="Enter 6-digit code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="cacao-auth-submit-btn"
              >
                {isBusy ? "Verifying..." : "Verify & Continue"}
              </button>

              <button
                type="button"
                className="cacao-auth-guest-btn"
                style={{ marginTop: "12px" }}
                onClick={() => setVerifying(false)}
              >
                Back
              </button>
            </form>
          ) : needsNewPassword ? (
            /* New password view after reset code verification */
            <form onSubmit={handleSetNewPassword}>
              <div className="cacao-auth-field">
                <label className="cacao-auth-label" htmlFor="new-password">
                  New Password
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  className="cacao-auth-input"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="cacao-auth-submit-btn"
              >
                {isBusy ? "Updating..." : "Set New Password"}
              </button>
            </form>
          ) : mode === "forgot" ? (
            /* Forgot password view */
            <form onSubmit={handleForgotPassword}>
              <div className="cacao-auth-field">
                <label className="cacao-auth-label" htmlFor="reset-email">
                  Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  className="cacao-auth-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="cacao-auth-submit-btn"
              >
                {isBusy ? "Sending..." : "Send Reset Code"}
              </button>

              <div className="cacao-auth-divider">
                <span>or</span>
              </div>

              <button
                type="button"
                className="cacao-auth-guest-btn"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                  setSuccessMessage(null);
                }}
              >
                Back to Sign in
              </button>
            </form>
          ) : (
            /* Standard Sign in / Sign up form matching the mockup */
            <form onSubmit={mode === "signin" ? handleSignIn : handleSignUp}>
              {/* Email field */}
              <div className="cacao-auth-field">
                <label className="cacao-auth-label" htmlFor="auth-email">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  className="cacao-auth-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {/* Password field */}
              <div className="cacao-auth-field">
                <div className="cacao-auth-label-row">
                  <label className="cacao-auth-label" htmlFor="auth-password" style={{ margin: 0 }}>
                    Password
                  </label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      className="cacao-auth-forgot-link"
                      onClick={() => {
                        setMode("forgot");
                        setError(null);
                        setSuccessMessage(null);
                      }}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>

                <div className="cacao-auth-input-wrapper">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    className="cacao-auth-input cacao-auth-input--password"
                    placeholder="Your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="cacao-auth-show-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Keep me signed in checkbox */}
              {mode === "signin" && (
                <div
                  className="cacao-auth-checkbox-row"
                  onClick={() => setKeepSignedIn((prev) => !prev)}
                  role="checkbox"
                  aria-checked={keepSignedIn}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      setKeepSignedIn((prev) => !prev);
                    }
                  }}
                >
                  <span
                    className={`cacao-auth-checkbox ${
                      keepSignedIn
                        ? "cacao-auth-checkbox--checked"
                        : "cacao-auth-checkbox--unchecked"
                    }`}
                  >
                    {keepSignedIn && (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path
                          d="M2.5 6.2L4.8 8.5L9.5 3.5"
                          stroke="white"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                  <span className="cacao-auth-checkbox-label">Keep me signed in</span>
                </div>
              )}

              <div id="clerk-captcha" />

              {/* Primary action button */}
              <button
                type="submit"
                disabled={isBusy}
                className="cacao-auth-submit-btn"
              >
                {isBusy
                  ? mode === "signin"
                    ? "Signing in..."
                    : "Creating account..."
                  : mode === "signin"
                  ? "Sign in"
                  : "Create account"}
              </button>

              {/* Divider */}
              <div className="cacao-auth-divider">
                <span>or</span>
              </div>

              <button
                type="button"
                className="cacao-auth-google-btn"
                disabled={isBusy || !isAuthLoaded}
                onClick={handleGoogleSignIn}
              >
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.9c-.58 2.96-2.26 5.48-4.74 7.18l7.62 5.91c4.45-4.11 7.2-10.16 7.2-17.56Z" />
                  <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.84 2.3-8.28 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
                </svg>
                {isBusy ? "Connecting..." : "Continue with Google"}
              </button>

              {/* Continue as guest button */}
              <Link className="cacao-auth-guest-btn" href="/">
                Continue as guest
              </Link>

              {/* Footer switch link */}
              <p className="cacao-auth-footer">
                {mode === "signin" ? (
                  <>
                    New here?{" "}
                    <button
                      type="button"
                      className="cacao-auth-switch-link"
                      onClick={() => {
                        setMode("signup");
                        setError(null);
                        setSuccessMessage(null);
                        void signIn.reset();
                      }}
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      className="cacao-auth-switch-link"
                      onClick={() => {
                        setMode("signin");
                        setError(null);
                        setSuccessMessage(null);
                        void signUp.reset();
                      }}
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <main className="cacao-auth-page" style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ color: "#20120b", fontFamily: "Georgia, serif", fontSize: "18px" }}>
            Loading Cacao &amp; Co...
          </div>
        </main>
      }
    >
      <AuthForm />
    </Suspense>
  );
}
