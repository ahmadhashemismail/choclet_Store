import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/app/(component)/Header/page";
import ContactContent from "./ContactContent";
import "./contact.css";

export const metadata: Metadata = {
  title: "Contact us — CACAO Chocolate House",
  description:
    "Questions about an order, a gift, or a custom box? Contact CACAO Chocolate House by email, phone or WhatsApp. Real people, thoughtful replies.",
};

export default function ContactUsPage() {
  return (
    <main className="storefront contact-page">
      <Header />
      <ContactContent />
      <footer className="storefront__footer">
        <div className="cacao-container storefront__footer-inner">
          <div className="storefront__footer-brand">
            <strong>CACAO</strong>
            <span>CHOCOLATE HOUSE</span>
          </div>
          <p className="storefront__footer-note">
            Small-batch chocolate crafted for unhurried moments.
          </p>
          <div className="storefront__footer-links">
            <Link href="/#shop">Shop</Link>
            <Link href="/favorite">Wishlist</Link>
            <Link href="/cartPage">Bag</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
