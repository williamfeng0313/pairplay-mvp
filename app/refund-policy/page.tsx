import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "How TwoLumi test payments work and how to get help with a charge or request a refund.",
  alternates: { canonical: "https://twolumi.com/refund-policy" },
};

export default function RefundPolicy() {
  return (
    <main className="game-page">
      <div className="container">
        <header className="game-page-header">
          <div className="game-kicker">TwoLumi · Membership</div>
          <h1>Refund policy</h1>
          <p className="game-page-description">TwoLumi is free to use. Our membership preview does not take real payments.</p>
          <p className="game-sub">Last updated: December 29, 2026</p>
        </header>
        <div className="game-page-content">
          <section className="content-card">
            <h2>Did you try a plan?</h2>
            <p>The prices on our <Link href="/membership">membership page</Link> are proposed monthly prices.
              A test checkout or a simulated renewal does not move money. There is no charge to refund or paid renewal to cancel.</p>
          </section>
          <section className="content-card">
            <h2>See a charge on your statement?</h2>
            <p>If the charge mentions Paddle, visit <a href="https://paddle.net/">Paddle buyer support</a> to identify the purchase.
              Use your checkout email or receipt to locate the transaction. You can request a refund or cancel a subscription there.</p>
            <p>For help with your TwoLumi account, email <a href="mailto:hello@twolumi.com">hello@twolumi.com</a>.
              Include the date and receipt reference if available. Never send card numbers, passwords or verification codes.</p>
          </section>
          <section className="content-card">
            <h2>Refund requests and cancellations</h2>
            <p>For an actual Paddle purchase, request a refund as soon as possible. Under <a href="https://www.paddle.com/legal/refund-policy">Paddle’s refund policy</a>,
              Paddle may consider discretionary requests within 14 days of a transaction. Approval is not guaranteed.
              Your statutory rights are unaffected.</p>
            <p>Canceling a subscription stops future renewals. To request a refund for an earlier payment, submit a separate refund request.</p>
            <p><Link href="/terms">Terms of use</Link> · <Link href="/privacy">Privacy policy</Link></p>
          </section>
        </div>
      </div>
    </main>
  );
}
