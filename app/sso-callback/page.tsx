import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";

export default function SSOCallbackPage() {
  return (
    <>
      <p style={{ textAlign: "center", marginTop: "30%" }}>
        We are directing you to the main page <br /> loading...
      </p>
      <AuthenticateWithRedirectCallback />
    </>
  );
}
