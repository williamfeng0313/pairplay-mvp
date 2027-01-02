import MuseumTurns from "./MuseumTurns";
import Link from "next/link";
import styles from "../together.module.css";

const title = "5 Long-Distance Date Ideas for Video or Voice Calls";
const description = "Play a five-minute audio museum with your cameras off. Trade three clues, guess the story behind an object, or try four more free long-distance date ideas.";
const url = "https://twolumi.com/video-call-date-ideas";
export const metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: "article" },
};
const ideas = [
  ["5 min", "Give a tiny photo tour", "Each pick a photo you took this week but never sent. Show it without context. Ask, “What do you think happened right before this?” Then tell the story and swap. For a voice-only version, take turns sharing three clues about an object and guessing why your partner kept it.", "/questions-for-long-distance-couples", "Find another conversation starter"],
  ["5 min", "Guess the little things", "Finish this sentence for your partner: “If you had a surprise hour off tomorrow, you’d…” Write your guesses before either of you speaks. Compare the answers and pick one small thing you could actually do this week.", "/same-answer", "Try Same Answer"],
  ["10 min", "Order from an imaginary café", "Take turns being the host. Invent two drinks and a snack using only things in your kitchen. Give each a name that references a shared memory. Let your date choose and explain which memory gave it away.", "/couple-card-game", "Draw a card for the next round"],
  ["20+ min", "Solve a lighthouse mystery", "Keep your call running and open the game in two browsers. One person creates a room and sends the private link. Describe the clues on your own screens without sharing them. You both need to enter each code to open all five locks.", "/couple-escape-room", "Play The Last Lighthouse"],
  ["Any time", "Trade one question across time zones", "If one of you is heading to bed, skip the live date. Try “What ordinary moment today would you have liked me to be there for?” Leave a voice note and let your partner reply in the morning. For a surprise, try the daily prompt below. Both replies stay hidden until you’ve each answered.", "/daily-secret-question", "Answer today’s question"],
];
export default function VideoDates() {
  return <main className={styles.wrap}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
      "@context":"https://schema.org", "@type":"ItemList", name:title, url,
      itemListElement:ideas.map(([,name,description],i)=>({"@type":"ListItem",position:i+1,name,description,url:url+"#date-"+(i+1)}))
    })}} />
    <Link href="/long-distance-date-ideas">← All long-distance date ideas</Link>
    <article className={styles.sheet} style={{marginTop:20}}>
      <h1>What do you do when video calls get boring?</h1>
      <p>Try a five-minute photo tour. Each of you picks one unsent photo, guesses the story behind the other person’s picture and then hears what really happened. You can start without downloading anything.</p>
      <p>Cameras off tonight? <a href="#audio-museum">Play the five-minute audio museum →</a></p>
      <p style={{textAlign:"center",padding:"12px"}}><Link href="/time-zone-date-ideas">Different time zones? Try three games you can play while your partner sleeps.</Link></p>
      <nav aria-label="Choose a mini date">{ideas.map(([time,name],i)=><p key={name}><a href={"#date-"+(i+1)}>{time} · {name}</a></p>)}</nav>
      {ideas.map(([time,name,body,href,label],i)=><section key={name} id={"date-"+(i+1)} style={{scrollMarginTop:128,borderTop:"1px solid #e5d5e0",paddingBlock:20}}>
        <small>{time}</small><h2>{i+1}. {name}</h2><p>{body}</p><Link href={href}>{label} →</Link>
        {i === 0 && (
          <section id="audio-museum" aria-labelledby="museum-question"
            style={{scrollMarginTop: 110, marginTop: 24, padding: "clamp(16px,4vw,30px)", background: "#fff", borderRadius: 20, border: "1px solid #e5d5e0"}}>
            <h3 id="museum-question" style={{fontSize: "clamp(21px,4vw,28px)", lineHeight: 1.2, margin: 0}}>
              What can we do on a call with our cameras off?
            </h3>
            <p>Play <strong>Audio Museum</strong>. Each of you picks an object, gives three clues and lets the other guess what it is and why it matters. Tell the story, then swap. Allow about two minutes each and a minute to name your museum.</p>
            <p>Start with “Want to see if you can guess the one thing on my desk I’d never throw away?”</p>
            <details>
              <summary style={{cursor:"pointer", color:"#6337a0", fontWeight:700, paddingBlock:12}}>Try a practice round</summary>
              <p>“It’s made of paper. It has a time printed on it. I saved it from the morning we missed our train.”</p>
              <details>
                <summary style={{cursor:"pointer", color:"#6337a0", fontWeight:700, paddingBlock:12}}>Check your guess</summary>
                <p>“It’s the receipt from the café next door. We split a stack of pancakes and planned our next trip on a napkin.”</p>
              </details>
            </details>
            <h4 style={{marginBottom:0}}>Your turn</h4>
            <p>Keep your call open. One person taps through the prompts and reads them aloud for both of you. TwoLumi doesn’t need your microphone or camera.</p>
            <MuseumTurns />
            <p><strong>Can’t call at the same time?</strong> Send the three clues in a voice note. Wait for both guesses before sending the story. Then swap, or try <Link href="/time-zone-date-ideas">another date across time zones</Link>.</p>
          </section>
        )}
      </section>)}
      <h2>Before you hang up</h2>
      <p>Ask, “Which part would you want to do again?” Pick a time for your next call, or <Link href="/next-hug">count down to your next visit</Link>.</p>
    </article>
  </main>;
}
