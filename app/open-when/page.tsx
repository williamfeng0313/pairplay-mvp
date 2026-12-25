import Link from "next/link";
import Letter from "./Letter";
import s from "../keepsake.module.css";
export const metadata = {
  "title": "Open When Letters for Long Distance Couples",
  "description": "Seal a letter for someone you love. Pick a moment or schedule a future opening and send a private link.",
  "alternates": {
    "canonical": "https://twolumi.com/open-when"
  }
};
export default function Page(){return <main className={s.wrap}><Link href="/">← TwoLumi</Link><Letter /><Link href="/games">More games for two →</Link></main>}
