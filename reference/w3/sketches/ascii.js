const RAMP=" .:-=+*#%@";
async function ascii(cv,src,{cell=12,color,bg,mode="char",fit="cover",gain=1.25,reveal=null,clean=null}={}){
 const im=new Image();im.src=src;await im.decode();const W=cv.width,H=cv.height,c=cv.getContext("2d");
 const cs=getComputedStyle(document.documentElement);color=color||cs.getPropertyValue("--accent-text");
 const s=Math.max(W/im.width,H/im.height),ox=(W-im.width*s)/2,oy=(H-im.height*s)/2;
 const cw=mode=="dot"?cell:cell*.6,ch=cell,nx=Math.ceil(W/cw),ny=Math.ceil(H/ch);
 const t=document.createElement("canvas");t.width=nx;t.height=ny;const g=t.getContext("2d");g.drawImage(im,ox/cw,oy/ch,im.width*s/cw,im.height*s/ch);
 const d=g.getImageData(0,0,nx,ny).data;const light=matchMedia("(prefers-color-scheme: light)").matches;
 if(clean){c.save();clean(c,W,H);c.clip();c.drawImage(im,ox,oy,im.width*s,im.height*s);c.restore()}
 c.fillStyle=color;c.font=`${cell}px "Geist Mono"`;c.textBaseline="top";
 for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){const i=(y*nx+x)*4;let l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;l=Math.min(1,Math.pow(l,.8)*gain);if(light)l=1-l;
  const px=x*cw,py=y*ch;if(reveal&&!reveal(px,py,W,H))continue;
  if(mode=="dot"){const r=Math.sqrt(l)*cell*.48;if(r<.5)continue;c.beginPath();c.arc(px+cw/2,py+ch/2,r,0,7);c.fill()}
  else{const k=RAMP[Math.min(9,Math.floor(l*10))];if(k!=" "){c.globalAlpha=.35+.65*l;c.fillText(k,px,py)}}}
 c.globalAlpha=1}
