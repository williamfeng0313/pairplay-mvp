import Helper from "./Helper";
import s from "../together.module.css";

const title = "AI Message Helper & Date Planner for Couples | TwoLumi";
const description = "Find words for a missed call, a quiet day or a difficult conversation. Draft a message, start a conversation or plan a virtual date with optional AI.";
const url = "https://twolumi.com/ai-message-helper";
export const metadata = {title:{absolute:title},description,alternates:{canonical:url},openGraph:{title,description,url}};

export default function Page() {
  return <main className={s.wrap}>
    <a href="/">← TwoLumi</a>
    <section className={s.sheet} data-clarity-mask="true">
      <div className={s.tag}>LONG-DISTANCE COUPLES · MESSAGE HELPER</div>
      <h1>Find the words.</h1>
      <p>Draft a message to your partner, start a conversation or plan a virtual date together. Use free templates or choose AI help in English. You decide what to share.</p>
      <Helper />
    </section>
    <h2>What can I say after a missed call?</h2>
    <p style={{lineHeight:1.7}}>Name what happened, say how you felt and ask for one small thing. Try “I missed our call tonight. Would a voice note be easier this week?” Give them room to suggest another time.</p>
    <p style={{lineHeight:1.7}}>This writing tool is for everyday conversations. It cannot assess your safety or provide therapy. If you feel unsafe, seek support from someone you trust or a local support service. In immediate danger, contact local emergency services.</p>
    <a href="/relationship-check-in">Ready to talk together? Try a relationship check-in →</a>
  </main>;
}
