import Link from "next/link";
import styles from "./ActivityGuide.module.css";

const guides = {
  "couple-escape-room": {
    title: "Two-Player Online Escape Room for Couples",
    description: "Play The Last Lighthouse on two devices. Trade clues by voice or text and solve five locks together in a free browser escape room for two.",
    heading: "How do two people play The Last Lighthouse online?",
    intro: "The Last Lighthouse is a cooperative escape room for two players. The Captain has the ship’s log and the Keeper has the lighthouse keys. Each browser shows a different clue for the same lock.",
    steps: [
      "Open a room on one device. Send your partner the invitation link privately and start a call or text chat.",
      "Have your partner open the link in a separate browser and join. The shared timer starts when they join.",
      "Describe what you see, agree on a code and enter it on both devices. Repeat until you have opened all five locks."
    ],
    tip: "How can two players practice before starting?",
    example: "Try this warm-up aloud. Player one reads “Moon = 4, wave = 7, star = 2.” Player two reads “Star, moon, wave.” Agree on a three-digit code before checking the answer: 247. This practice puzzle is separate from the five locks. Your room closes after 24 hours.",
    next: "/long-distance-couple-games", label: "More games to play on two devices"
  },
  "daily-secret-question": {
    title: "Daily Question for Couples with a Private Reveal",
    description: "Answer one question on separate devices. Share a private link and see both answers after you each reply. A TwoLumi round lasts 48 hours.",
    heading: "Can we answer a daily question at different times?",
    intro: "Yes. TwoLumi’s Daily Secret Question gives two people the same prompt. Each person answers independently. Both replies become visible once the second person answers, so you can play across time zones.",
    steps: [
      "Write your answer before asking your partner what they think. Include one detail that brings a memory back.",
      "Copy the invitation and send it directly to your partner. The first person to reply through the link takes the second seat.",
      "Return in the same browser to compare answers before the round expires, 48 hours after creation."
    ],
    tip: "What could a round sound like?",
    example: "Example prompt: “Which ordinary moment from our last visit would you repeat?” One answer might be “Picking peaches at the market.” The other might be “Walking home with juice on our sleeves.” Ask what made that moment stick.",
    next: "/questions-for-long-distance-couples", label: "Browse 100 long-distance questions"
  },
  "next-hug": {
    title: "Long-Distance Relationship Countdown for Two",
    description: "Count down to your next visit in two time zones. Set a local meeting time, share a countdown link and download a reunion card with TwoLumi.",
    heading: "How do we count down to a visit in different time zones?",
    intro: "Our Next Hug counts down to one shared moment. Enter the reunion time in your device’s local time zone. Your partner sees that same instant in their own time zone when they open the link.",
    steps: [
      "Choose the moment you will meet. If you are using a flight arrival time, check which local time the ticket shows.",
      "Convert that time to your device’s zone before starting the countdown. Check the date too, especially for overnight flights.",
      "Copy the countdown link and ask your partner to check the time on their phone. Send a new link if your plans change."
    ],
    tip: "What happens if the dates differ?",
    example: "A reunion at 11 pm on Friday in Jakarta is midnight on Saturday in Singapore. The dates differ by a day, but the number of hours left should match. The link contains the meeting time, so you can keep your travel itinerary separate.",
    next: "/days-together", label: "Count the days since you first met"
  },
  "open-when": {
    title: "Open When Letters Online for Long-Distance Couples",
    description: "Write a digital Open When letter, schedule a future opening or let your partner choose. See examples and learn how the private link works.",
    heading: "How do you send an Open When letter online?",
    intro: "An Open When letter is a note for a specific moment in your partner’s life. On TwoLumi you can leave the opening time up to them or choose a future date within a year.",
    steps: [
      "Name a moment your partner will recognize, such as “Open when the train pulls away.”",
      "Write a memory and a small invitation. Leave the time blank for a mood-based letter, or schedule it for an occasion.",
      "Seal the letter and copy the link before leaving. It contains the only key. Share it privately and keep it out of public posts."
    ],
    tip: "What should I write after a goodbye?",
    example: "“Open when you miss our mornings. I found your tiny shopping list in my coat. You wrote ‘coffee’ twice. Tomorrow I’ll take my mug to the window at eight. Send me a picture of your view.” The link lasts 30 days from the scheduled opening, or from creation for an unscheduled note.",
    next: "/long-distance-date-ideas", label: "Plan your next long-distance date"
  }
};

type Activity = keyof typeof guides;
const site = "https://twolumi.com";

export function activityMetadata(slug: Activity) {
  const { title, description } = guides[slug];
  const url = site + "/" + slug;
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "TwoLumi", type: "website" as const },
    twitter: { card: "summary" as const, title, description } };
}

export default function ActivityGuide({ slug }: { slug: Activity }) {
  const g = guides[slug];
  const url = site + "/" + slug;
  const schema = {
    "@context": "https://schema.org", "@type": "WebPage", url,
    name: g.title, description: g.description, inLanguage: "en",
    isPartOf: { "@id": site + "/#website" },
    mainEntity: { "@type": "WebApplication", name: g.title, url,
      applicationCategory: "EntertainmentApplication", operatingSystem: "Web browser",
      description: g.intro }
  };
  return <section className={styles.guide} aria-labelledby="how-to">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <h2 id="how-to">{g.heading}</h2>
    <p>{g.intro}</p>
    <ol>{g.steps.map(step => <li key={step}>{step}</li>)}</ol>
    <h3>{g.tip}</h3>
    <p>{g.example}</p>
    {slug === "couple-escape-room" && <>
      <h3>Can we play without a voice call?</h3>
      <p>Yes. Keep a text chat open alongside the game. Start each message with the lock number so a delayed reply won’t send you back to an earlier clue. Describe symbols from left to right and include repeated shapes.</p>
      <h3>What if we get stuck?</h3>
      <p>Swap jobs for a minute. Have the person who suggested the code read out the evidence while the other explains the order. Before entering it, compare your digits one at a time. For a shorter break, try <Link href="/this-or-that-for-couples">This or That</Link>.</p>
    </>}
    {slug === "daily-secret-question" && <>
      <h3>How do we keep the conversation going after the reveal?</h3>
      <p>Each pick one detail from the other person’s answer. Try asking “What happened just before that?” or “What would we do differently next time?” If your partner is asleep, leave a voice note they can hear in the morning.</p>
      <h3>What if I want to think before I reply?</h3>
      <p>Write a private reflection in <Link href="/journey">your relationship journal</Link> first. If you would rather talk live, draw a <Link href="/couple-card-game">conversation card</Link> on your next call. Keep the invitation link between the two of you.</p>
    </>}
    <Link href={g.next}>{g.label} →</Link>
  </section>;
}
