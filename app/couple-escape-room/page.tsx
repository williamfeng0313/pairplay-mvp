import Link from "next/link";
import Lighthouse from "./Lighthouse";
import s from "../keepsake.module.css";
import ActivityGuide, { activityMetadata } from "@/components/ActivityGuide";

export const metadata = activityMetadata("couple-escape-room");

export default function Page() {
  return (
    <main className={s.wrap}>
      <Link href="/">← TwoLumi</Link>
      <Lighthouse />
      <Link href="/games">More games for two →</Link>
      <ActivityGuide slug="couple-escape-room" />
    </main>
  );
}
