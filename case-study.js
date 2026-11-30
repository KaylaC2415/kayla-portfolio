// Return to the same gallery entry, including when this article was opened in a new tab.
const caseParams=consumeNavigationParams('return', 'from');
const returnId=caseParams.get('return');
const galleryURL=new URL('./',location.href);
const originMode = caseParams.get('from') || document.documentElement.dataset.mode;
galleryURL.searchParams.set('mode',originMode==='games'?'games':'product');
galleryURL.searchParams.set('project',document.documentElement.dataset.project||'event-content-workspace');
if(returnId)galleryURL.searchParams.set('return',returnId);
document.querySelectorAll('[data-gallery-return]').forEach(link=>link.href=galleryURL.href);
const chapterLinks=[...document.querySelectorAll('.case-outline a')];
const chapters = chapterLinks.map(link => document.getElementById(link.hash.slice(1)));
let chapterFrame = 0;
function updateCurrentChapter() {
 chapterFrame = 0;
 const scroller = document.scrollingElement;
 const maxScroll = scroller.scrollHeight - scroller.clientHeight;
 const atBottom = maxScroll > 0 && scroller.scrollTop >= maxScroll - 2;
 const readingLine = innerHeight * .4;
 const current = atBottom
  ? chapters.findLastIndex(Boolean)
  : chapters.findLastIndex(section => section && section.getBoundingClientRect().top <= readingLine);
 chapterLinks.forEach((link, index) => {
  if (index === current) link.setAttribute('aria-current', 'location');
  else link.removeAttribute('aria-current');
 });
}
function queueChapterUpdate() {
 if (!chapterFrame) chapterFrame = requestAnimationFrame(updateCurrentChapter);
}
addEventListener('scroll', queueChapterUpdate, {passive:true});
addEventListener('resize', queueChapterUpdate);
addEventListener('pageshow', queueChapterUpdate);
new ResizeObserver(queueChapterUpdate).observe(document.body);
queueChapterUpdate();

function resizeCaseNavigation(){document.documentElement.style.setProperty('--scale',String(innerHeight/982));document.documentElement.style.setProperty('--mobile-scale',String(Math.min(innerWidth/402,innerHeight/874)));}
resizeCaseNavigation();addEventListener('resize',resizeCaseNavigation);
const imageViewer=document.querySelector('.case-lightbox');
const expandedImage=imageViewer.querySelector('.lightbox-image');
document.querySelectorAll('.case-image-trigger').forEach(button=>button.addEventListener('click',()=>{const image=button.querySelector('img');expandedImage.src=button.dataset.imageSrc;expandedImage.alt=image.alt;imageViewer.showModal();}));
imageViewer.querySelector('.lightbox-close').addEventListener('click',()=>imageViewer.close());
imageViewer.addEventListener('click',event=>{if(event.target===imageViewer||event.target===expandedImage)imageViewer.close();});
