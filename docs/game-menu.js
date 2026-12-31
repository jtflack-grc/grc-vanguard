// Presentation-only disclosure: no campaign state, storage, or network activity.
export function createGameMenu({header,strip,trigger,close,screen,doc=document}){
 let scene="title",open=false,opener=null;
 const battleTrigger=()=>screen.querySelector(".battle-menu");
 function sync(){
  const title=scene==="title",combat=scene==="battle";
  header.hidden=!title&&!open;
  strip.hidden=title||combat;
  close.hidden=title;
  header.classList.toggle("game-menu-overlay",!title);
  trigger.setAttribute("aria-expanded",String(open));
  battleTrigger()?.setAttribute("aria-expanded",String(open));
 }
 function dismiss(restore=false){
  if(!open)return;
  open=false;sync();
  if(restore){
   const button=opener?.isConnected&&!opener.hidden&&!opener.disabled?opener:scene==="battle"?battleTrigger():trigger;
   button?.focus({preventScroll:true});
  }
  opener=null;
 }
 function toggle(button){
  if(scene==="title")return;
  if(open){dismiss(true);return;}
  open=true;opener=button;sync();
  close.focus({preventScroll:true});
 }
 trigger.addEventListener("click",()=>toggle(trigger));
 close.addEventListener("click",()=>dismiss(true));
 doc.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&open&&!doc.querySelector("dialog[open]")){
   event.preventDefault();dismiss(true);
  }
 });
 doc.addEventListener("click",event=>{
  if(!open||doc.querySelector("dialog[open]"))return;
  if(header.contains(event.target)||strip.contains(event.target)||battleTrigger()?.contains(event.target))return;
  dismiss(header.contains(doc.activeElement));
 });
 sync();
 return {setScene(next){if(next!==scene){open=false;opener=null;scene=next;}sync();},toggle,isOpen:()=>open,sync};
}
