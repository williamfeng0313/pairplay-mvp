import {NextRequest,NextResponse} from "next/server";
import {verified} from "@/lib/membership";

export async function GET(req:NextRequest){
  const user=await verified(req).catch(()=>null);
  return NextResponse.json({signedIn:!!user},{headers:{"Cache-Control":"private, no-store"}});
}
