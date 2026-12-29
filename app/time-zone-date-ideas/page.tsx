import Link from "next/link";
import DateClock from "@/components/DateClock";
import styles from "../together.module.css";

const title = "Long-Distance Date Ideas for Different Time Zones";
const description = "Plan a date with a 10-hour time difference. Try three games by text, a 15-minute breakfast date, and a free time zone planner for your next call.";
const url = "https://twolumi.com/time-zone-date-ideas";
export const metadata = {title, description, alternates:{canonical:url}, openGraph:{title,description,url,type:"article"}};
const ideas = [
  ["A mystery in three sounds", "No overlap", "Record three short sounds from your day, like a kettle, a train door and a squeaky chair. Ask your partner to put them in order and guess where you were. Send the real story when you wake up. Skip anything that records other people talking."],
  ["The $5 window-shopping date", "No overlap", "Choose a theme together, like ‘our first kitchen.’ Each person photographs one thing under $5 they would put in it. No purchases. When both photos are in, decide what you’d cook together using your two finds."],
  ["A postcard from tomorrow", "No overlap", "Before bed, leave a two-line invitation for the next day. Try ‘Find something the color of our first coffee mugs. Send me a picture and a clue about where you found it.’ Your partner replies and picks the next color."],
  ["Breakfast meets dinner", "15 minutes together", "Bring whatever you’re already eating. Spend five minutes describing your day in reverse, five guessing what your partner is looking forward to, and five picking the next date. If someone is running late, swap a picture of your plates and save the guesses for tomorrow."]
];
export default function TimeZoneDates(){
  return <main className={styles.wrap}>
    <Link href="/long-distance-date-ideas">← All long-distance dates</Link>
    <article className={styles.sheet} style={{marginTop:20}}>
      <h1>How do you date with a 10-hour time difference?</h1>
      <p>Pick one activity you can take turns doing while the other person sleeps. Save your shared time for a short call. If your partner is 10 hours ahead, 8 am for you is 6 pm for them. At 8 pm for you, it’s already 6 am the next day for them.</p>
      <p><a href="#date-clock">Check both local times</a> for the actual date. The gap can change when one place switches to daylight saving time.</p>
      <h2>What can we play if our days off never match?</h2>
      {ideas.map(([name,time,body],i)=><section key={name} id={"idea-"+(i+1)}><h3>{name}</h3><p><strong>{time}.</strong> {body}</p></section>)}
      <h2>A week with just one shared break</h2>
      <p>Monday, send the mystery sounds. Tuesday, trade guesses. On Thursday, each pick a kitchen item on your way home. On Sunday, use your shared break to invent a menu. If a shift changes, send a voice note and let the other person finish the menu later.</p>
      <h2>What should I text to suggest it?</h2>
      <blockquote>Can I take you on a tiny date this week? I’ll send three sounds before bed. You can guess when you wake up. If Sunday works, let’s do breakfast and dinner together for 15 minutes.</blockquote>
      <p>Prefer a written prompt? <Link href="/daily-secret-question">Answer a question separately</Link>. If you have more time together, try a <Link href="/video-call-date-ideas">video call date</Link> or a <Link href="/couple-escape-room">two-player escape room</Link>.</p>
    <p>Missing a call? Try an <Link href="/open-when-letter-ideas#letter-7">Open When letter for a canceled date</Link>.</p>
    </article>
    <DateClock/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"ItemList",name:title,url,itemListElement:ideas.map(([name,,description],i)=>({"@type":"ListItem",position:i+1,name,description,url:url+"#idea-"+(i+1)}))})}}/>
  </main>
}
