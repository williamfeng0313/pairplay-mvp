export const tasks = {
  rewrite: "Rewrite my message",
  talk: "Help me start a conversation",
  date: "Plan a long-distance date",
};
export type Task = keyof typeof tasks;
export const tones = ["Warm","Direct","Short"];
export const risk = /\b(suicid\w*|self[- ]?harm\w*|hurt myself|kill (myself|you|me|them|her|him)|end my life|want to die|unsafe|afraid of|blackmail\w*|stalk\w*|threat\w*|abus\w*|hit me|hits me|rape\w*|chok\w*|coerc\w*|violence|overdose|beat me|forced me)\b/i;
export const dateTemplate = "Try a free photo date. Spend 2 minutes finding an unsent photo each, 6 minutes guessing the stories behind them, then 2 minutes picking a photo to take tomorrow.";
export const talkTemplate = "Start with one thing you noticed and how you felt. Ask an open question, then give them time to answer.";
