import Hug from "./Hug";
import ActivityGuide, { activityMetadata } from "@/components/ActivityGuide";

export const metadata = activityMetadata("next-hug");

export default function Page() {
  return <Hug><ActivityGuide slug="next-hug" /></Hug>;
}
