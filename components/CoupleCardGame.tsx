"use client";
import { useEffect, useState } from "react";
import { coupleCardCategories, getCardsByCategory, type CoupleCardCategory } from "@/data/coupleCards";
import styles from "./CoupleCardGame.module.css";
function shuffle<T>(items: T[]) { const copy = [...items]; for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; } return copy; }
export default function CoupleCardGame() {
  const [notice, setNotice] = useState("");
  const [category, setCategory] = useState<CoupleCardCategory>("fun");
  const [index, setIndex] = useState(0); const [revealed, setRevealed] = useState(false);
  const [cards, setCards] = useState(() => getCardsByCategory("fun"));
  useEffect(() => { setCards(shuffle(getCardsByCategory("fun"))); }, []);
  const card = cards[index];
  const categoryInfo = coupleCardCategories.find((item) => item.id === category)!;
  function selectCategory(value: CoupleCardCategory) { setNotice(""); setCategory(value); setIndex(0); setRevealed(false); setCards(shuffle(getCardsByCategory(value))); }
  function nextCard() { setNotice(""); setIndex((v) => (v + 1) % cards.length); setRevealed(false); }
  return <div className={styles.wrapper}>
    <section className={styles.categorySection} aria-labelledby="choose-deck">
      <div className={styles.kicker}>CHOOSE YOUR DECK</div><h2 id="choose-deck">What kind of conversation sounds good?</h2><p className={styles.lead}>100 cards in six decks. On different schedules? Pick Reply Later and send one tiny mission.</p>
      <div className={styles.categoryGrid}>{coupleCardCategories.map((item) => <button key={item.id} type="button" aria-pressed={category === item.id} onClick={() => selectCategory(item.id)} className={`${styles.categoryButton} ${category === item.id ? styles.active : ""}`}><span className={styles.emoji}>{item.emoji}</span><strong>{item.label}</strong><small>{item.description}</small></button>)}</div>
    </section>
    <section className={styles.gameSection} aria-live="polite"><div className={styles.progress}><span>{category.toUpperCase()} DECK</span><span>{index + 1} / {cards.length}</span></div>
      <button type="button" className={`${styles.card} ${revealed ? styles.revealed : ""}`} onClick={() => setRevealed((v) => !v)} aria-label={revealed ? "Hide card" : "Reveal card"}><span className={styles.cardInner}><span className={styles.back}><span className={styles.heart}>♥</span><strong>TwoLumi</strong><span>Couple Cards</span><small>Tap to reveal</small></span><span className={styles.front}><span className={styles.cardCategory}>{categoryInfo.emoji} {categoryInfo.label}</span><span className={styles.prompt}>{card.prompt}</span><small>There is no right answer.</small></span></span></button>
      {category === "later" && revealed && <div className={styles.mission}>
        <p>Paste this into your chat. Take turns whenever you’re free.</p>
        <button type="button" className={styles.secondary} onClick={async () => {
          try {
            await navigator.clipboard.writeText(card.prompt + " No rush — reply when you’re free.");
            setNotice("Copied. Ready to paste in your chat.");
          } catch { setNotice("Select the card text to copy it manually."); }
        }}>Copy mission</button>
        <p role="status">{notice}</p>
      </div>}
      <div className={styles.controls}><button type="button" className={styles.secondary} onClick={() => setRevealed((v) => !v)}>{revealed ? "Hide Card" : "Reveal Card"}</button><button type="button" className={styles.primary} onClick={nextCard}>Next Card →</button></div><button type="button" className={styles.reset} onClick={() => { setNotice(""); setIndex(0); setRevealed(false); setCards(shuffle(getCardsByCategory(category))); }}>Shuffle This Deck</button>
    </section>
  </div>;
}
