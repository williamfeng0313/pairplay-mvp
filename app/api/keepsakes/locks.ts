// Only this server module sees both clues and the solution.
export function lock(seed:number,stage:number){
  const n=(index:number)=>Math.floor(seed/10**index)%10;
  const lights=["amber","blue","green","white"];
  const rotation=n(0)%4;
  const order=lights.map((_,i)=>lights[(rotation+i*3)%4]);
  const digits=lights.map((_,i)=>(n(1)+i*3)%10);
  const start=10+n(2), minute=n(3)*5, duration=35+n(4)*10;
  const end=start*60+minute+duration;
  const cells="ABCDEFGHIJKLMNPQRSTUVWXYZ".split("").map((_,i)=>"ABCDEFGHIJKLMNPQRSTUVWXYZ"[(i+seed)%25]);
  const path=[n(5),10+n(6),20+n(7)%5,(n(5)+1+n(8)%9)%10];
  const words=["TIDE","MOON","WAVE","SAIL","GLOW","STAR","WIND","MIST","REEF","DUSK"];
  const word=words[n(6)];
  const lines=word.split("").map((c,i)=>"ABCDEFGHIJKLMNOPQRSTUVWXYZ"[(c.charCodeAt(0)-65+1+n(7)+i)%26]);
  const dials=[n(8),n(5),n(2),n(4)];
  const steps=[1+n(3),-1-n(6),1+n(1),-1-n(7)];
  return [
    {name:"The signal pier",story:"The last ferry has gone. Four lamps blink across the water. Match each flash to a digit.",
      a:"Lamp key · "+lights.map((l,i)=>l+" = "+digits[i]).join(" · "),
      b:"Flash order · "+order.join(" → "),
      hint:"Read the lamp key in flash order, including any zero.",answer:order.map(l=>digits[lights.indexOf(l)]).join("")},
    {name:"The tide gate",story:"The gate accepts the arrival time of the rescue boat. Enter four digits on a 24-hour clock.",
      a:"The boat left at "+start+":"+String(minute).padStart(2,"0")+". Add a 12-minute stop at the buoy.",
      b:"Sailing time is "+duration+" minutes. The captain’s log excludes all stops.",
      hint:"Add the stop and sailing time to departure. Carry 60 minutes into the next hour.",answer:String(Math.floor((end+12)/60))+String((end+12)%60).padStart(2,"0")},
    {name:"The flooded archive",story:"The chart is soaked, but a route survives. Read four letters from the grid.",
      a:"Chart · columns 1–5, left to right\n"+[0,1,2,3,4].map(i=>"Row "+(i+1)+"   "+cells.slice(i*5,i*5+5).join("  ")).join("\n"),
      b:"Read row first, column second.\n"+path.map(i=>"("+ (1+Math.floor(i/5))+", "+(1+i%5)+")").join(" → "),
      hint:"The upper left cell is (1, 1). Keep the route order.",answer:path.map(i=>cells[i]).join("")},
    {name:"The radio loft",story:"A four-letter word will wake the lighthouse radio. The transmitter moved each letter forward.",
      a:"Received letters · "+lines.join("  ")+"\nEach letter moved one more place than the previous one.",
      b:"The FIRST letter moved forward "+(1+n(7))+" places. Undo each move, wrapping from A to Z.",
      hint:"Move backward through the alphabet. For example, with a first shift of 2, C E G I becomes A B C D.",answer:word},
    {name:"The lantern room",story:"Set four dials to light the way home. The numbers loop from 9 to 0 in either direction.",
      a:"Initial settings · "+dials.join("  ")+"\nOn dials 2 and 4 the gears run in reverse. Flip the sign of those instructions.",
      b:"Instructions, left to right · "+steps.map((v,i)=>{const x=i%2?-v:v;return "+"+x}).join("  ")+"\nOne step moves one digit.",
      hint:"Add on dials 1 and 3. Subtract on 2 and 4. A step below 0 lands on 9.",answer:dials.map((v,i)=>(v+steps[i]+10)%10).join("")}
  ][stage];
}
