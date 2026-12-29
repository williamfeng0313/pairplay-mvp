import Journal from "./Journal";
import s from "./journey.module.css";

const title="Long-distance relationship journal for couples";
const description="Try 30 free prompts for couples living apart. Check in with your feelings, sync private notes or share one with your partner and find a way to start your next call.";
export const metadata={title,description,alternates:{canonical:"https://twolumi.com/journey"},openGraph:{title,description,url:"https://twolumi.com/journey"}};

export default function Journey(){
  return <main className={s.page}>
    <header className={s.hero}>
      <span>TWOLUMI JOURNEY · 30 DAYS</span>
      <h1>A little closer,<br/>one day at a time.</h1>
      <p>A long-distance relationship journal for the quiet minutes between calls. Start anywhere. Skip a day whenever you need to.</p>
      <svg aria-hidden="true" viewBox="0 0 300 210">
        <circle cx="173" cy="94" r="61" fill="#fff1bc"/>
        <path d="M0 156 Q90 78 172 140 T310 124 V220 H0" fill="#d79fc4"/>
        <path d="M0 190 Q90 195 170 144 T310 109 V220 H0" fill="#9978b9"/>
        <path d="M0 148 Q54 136 137 177 T310 153 V220 H0" fill="#543c81"/>
        <path d="M47 143 Q65 20 158 73 T256 99" fill="none" stroke="#644381" strokeDasharray="4 6" strokeWidth="2"/>
        {[ [47,143],[256,99] ].map(([x,y])=><g key={x} transform={'translate('+x+' '+y+')'}><path fill="#fff7ec" d="M-13 1v-22l13-12 13 12V1Z"/><path d="M-17-19L0-35l17 16" stroke="#783c64" strokeWidth="5" fill="none"/><path fill="#ef895c" d="M-4 1v-13h8V1Z"/></g>)}
      </svg>
    </header>
    <Journal/>
    <p className={s.foot}>For personal reflection. TwoLumi does not provide therapy. <a href="/privacy">Privacy</a> · <a href="/daily-secret-question">Try a question together →</a></p>
  </main>
}
