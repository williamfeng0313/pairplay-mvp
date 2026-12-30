import together from "./together.module.css";
import HomeHero from "@/components/HomeHero";
import GameCard from "@/components/GameCard";
import { games } from "@/data/games";
import Link from "next/link";

import CouplePuzzlePromo from "@/components/CouplePuzzlePromo";

import TodayQuestion from "@/components/TodayQuestion";

export const metadata = {
  alternates: { canonical: "https://twolumi.com/" },
};

export default function HomePage() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "WebSite",
        "@id": "https://twolumi.com/#website", name: "TwoLumi", url: "https://twolumi.com/", inLanguage: "en"
      }) }} />
      <HomeHero />

      <section className="container" style={{marginTop:36}}>
        <h2>How much time do you have together?</h2>
      </section>

      <nav aria-label="For couples apart" className={"container "+together.links}>
        <Link href="/video-call-date-ideas">5 minutes on a call →<span>Try a tiny photo tour when you’ve run out of things to say.</span></Link>
        <Link href="/long-distance-date-ideas">30 minutes together →<span>Follow a free virtual date plan or pick from 56 ideas.</span></Link>
        <Link href="/daily-secret-question">No overlap today →<span>Answer when you wake up. Read both replies after the second answer.</span></Link>
      </nav>
      <p className="container" style={{textAlign:"center",marginBottom:30}}>Visit coming up? <Link href="/next-hug">Share a countdown in both time zones →</Link></p>



      <p className="container" style={{textAlign:"center",marginBottom:30}}>A quiet moment on your own? <a style={{color:"#633b91",fontWeight:700}} href="/journey">Start a free 30-day journal →</a></p>
      {/* Today's Question */}
      <TodayQuestion />

      {/* Couple Puzzle */}
      <section className="section" aria-labelledby="couple-puzzle-home">
        <div className="container">
          <CouplePuzzlePromo context="home" />
        </div>
      </section>

      {/* Popular Games */}
      <section className="section" id="popular">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">✨ Popular Games</h2>

            <Link href="/games" className="section-link">
              View all games →
            </Link>
          </div>

          <div className="game-grid">
            {games.map((game) => (
              <GameCard key={game.href} game={game} />
            ))}
          </div>

        </div>
      </section>

      {/* What is TwoLumi? / Related games */}
      <section className="section">
        <div className="container content-grid">
          <div className="content-card">
            <h2>What is TwoLumi?</h2>

            <p className="game-sub">TwoLumi is a free collection of browser games and conversation prompts for couples. Play on one screen or invite your partner to a private room on a second device. No account or app is required.</p>
            <p className="game-sub">On a call? Trade clues in <Link href="/couple-escape-room">The Last Lighthouse</Link>. On different schedules? Take turns answering a <Link href="/daily-secret-question">daily question</Link> within 48 hours.</p>
          </div>

          <div className="content-card">
            <h2>Related games &amp; questions</h2>

            <div className="pill-grid">
              <Link className="pill" href="/couple-puzzle">
                Couple Puzzle
              </Link>

              <Link
                className="pill"
                href="/would-you-rather-questions-for-couples"
              >
                Would You Rather for Couples
              </Link>

              <Link className="pill" href="/couple-questions">
                Questions to Ask Your Partner
              </Link>

              <Link
                className="pill"
                href="/couple-compatibility-test"
              >
                Relationship Compatibility Test
              </Link>

              <Link
                className="pill"
                href="/relationship-check-in"
              >
                Relationship Check-In
              </Link>

              <Link
                className="pill"
                href="/long-distance-couple-games"
              >
                Long Distance Games
              </Link>

              <Link className="pill" href="/date-night-games">
                Date Night Games
              </Link>

              <Link className="pill" href="/couple-card-game">Conversation cards</Link>
              <Link className="pill" href="/ai-message-helper">Message helper</Link>
              <Link className="pill" href="/open-when">Open When letters</Link>
              <Link className="pill" href="/couple-search">Search all activities</Link>
              <Link className="pill" href="/photo-booth">
                📸 Photo Booth
              </Link>

              <Link className="pill" href="/days-together">
                📆 Days Together
              </Link>

              <Link className="pill" href="/games-for-new-couples">
                Games for New Couples
              </Link>

              <Link
                className="pill"
                href="/games-for-married-couples"
              >
                Games for Married Couples
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
