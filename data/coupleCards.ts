export type CoupleCardCategory = "fun" | "deep" | "memories" | "future" | "challenge" | "later";
export type CoupleCard = { id: string; category: CoupleCardCategory; prompt: string };
export const coupleCardCategories = [
  { id: "fun", label: "Fun", emoji: "😂", description: "Light questions and playful moments." },
  { id: "deep", label: "Deep", emoji: "💬", description: "Questions that invite a meaningful conversation." },
  { id: "memories", label: "Memories", emoji: "❤️", description: "Look back at moments you have shared." },
  { id: "future", label: "Future", emoji: "✨", description: "Dream about things you could do together." },
  { id: "challenge", label: "Challenge", emoji: "🎯", description: "Small, positive challenges for two." },
  { id: "later", label: "Reply Later", emoji: "🌙", description: "Tiny missions for different schedules." },
] satisfies Array<{id: CoupleCardCategory; label: string; emoji: string; description: string}>;
const prompts: Record<CoupleCardCategory, string[]> = {
  later: [],
  fun: ["What is one silly thing we both find funny?", "If we had to eat one meal together for a week, what would you choose?", "Which of us would survive longer in a zombie movie?", "What fictional couple reminds you a little of us?", "If we could switch lives for one day, what would you try first?", "What is the most random thing you would like us to do together?", "Which song would be funniest as the soundtrack of our relationship?", "What harmless habit of mine would you turn into a meme?", "If we opened a small business together, what would we sell?", "What game show would we be surprisingly good at as a team?"],
  deep: ["What helps you feel emotionally safe with me?", "What is something you wish I understood better about you?", "When do you feel most connected to me?", "What kind of support means the most to you when you are stressed?", "What is one thing we have learned about each other recently?", "What does quality time look like for you right now?", "What is something you want us to communicate about more openly?", "What makes you feel appreciated in everyday life?", "What does a healthy disagreement look like to you?", "What is one small change that could make our time together better?"],
  memories: ["What was your first impression of me?", "Which moment together would you happily experience again?", "What is a small memory of us that still makes you smile?", "What was our funniest misunderstanding?", "Which place we have visited together stands out most to you?", "What is one ordinary day with me that became unexpectedly special?", "What was one of our best conversations?", "Which photo or message from us would you save forever?"],
  future: ["What is one place you would love for us to visit together?", "What kind of home would feel comfortable for us?", "What is one new skill or hobby we could learn together?", "What would your ideal slow weekend with me look like?", "What is one tradition you would like us to create?", "What is one experience you hope we have in the next year?", "If we planned a surprise day for each other, what should it include?", "What is one shared goal that would be exciting to work toward?"],
  challenge: ["Give each other a sincere compliment that is not about appearance.", "Describe your partner in three words, then explain one of them.", "Take turns naming one thing you appreciate about the other person.", "Create a two-minute imaginary date using only things available near you.", "Tell your partner one tiny thing they did recently that mattered to you.", "Choose a song for your partner and explain why it fits them.", "Plan one small surprise you can do for each other this week.", "Finish this sentence: I feel lucky that we..."],
};
prompts.fun.push(
  "If my laugh were a ringtone, who would use it?",
  "Pitch our last awkward moment as a movie trailer.",
  "Which of my habits would confuse a visiting alien?",
  "Name a snack that captures our texting style.",
  "If we ran a hotel, what would guests complain about?",
  "What would my coffee mug say about me in court?",
  "Invent a ridiculous award I could win this week.",
  "Which two objects in our rooms should go on a date?",
  "What would be our worst possible matching tattoo?",
  "Give our last video call a dramatic episode title.",
);
prompts.deep.push(
  "What do you wish I understood about your busiest hour?",
  "When does a quick check-in feel like pressure?",
  "How can I tell when you want advice instead of comfort?",
  "What does a good apology sound like in your own words?",
  "What part of your routine do you want to keep just yours?",
  "When did you feel trusted by me without having to ask?",
  "What is a small boundary that helps you rest?",
  "Which part of planning visits feels least fair right now?",
  "What would help a cancelled plan feel less disappointing?",
  "When do you most want company without conversation?",
);
prompts.memories.push(
  "Which ordinary errand together do you miss?",
  "Recall a joke that made no sense to anyone else.",
  "What was the first thing you noticed about my voice?",
  "Which message arrived just when you needed it?",
  "When did a bad plan turn into a good memory?",
  "Name a place that still reminds you of a call we had.",
  "Which tiny detail from our early days surprised you?",
  "When did a quiet moment first feel comfortable?",
);
prompts.future.push(
  "How would we divide a weekend between friends and us?",
  "What would a trial week in the same city look like?",
  "Which visit expense should we plan for first?",
  "What could make our first day apart after a visit easier?",
  "Who would you want me to meet on an ordinary Tuesday?",
  "Imagine a shared home. Which corner would be yours?",
  "What should we try for a week before making it a habit?",
  "How would you celebrate a milestone on a tiny budget?",
);
prompts.challenge.push(
  "Describe a favorite photo without showing it. Can I guess?",
  "Find something round in ten seconds. Give it a name.",
  "Take turns adding one word to a ten-word love story.",
  "Make a three-sound tour of your room. Let me guess each sound.",
  "Draw tomorrow’s ideal breakfast in thirty seconds.",
  "Teach me one phrase you use with your oldest friend.",
  "Pick a color. Race to find three things that match.",
  "Act out an everyday task in slow motion until I guess it.",
);
prompts.later.push(
  "Send a photo of a tiny detail you noticed today. I’ll reply with mine.",
  "Leave a ten-second weather report for your mood. I’ll send mine back.",
  "Send one sentence to start a story. I’ll add the next when I wake up.",
  "Share a sound from your day without naming it. I’ll guess first.",
  "Pick a color for tomorrow. Let’s each find it on our walk.",
  "Describe today in three emojis. I’ll try to decode them.",
  "Share one small win. I’ll write a tiny celebration speech.",
  "Send the first line of a postcard from an imaginary trip. I’ll finish it.",
  "Show me a snack from your day. I’ll suggest a drink to pair with it.",
  "Send an object in close-up. I’ll guess before you reveal it.",
  "Leave me a choice between two tiny plans for our next call.",
  "Name one thing you’d like me to ask about when we next talk.",
);
export const coupleCards: CoupleCard[] = (Object.keys(prompts) as CoupleCardCategory[]).flatMap((category) => prompts[category].map((prompt, i) => ({ id: `${category}-${i + 1}`, category, prompt })));
export function getCardsByCategory(category: CoupleCardCategory) { return coupleCards.filter((card) => card.category === category); }
