import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "About",
  description: "Learn how TwoLumi helps couples play together without an account, how private rooms work and where to find our privacy policy.",
  alternates: { canonical: "https://twolumi.com/about" },
};
export default function Page() {
  return (
    <main className="game-page">
      <div className="container content-card">
        <h1>About TwoLumi</h1>
        <p className="game-sub">TwoLumi makes browser games and conversation tools for couples who already know each other.</p>
        <h2>Who can I play with?</h2>
        <p>You invite your own partner. TwoLumi has no public profiles to browse, matchmaking or random pairing with strangers.</p>
        <h2>Playing from different places</h2>
        <p>Choose a <a href="/games">game for two</a>. For games with private rooms, one person creates a room and shares the code with their partner. Join from a second device to play together.</p>
        <p>Only share the room code with your partner. Read our <a href="/privacy">privacy policy</a> for details on room data and optional analytics.</p>
        <h2>What does membership add?</h2>
        <p>Games and conversation templates are free. The proposed Plus and Couple plans offer higher daily limits for the <a href="/ai-message-helper">AI Message Helper</a>. Use it to draft a note or plan something to do together on a call.</p>
        <p><a href="/membership">Compare plans and prices</a> or read our <a href="/refund-policy">refund policy</a>. Membership is in testing and no real payments are taken.</p>
        <p>Questions? Email <a href="mailto:hello@twolumi.com">hello@twolumi.com</a>.</p>
      </div>
    </main>
  );
}
