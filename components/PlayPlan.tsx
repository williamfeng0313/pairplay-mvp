import Link from "next/link";
import s from "./PlayPlan.module.css";

const plans = {
  games: {
    title: "Which online game should we play as a couple?",
    intro: "Choose by how you want to spend the next few minutes. For a quick laugh, share one screen. For a puzzle, grab two devices. For a surprise, play in turns.",
    picks: [
      ["One screen", "This or That", "/this-or-that-for-couples", "Count to three, point to your picks and explain the first answer that surprised you."],
      ["Two browsers", "The Last Lighthouse", "/couple-escape-room", "Read your clues aloud over a call. Both of you need to enter a code to open each lock."],
      ["Different schedules", "Daily Secret Question", "/daily-secret-question", "Leave a reply before work. Your partner has until the 48-hour round ends to answer and reveal both replies."]
    ]
  },
  apart: {
    title: "Long-distance relationship games for different schedules",
    intro: "If your waking hours barely overlap, choose a game you can pause between messages. When you have a call booked, try a challenge where each person has information the other needs.",
    picks: [
      ["By text", "Guess my answer", "/couple-questions", "Send one question and each predict the other person’s answer. Reveal your own answers in voice notes."],
      ["On a video call", "Two-player online escape room", "/couple-escape-room", "Open the invitation in separate browsers. Take turns describing a clue without showing your screen."],
      ["Between calls", "A letter with a clue", "/open-when", "Hide a hint about a future date in a letter. Ask your partner to guess the plan before your next call."]
    ]
  },
  questions: {
    title: "Three couple questions to ask tonight",
    intro: "Start with something easy to picture. Take turns answering the same question, then ask one follow-up before choosing another. Either person can pass.",
    picks: [
      ["Playful", "What would our two-person food truck sell?", "/this-or-that-for-couples", "Follow up with “Which of us would be trusted with the menu?”"],
      ["Personal", "When did you feel especially understood by me this week?", "/daily-secret-question", "Ask “What was the little detail that made a difference?” Try answering separately before you compare."],
      ["Looking ahead", "What ordinary Tuesday would you love us to have a year from now?", "/questions-for-long-distance-couples", "Ask “Which part could we try this week, even from different cities?”"]
    ]
  },
  dates: {
    title: "How do we plan a free long-distance date tonight?",
    intro: "Try this 30-minute virtual date with just a call and two browsers. Each person brings one object from their day. Agree on a start time and pick who goes first.",
    picks: [
      ["First 5 minutes", "Show and tell", "/couple-questions", "Hold up your object. Let your partner guess why you chose it, then tell the story behind it."],
      ["Next 20 minutes", "A shared challenge", "/couple-escape-room", "Try to open the first two locks together. Swap who leads after each lock. You can return in the same browsers within the room’s 24-hour window."],
      ["Last 5 minutes", "Choose your next date", "/next-hug", "Each suggest a place to go on your next visit. If you know the date, make a countdown you can both open."]
    ]
  }
};

export default function PlayPlan({ topic }: { topic: keyof typeof plans }) {
  const plan = plans[topic];
  return <section className={s.plan} aria-labelledby="play-plan">
    <h2 id="play-plan">{plan.title}</h2>
    <p>{plan.intro}</p>
    <div>{plan.picks.map(([label, name, href, detail]) =>
      <article key={label}><strong>{label}</strong><h3>{name}</h3><p>{detail}</p>
        <Link href={href}>{topic === "questions" ? (label === "Personal" ? "Try a private reveal" : "Explore more prompts") : "Open activity"} →</Link>
      </article>)}</div>
  </section>
}
