// Only public prompts belong on these cards. Never pass room data or answers.
export function drawChallenge(c:CanvasRenderingContext2D,question:string,tag="DAILY CHALLENGE",hint="Answer separately. Reveal together.",variant=0,brand="twolumi.com",tall=false){
 const palettes=[
 ["#201638","#674997","#ffceaa","#e39190","#412c64"],
 ["#082f40","#16707a","#ffe2a7","#ff9769","#104553"],
 ["#411d3c","#a64764","#ffe3bf","#ffb587","#602945"],
 ["#14244b","#4664ad","#ffeece","#d6a7e6","#26386f"]
 ];
 const [dark,sky,cream,glow,ridge]=palettes[variant%4];
 const H=tall?1920:1620,offset=(H-1620)/2;
 const grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,dark);grad.addColorStop(.54,sky);grad.addColorStop(.78,glow);grad.addColorStop(1,dark);
 c.fillStyle=grad;c.fillRect(0,0,1080,H);
 c.save();c.translate(0,offset);
 const dot=(x:number,y:number,r:number,color:string)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 for(let i=0;i<100;i++){const x=(i*173+39)%1080,y=(i*i*43+77)%1250-100;if(y<285||y>850||x<80||x>1000)dot(x,y,i%3+1,cream+"9c")}
 c.textAlign="center";c.textBaseline="middle";
 function label(s:string,y:number,size:number,color=cream){c.fillStyle=color;c.font="bold "+size+"px Arial, sans-serif";c.fillText(s,540,y,900)}
 label("TwoLumi",140,48,"#fff8ec");label(tag,264,29);
 function block(s:string,y:number,max:number,height:number,serif:boolean){
 let lines:string[]=[],size=max;
 for(;size>20;size-=2){
 c.font=(serif?"bold ":"")+size+"px "+(serif?"Georgia, serif":"Arial, sans-serif");
 lines=[""];for(const word of s.split(/\s+/)){const i=lines.length-1,v=(lines[i]+" "+word).trim();if(c.measureText(v).width>862&&lines[i])lines.push(word);else lines[i]=v}
 if(lines.length*size*1.16<=height)break;
 }
 c.fillStyle="#fff9f1";lines.forEach((v,i)=>c.fillText(v,540,y+(i-(lines.length-1)/2)*size*1.16,870));
 }
 block(question,553,92,460,true);block(hint,875,43,153,false);
 const sunX=[720,345,600,465][variant%4];
 dot(sunX,1170,184,cream+"22");dot(sunX,1170,155,cream+"40");dot(sunX,1170,130,cream);
 for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,1900);for(let x=0;x<=1080;x+=3)c.lineTo(x,1190+i*98+65*Math.sin(x/198+variant+i*2)+29*Math.sin(x/99+i));c.lineTo(1080,1900);c.fillStyle=[sky,ridge,dark][i];c.fill()}
 for(const x of [451,505]){dot(x,1330,15,dark);c.fillStyle=dark;c.beginPath();c.ellipse(x,1372,23,35,0,0,Math.PI*2);c.fill()}
 c.fillStyle=dark;c.beginPath();c.ellipse(475,1440,340,56,0,0,Math.PI*2);c.fill();
 label(brand,tall?1452:1502,39,"#fff8ec");c.restore();
}
