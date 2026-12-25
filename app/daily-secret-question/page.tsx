import Secret from "./Secret";
export const metadata = {
  "title": "Daily Secret Question for Couples",
  "description": "Answer one question apart. Reveal both replies together in a private 48-hour room.",
  "alternates": {
    "canonical": "https://twolumi.com/daily-secret-question"
  }
};
export default function Page(){return <Secret />}
