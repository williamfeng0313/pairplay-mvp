"use client";

import { useState } from "react";
import styles from "../together.module.css";

const turns = [
  ["First storyteller", "Pick something within reach that you’ve kept for a reason. Don’t name it yet.", "Give three clues"],
  ["First storyteller", "Describe how it feels, one tiny detail, and when it came into your life. Pause between clues.", "Time to guess"],
  ["Listener", "Guess two things. “I think it’s a ___, and you kept it because ___.”", "Reveal the story"],
  ["First storyteller", "Name the object and tell the moment behind it. Listener, give the exhibit a funny title.", "Swap roles"],
  ["Second storyteller", "Your turn. Pick another object. What does it feel like? What detail stands out? When did you get it?", "Time to guess"],
  ["New listener", "What’s the object? Why do you think your partner still has it?", "Reveal the story"],
  ["Second storyteller", "Reveal your object and share its story. Let your partner name this exhibit too.", "Finish the tour"],
  ["Both of you", "You’ve got two exhibits. What would you call your museum? Pick a name together before you hang up.", "Play again"],
];

export default function MuseumTurns() {
  const [step, setStep] = useState(0);
  const [role, prompt, action] = turns[step];
  return (
    <div>
      <div aria-live="polite" aria-atomic="true">
        <small>{step < 4 ? "Round 1 of 2" : step < 7 ? "Round 2 of 2" : "Tour complete"} · {role}</small>
        <p>{prompt}</p>
      </div>
      <button type="button" onClick={() => setStep((step + 1) % turns.length)}>{action}</button>
      {step > 0 && <button type="button" className={styles.light} onClick={() => setStep(step - 1)}>Back</button>}
    </div>
  );
}
