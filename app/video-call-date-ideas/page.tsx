import Link from "next/link";
import styles from "../together.module.css";

const title = "What to Do When Video Calls Get Boring: 5 Mini Dates";
const description = "Five free video call date ideas for long-distance couples, from a five-minute photo tour to a two-phone escape room. Includes prompts for quiet days.";
const url = "https://twolumi.com/video-call-date-ideas";
export const metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, type: "article" },
};
const ideas = [
  ["5 min", "Give a tiny photo tour", "Each pick a photo you took this week but never sent. Show it without context. Ask, “What do you think happened right before this?” Then tell the story and swap. Camera off? Describe the scene one detail at a time.", "/questions-for-long-distance-couples", "Find another conversation starter"],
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
      <p>Pick a mini date by the time you have. The timings are suggestions, so stop after one round if you’re tired.</p>
      <p style={{textAlign:"center",padding:"12px"}}><Link href="/time-zone-date-ideas">Different time zones? Try three games you can play while your partner sleeps.</Link></p>
      <nav aria-label="Choose a mini date">{ideas.map(([time,name],i)=><p key={name}><a href={"#date-"+(i+1)}>{time} · {name}</a></p>)}</nav>
      {ideas.map(([time,name,body,href,label],i)=><section key={name} id={"date-"+(i+1)} style={{scrollMarginTop:128,borderTop:"1px solid #e5d5e0",paddingBlock:20}}>
        <small>{time}</small><h2>{i+1}. {name}</h2><p>{body}</p><Link href={href}>{label} →</Link>
      </section>)}
      <h2>Before you hang up</h2>
      <p>Ask, “Which part would you want to do again?” Pick a time for your next call, or <Link href="/next-hug">count down to your next visit</Link>.</p>
    </article>
  </main>;
}
