import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Database } from "@cloudflare/workers-types";
import { NextRequest, NextResponse } from "next/server";
import { createHash, randomUUID } from "node:crypto";
import { longDistanceQuestionGroups } from "@/data/longDistanceQuestions";
import { consumeRateLimit } from "@/lib/rateLimit";

const prompts = longDistanceQuestionGroups.flatMap(group => group.questions);
const day = 86400000;
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
type Pair = {
  question: string; expires: number; owner: string; partner: string | null;
  first_reply: string; second_reply: string | null;
};
function reply(data: object, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}
export async function POST(req: NextRequest) {
  const invalid = () => reply({error:"Check the invitation or your answer."},400);
  if (!req.headers.get("content-type")?.startsWith("application/json") ||
      Number(req.headers.get("content-length")) > 8192) return invalid();
  const body = await req.json().catch(()=>null);
  const now = Date.now();
  const today = Math.floor(now / day);
  const question = prompts[(today * 37) % prompts.length];
  if (body?.action === "today") return reply({question, today});
  if (!body || typeof body.key !== "string" || !uuid.test(body.key)) return invalid();
  const key = createHash("sha256").update(body.key).digest("hex");
  const answer = typeof body.answer === "string" ? body.answer.trim() : "";
  const writing = body.action === "create" || body.action === "answer";
  if (writing && (!answer || answer.length > 500)) return invalid();
  try {
    const {env} = getCloudflareContext();
    const db = (env as CloudflareEnv & {DAILY_DB:D1Database}).DAILY_DB;
    if (writing && !(await consumeRateLimit(req,"daily_write",40,3600)).allowed)
      return reply({error:"Too many submissions. Try again later."},429);
    if (body.action === "create") {
      if (body.today !== today) return reply({error:"A new day has started. Reload for today’s question."},409);
      const id = randomUUID(), expires = now + 2*day;
      await db.batch([
        db.prepare("DELETE FROM daily_pairs WHERE expires <= ?").bind(now),
        db.prepare("INSERT INTO daily_pairs (id,question,owner,first_reply,expires) VALUES(?,?,?,?,?)").bind(id,question,key,answer,expires)
      ]);
      return reply({id,expires,question,role:"owner"});
    }
    const id = body.id;
    if (typeof id !== "string" || !uuid.test(id)) return invalid();
    if (body.action === "answer") {
      await db.prepare("UPDATE daily_pairs SET partner=?, second_reply=? WHERE id=? AND expires>? AND owner<>? AND partner IS NULL")
        .bind(key,answer,id,now,key).run();
    } else if (body.action !== "read") return invalid();
    const row = await db.prepare("SELECT * FROM daily_pairs WHERE id=? AND expires>?").bind(id,now).first<Pair>();
    if (!row) return reply({error:"This invitation has expired or is invalid."},404);
    const host = row.owner === key;
    if (row.partner && !host && row.partner !== key)
      return reply({error:"Both places are taken. Return on the original browser."},403);
    const result = {id,question:row.question,expires:row.expires,role:host?"owner":"guest"};
    if (!row.partner) return reply(result);
    return reply({...result,mine:host?row.first_reply:row.second_reply,theirs:host?row.second_reply:row.first_reply});
  } catch {
    return reply({error:"Could not reach the question room. Please try again."},503);
  }
}
