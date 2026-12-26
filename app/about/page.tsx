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
        <p className="game-sub">TwoLumi is a lightweight couple-games project focused on fast, no-signup play.</p>
        <h2>Playing from different places</h2>
        <p>Choose a <a href="/games">game for two</a>. For games with private rooms, one person creates a room and shares the code with their partner. Join from a second device to play together.</p>
        <p>Only share the room code with your partner. Read our <a href="/privacy">privacy policy</a> for details on room data and optional analytics.</p>
      </div>
    </main>
  );
}
