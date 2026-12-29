import Link from "next/link";
import {letters} from "./letters";
import s from "../together.module.css";

const title="9 Open When Letter Ideas for Long-Distance Couples";
const description="Read nine short Open When letter examples for missed calls, birthdays and sleepless nights. Choose one, add a shared memory and make a digital letter.";
const url="https://twolumi.com/open-when-letter-ideas";
export const metadata={title,description,alternates:{canonical:url},openGraph:{title,description,url,type:"article"}};

export default function Page(){
  const items=letters.map(([moment,text],i)=>({"@type":"ListItem",position:i+1,name:"Open when "+moment,description:text,url:url+"#letter-"+(i+1)}));
  return <main className={s.wrap}>
    <Link href="/open-when">← Open When letter maker</Link>
    <article className={s.sheet}>
      <h1>{title}</h1>
      <p>Choose a moment your partner might face while you’re apart. Start with one detail only the two of you know, then offer something they can do without waiting for a reply.</p>
      <p>For example, replace “I miss you” with “I still put two mugs on the counter on Sundays.” Change the mug, the day or the whole sentence until it sounds like you.</p>
      {letters.map(([moment,text],i)=><section key={moment} id={"letter-"+(i+1)}>
        <h2>{i+1}. Open when {moment}</h2><p>{text}</p>
        <Link href={"/open-when?example="+(i+1)}>Personalize letter {i+1} →</Link>
      </section>)}
      <h2>Which letters should I write first?</h2>
      <p>Try three envelopes. Write one for the trip home, one for a hard workday and one for the next visit. Ask which your partner liked before writing a larger set.</p>
      <p>Need a shared memory to write about? Try a <Link href="/time-zone-date-ideas">date across time zones</Link> or swap <Link href="/questions-for-long-distance-couples">long-distance questions</Link>.</p>
    </article>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"ItemList",name:title,url,itemListElement:items})}}/>
  </main>
}
