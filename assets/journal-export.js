/* A camera-roll copy of a published field note. Only fields shared in the post go on the card. */
function journalLoadPhoto(source) {
  return new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);image.onerror=reject;image.src=source;
  });
}
let journalPhotoBundle;
function journalExportSource(path) {
  if(location.protocol!=='file:') return Promise.resolve(path);
  // Browsers restrict canvas export of file:// images. Load compact inline
  // copies only on export, so opening the standalone HTML also works offline.
  if(!journalPhotoBundle) {
    journalPhotoBundle=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='assets/journal-photo-data.js';
      script.onload=resolve;
      script.onerror=()=>{journalPhotoBundle=null;script.remove();reject(new Error('Photo pack unavailable'))};
      document.head.appendChild(script);
    });
  }
  return journalPhotoBundle.then(()=>journalPrintPhotos[path]);
}
function journalWrap(ctx,text,width) {
  const lines=[];
  for(const para of String(text).split(/\r?\n/)){
    let line='';
    for(const word of para.split(/\s+/).filter(Boolean)){
      const withWord=line?line+' '+word:word;
      if(ctx.measureText(withWord).width<=width){line=withWord;continue}
      if(line)lines.push(line);
      line='';
      for(const char of word){
        if(line && ctx.measureText(line+char).width>width){lines.push(line);line=''}
        line+=char;
      }
    }
    lines.push(line);
  }
  return lines;
}
function journalLine(ctx,text,x,y,maxWidth) {
  let chars=Array.from(String(text));
  if(ctx.measureText(text).width>maxWidth){
    while(chars.length && ctx.measureText(chars.join('')+'…').width>maxWidth)chars.pop();
    text=chars.join('')+'…';
  }
  ctx.fillText(text,x,y);
}
async function journalExportPost(id) {
  const post=journalPublished(id);
  if(!post || state.role!=='worker')return;
  try {
    const canvas=document.createElement('canvas');
    canvas.width=1080;canvas.height=1350;
    const ctx=canvas.getContext('2d');
    const ink='#242024',muted='#625c61',width=936,left=72;
    const photo=post.layout!=='note';
    ctx.fillStyle=photo?'#f7f4ec':'#eee7f5';ctx.fillRect(0,0,1080,1350);
    ctx.fillStyle=ink;ctx.font='italic 52px Georgia, serif';ctx.fillText('After Hours',left,90);
    ctx.font='600 25px sans-serif';ctx.textAlign='right';ctx.fillText('LARPd',1008,86);ctx.textAlign='left';
    const rule=y=>{ctx.fillStyle='#bab2b7';ctx.fillRect(left,y,width,2);ctx.fillStyle=ink};
    rule(120);
    if(photo){
      const path=fieldPhoto({title:post.title,category:post.category});
      const image=await journalLoadPhoto(await journalExportSource(path));
      const height=443,scale=Math.max(width/image.width,height/image.height);
      const sw=width/scale,sh=height/scale;
      ctx.drawImage(image,(image.width-sw)/2,(image.height-sh)/2,sw,sh,left,153,width,height);
    }
    const top=photo?649:274,available=(photo?1040:1020)-top;
    const caption=String(post.caption).replace(/\s+/g,' ').trim();
    let size=photo?64:88,lines=[];
    while(size>=18){
      ctx.font=size+'px Georgia, serif';
      lines=journalWrap(ctx,caption,width);
      if(lines.length*size*1.15<=available)break;
      size-=2;
    }
    ctx.fillStyle=ink;ctx.textBaseline='top';
    lines.forEach((line,i)=>ctx.fillText(line,left,top+i*size*1.15));
    ctx.textBaseline='alphabetic';
    rule(1054);
    ctx.font='600 33px sans-serif';journalLine(ctx,post.name,left,1106,width);
    ctx.fillStyle=muted;ctx.font='28px sans-serif';
    journalLine(ctx,[post.title,post.company].filter(Boolean).join(' · '),left,1156,width);
    ctx.font='27px sans-serif';
    const reward=application(post.jobId)?.employerRating?application(post.jobId).larpEarned:post.points;
    const details=[post.pay!=null?post.pay+' zł gross':'',reward!=null?reward+' LP':''].filter(Boolean);
    journalLine(ctx,details.join('   /   '),left,1219,width);
    if(post.goal)journalLine(ctx,post.percent+'% toward '+post.goal,left,1265,width);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob)throw new Error('Empty image');
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download='LARPd-After-Hours-'+id+'.png';
    document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    toast('Your post image is ready.');
  } catch {toast('The image could not be saved. Please try again.')}
}
