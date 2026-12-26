import Link from "next/link";
import Letter from "./Letter";
import s from "../keepsake.module.css";
import ActivityGuide, { activityMetadata } from "@/components/ActivityGuide";

export const metadata = activityMetadata("open-when");

export default function Page() {
  return (
    <main className={s.wrap}>
      <Link href="/">← TwoLumi</Link>
      <Letter />
      <Link href="/games">More games for two →</Link>
      <ActivityGuide slug="open-when" />
    </main>
  );
}
