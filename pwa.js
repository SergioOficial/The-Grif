let deferredInstallPrompt=null;
const installButtons=[document.querySelector('#install-btn'),document.querySelector('#welcome-install-btn')].filter(Boolean);
const help=document.querySelector('#install-help');
function showInstallButtons(show){for(const button of installButtons)button.hidden=!show}
showInstallButtons(false);
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();
 deferredInstallPrompt=event;
 showInstallButtons(true);
 if(help)help.textContent='Instala Street Reign directamente en tu dispositivo.';
});
window.addEventListener('appinstalled',()=>{
 deferredInstallPrompt=null;showInstallButtons(false);
 if(help)help.textContent='Street Reign quedó instalado en tu dispositivo.';
});
async function installGame(){
 if(deferredInstallPrompt){
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt=null;
  showInstallButtons(false);
  return;
 }
 const standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone;
 if(standalone){if(help)help.textContent='Street Reign ya está instalado.';return}
 if(help)help.textContent=/iphone|ipad|ipod/i.test(navigator.userAgent)
  ?'En Safari: toca Compartir y luego “Añadir a pantalla de inicio”.'
  :'En el menú del navegador selecciona “Instalar aplicación” o “Añadir a pantalla de inicio”.';
}
installButtons.forEach(button=>button.addEventListener('click',installGame));
document.querySelector('#play-btn')?.addEventListener('click',()=>{
 document.querySelector('#welcome')?.classList.add('hidden');
});
if('serviceWorker' in navigator && location.protocol!=='file:'){
 window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}