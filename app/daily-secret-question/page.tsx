import Secret from "./Secret";
import ActivityGuide, { activityMetadata } from "@/components/ActivityGuide";

export const metadata = activityMetadata("daily-secret-question");

export default function Page() {
  return <Secret><ActivityGuide slug="daily-secret-question" /></Secret>;
}
