import Link from "next/link";
import Lighthouse from "./Lighthouse";
import s from "../keepsake.module.css";
export const metadata = {
  "title": "Couple Escape Room | The Last Lighthouse",
  "description": "Play a two-player escape room across two phones. Trade clues, solve five locks and reunite at the lighthouse.",
  "alternates": {
    "canonical": "https://twolumi.com/couple-escape-room"
  }
};
export default function Page(){return <main className={s.wrap}><Link href="/">← TwoLumi</Link><Lighthouse /><Link href="/games">More games for two →</Link></main>}
