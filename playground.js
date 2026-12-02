const root=document.documentElement;
const exhibit=document.querySelector('.exhibit-scroll');
const canvas=document.querySelector('.play-canvas');
const projects=JSON.parse(document.querySelector('#project-data').textContent);
const mobilePlayground=matchMedia('(max-width: 700px)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const categoryLinks=[...document.querySelectorAll('[data-category-link]')];
const anchors=[...document.querySelectorAll('[data-category-anchor]')];
const categoryNames={'ui-ux':'UI/UX',visuals:'Visuals',games:'Games',motions:'Motions'};
const artworkNodes=[...document.querySelectorAll('.play-work')];
const categoryHeading=document.querySelector('.current-section-title');
const headingTexts=[...document.querySelectorAll('[data-heading-category]')];
function resizeRoom(){root.style.setProperty('--scale',String(innerHeight/982));root.style.setProperty('--mobile-scale',String(Math.min(innerWidth/402,innerHeight/874)));}
resizeRoom();
function anchorLeft(anchor){return anchor.getBoundingClientRect().left-exhibit.getBoundingClientRect().left+exhibit.scrollLeft;}
function goToCategory(id,animate=true){
 const anchor=anchors.find(item=>item.id===id);
 if(!anchor)return;
 const behavior=animate&&!reduced.matches?'smooth':'instant';
 if(mobilePlayground.matches){
  const artwork=artworkNodes.find(item=>item.dataset.category===id);
  if(!artwork)return;
  const inset=parseFloat(getComputedStyle(exhibit).scrollPaddingTop)||0;
  const top=exhibit.scrollTop+artwork.getBoundingClientRect().top-exhibit.getBoundingClientRect().top-inset;
  exhibit.scrollTo({top,behavior});
 }else{
  exhibit.scrollTo({left:anchorLeft(anchor),behavior});
 }
}
let activeCategory='';
function updateCategory(){
 const viewportCenter=exhibit.clientWidth/2;
 let active=anchors[0].id,nearestDistance=Infinity;
 if(mobilePlayground.matches){
  const inset=parseFloat(getComputedStyle(exhibit).scrollPaddingTop)||0;
  const readingLine=exhibit.getBoundingClientRect().top+inset+8;
  for(const artwork of artworkNodes){
   if(artwork.getBoundingClientRect().top>readingLine)break;
   active=artwork.dataset.category;
  }
  if(exhibit.scrollTop+exhibit.clientHeight>=exhibit.scrollHeight-2){
   active=artworkNodes.at(-1).dataset.category;
  }
 }else{
  for(const artwork of artworkNodes){
   const rect=artwork.getBoundingClientRect();
   const distance=Math.abs(rect.left+rect.width/2-viewportCenter);
   if(distance<nearestDistance){nearestDistance=distance;active=artwork.dataset.category}
  }
  categoryHeading.style.left=((exhibit.scrollLeft+viewportCenter)/(innerHeight/982))+'px';
 }
 if(active===activeCategory)return;
 activeCategory=active;
 categoryLinks.forEach(link=>{
  const selected=link.dataset.categoryLink===active;
  if(selected)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
  const img=link.querySelector('.category-art img');
  const source=link.querySelector('.category-art source');
  const category=link.dataset.categoryLink;
  const asset=category==='visuals'?'category-orange':category==='games'?'imgHouse2':category==='motions'?'imgHouse3':'imgHouse';
  img.src='assets/playground/'+(category==='visuals'?asset+'.svg':'desktop-'+asset+'.svg');
  img.width=43;img.height=142;
  source.srcset='assets/playground/'+(category==='visuals'?'category-orange-mobile.svg':'mobile-'+asset+'.svg');
 });
 headingTexts.forEach(text=>{const selected=text.dataset.headingCategory===active;text.classList.toggle('is-active',selected);if(selected)text.removeAttribute('aria-hidden');else text.setAttribute('aria-hidden','true')});
 document.querySelector('.current-category').textContent=categoryNames[active];
 document.querySelector('#category-status').textContent=categoryNames[active]+' section';
}
categoryLinks.forEach(link=>link.addEventListener('click',event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();const id=link.dataset.categoryLink;history.pushState({...history.state},'',new URL('#'+id,location.href));goToCategory(id);}));
let queued=false;exhibit.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{updateCategory();queued=false})}},{passive:true});
exhibit.addEventListener('wheel',event=>{if(mobilePlayground.matches||event.ctrlKey||event.shiftKey||Math.abs(event.deltaX)>Math.abs(event.deltaY))return;const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?exhibit.clientWidth:1);if(delta){event.preventDefault();exhibit.scrollLeft+=delta}},{passive:false});
exhibit.addEventListener('keydown',event=>{if(event.target!==exhibit||mobilePlayground.matches)return;let left;if(event.key==='ArrowRight')left=exhibit.scrollLeft+innerWidth*.8;if(event.key==='ArrowLeft')left=exhibit.scrollLeft-innerWidth*.8;if(event.key==='Home')left=0;if(event.key==='End')left=exhibit.scrollWidth;if(left!==undefined){event.preventDefault();exhibit.scrollTo({left,behavior:reduced.matches?'instant':'smooth'})}});
addEventListener('resize',()=>{resizeRoom();updateCategory()});
addEventListener('popstate',()=>goToCategory(location.hash.slice(1)||'ui-ux',false));
const params=consumeNavigationParams('from', 'return', 'position');
requestAnimationFrame(()=>{
 const position = Number(params.get('position'));
 if (params.has('position') && Number.isFinite(position) && position >= 0) {
  exhibit.scrollTo({left:position,behavior:'instant'});
 } else {
  goToCategory(location.hash.slice(1)||'ui-ux',false);
 }
 updateCategory();
});
document.fonts.ready.then(updateCategory);
const originMode=params.get('from')==='games'?'games':'product';
const galleryURL=new URL('./',location.href);galleryURL.searchParams.set('mode',originMode);
if(params.get('return'))galleryURL.searchParams.set('return',params.get('return'));
document.querySelector('[data-gallery-return]').href=galleryURL.href;
// Freeze the original GIF artwork on a canvas in the exhibition. Motion is opt-in in the viewer.
document.querySelectorAll('.animated-image').forEach(img=>{const still=img.parentElement.querySelector('canvas');const freeze=()=>{still.width=img.naturalWidth;still.height=img.naturalHeight;still.getContext('2d').drawImage(img,0,0)};if(img.complete&&img.naturalWidth)freeze();else img.addEventListener('load',freeze,{once:true});img.addEventListener('error',()=>{img.style.opacity='1';still.hidden=true},{once:true});});
const viewer=document.querySelector('#project-viewer');
const viewerImage=document.querySelector('#viewer-image');
const viewerStill=document.querySelector('#viewer-still');
const animationToggle=document.querySelector('#animation-toggle');
let viewedProject=null,playing=false;
function setAnimation(play){playing=play;viewerImage.style.visibility=(!viewedProject?.animated||play)?'visible':'hidden';viewerStill.hidden=!viewedProject?.animated||play;animationToggle.querySelectorAll('.nav-roll > span').forEach(label=>{label.textContent=play?'Pause animation':'Play animation'});animationToggle.setAttribute('aria-pressed',String(play));}
let slideIndex=0;
const viewerVideo=document.querySelector('#viewer-video');
const viewerMedia=viewer.querySelector('.viewer-media');
const viewerControls=viewer.querySelector('.viewer-controls');
const scrollProgress=viewer.querySelector('.viewer-scroll-progress');
const scrollThumb=scrollProgress.firstElementChild;
const filmstrip=document.createElement('div');
filmstrip.className='viewer-filmstrip';
filmstrip.hidden=true;
viewerMedia.append(filmstrip);
let stripSlides=[];
function configureFilmstrip(){
 const slides=viewedProject.media||[{src:viewedProject.src,type:'img'}];
 const videoStrip=slides.length>1&&slides.every(slide=>slide.type==='video');
 stripSlides=mobilePlayground.matches&&!viewedProject.animated&&(videoStrip||slides.every(slide=>slide.type==='img'))?slides:[];
 viewerMedia.classList.toggle('is-video-strip',videoStrip&&stripSlides.length>0);
 pauseStripVideos();
 filmstrip.replaceChildren();
 filmstrip.hidden=!stripSlides.length;
 viewerMedia.classList.toggle('is-filmstrip',stripSlides.length>0);
 for(const slide of stripSlides){
  const media=document.createElement(slide.type==='video'?'video':'img');
  if(slide.type==='video'){
   media.controls=true;
   media.muted=true;
   media.loop=true;
   media.playsInline=true;
   media.preload='metadata';
   media.setAttribute('aria-label',slide.alt||viewedProject.title);
  }else{
   media.alt=slide.alt||viewedProject.title;
  }
  media.src=slide.src;
  filmstrip.append(media);
 }
 viewerVideo.pause();
 viewerMedia.scrollLeft=0;
}
function pauseStripVideos(){
 filmstrip.querySelectorAll('video').forEach(video=>video.pause());
}
function playStripSlide(){
 const video=filmstrip.children[slideIndex];
 if(!viewer.open||reduced.matches||video?.tagName!=='VIDEO')return;
 pauseStripVideos();
 video.play().catch(()=>{});
}
function updateScrollProgress(){
 const {clientWidth,scrollWidth,scrollLeft}=viewerMedia;
 const overflow=scrollWidth-clientWidth;
 scrollProgress.hidden=!stripSlides.length||!clientWidth||overflow<=1;
 if(scrollProgress.hidden)return;
 const progress=Math.max(0,Math.min(1,scrollLeft/overflow));
 const visibleFraction=clientWidth/scrollWidth;
 scrollThumb.style.width=(visibleFraction*100)+'%';
 scrollThumb.style.marginInlineStart=(progress*(1-visibleFraction)*100)+'%';
}
const stripResizeObserver=new ResizeObserver(updateScrollProgress);
stripResizeObserver.observe(viewerMedia);
stripResizeObserver.observe(filmstrip);
viewerMedia.addEventListener('scroll',()=>{
 if(!stripSlides.length)return;
 const left=viewerMedia.getBoundingClientRect().left;
 let current=0;
 for(const [index,image] of Array.from(filmstrip.children).entries()){
  const rect=image.getBoundingClientRect();
  const threshold=viewerMedia.classList.contains('is-video-strip')?rect.width/2:12;
  if(rect.left<=left+threshold)current=index;
 }
 if(viewerMedia.scrollLeft>0&&viewerMedia.scrollLeft+viewerMedia.clientWidth>=viewerMedia.scrollWidth-2){
  current=stripSlides.length-1;
 }
 if(slideIndex!==current){
  slideIndex=current;
  playStripSlide();
 }
 updateScrollProgress();
},{passive:true});
mobilePlayground.addEventListener('change',()=>{
 if(!viewer.open)return;
 configureFilmstrip();
 showSlide(0);
});
let imageSlideMotion;
let outgoingImage;
let slideRequest = 0;
function clearOutgoingImage() {
 outgoingImage?.remove();
 outgoingImage = null;
}
async function showSlide(index,direction=0){
 const request = ++slideRequest;
 const slides=viewedProject.media||[{src:viewedProject.src,type:'img'}];
 slideIndex=(index+slides.length)%slides.length;
 viewerControls.hidden=stripSlides.length>0||slides.length<2;
 if(stripSlides.length){
  imageSlideMotion?.cancel();
  clearOutgoingImage();
  viewerVideo.hidden=true;
  viewerImage.hidden=true;
  viewerStill.hidden=true;
  animationToggle.hidden=true;
  const image=filmstrip.children[slideIndex];
  viewerMedia.scrollLeft+=image.getBoundingClientRect().left-viewerMedia.getBoundingClientRect().left;
  playStripSlide();
  updateScrollProgress();
  return;
 }
 scrollProgress.hidden=true;
 const slide=slides[slideIndex],isVideo=slide.type==='video';
 const slideImages = direction && slides.length > 1 && !mobilePlayground.matches && !reduced.matches && viewer.open && !closingViewer;
 if (slideImages && !isVideo) {
  const incoming = new Image();
  incoming.src = slide.src;
  try { await incoming.decode(); } catch {}
  if (request !== slideRequest || !viewer.open || closingViewer) return;
 }
 imageSlideMotion?.cancel();
 clearOutgoingImage();
 if (slideImages && !isVideo && !viewerImage.hidden && viewerImage.complete && viewerImage.naturalWidth) {
  const image = viewerStill.hidden ? viewerImage : viewerStill;
  const rect = image.getBoundingClientRect();
  const mediaRect = viewerMedia.getBoundingClientRect();
  const style = getComputedStyle(image);
  if (image === viewerImage) {
   outgoingImage = new Image();
   outgoingImage.src = viewerImage.currentSrc || viewerImage.src;
   outgoingImage.alt = '';
  } else {
   outgoingImage = document.createElement('canvas');
   outgoingImage.width = viewerStill.width;
   outgoingImage.height = viewerStill.height;
   outgoingImage.getContext('2d').drawImage(viewerStill, 0, 0);
  }
  outgoingImage.className = 'viewer-outgoing-image';
  outgoingImage.setAttribute('aria-hidden', 'true');
  Object.assign(outgoingImage.style, {
   left: `${rect.left - mediaRect.left}px`, top: `${rect.top - mediaRect.top}px`,
   width: `${rect.width}px`, height: `${rect.height}px`,
   objectFit: style.objectFit, objectPosition: style.objectPosition,
  });
  viewerMedia.append(outgoingImage);
 }
 viewerImage.onerror = clearOutgoingImage;
 pauseStripVideos();viewerVideo.pause();viewerVideo.removeAttribute('src');viewerVideo.hidden=!isVideo;
 viewerImage.hidden=isVideo;viewerStill.hidden=true;
 animationToggle.hidden=isVideo||!viewedProject.animated;
 document.querySelector('#viewer-count').textContent=(slideIndex+1)+' / '+slides.length;
 document.querySelector('#viewer-prev').disabled=slides.length<2;document.querySelector('#viewer-next').disabled=slides.length<2;
 if(isVideo){viewerVideo.src=slide.src;viewerVideo.load();if(!reduced.matches)viewerVideo.play().catch(()=>{});}
 else {
  viewerImage.alt=slide.alt||viewedProject.title;
  viewerImage.removeAttribute('width');
  viewerImage.removeAttribute('height');
  viewerImage.onload=null;
  viewerImage.src=slide.src;
  setAnimation(false);

  function presentImage(){
   viewerImage.onload=null;
   if (request !== slideRequest) return;
   if(viewedProject.animated){
    viewerStill.width=viewerImage.naturalWidth;
    viewerStill.height=viewerImage.naturalHeight;
    viewerStill.getContext('2d').drawImage(viewerImage,0,0);
   }
   if(!slideImages || mobilePlayground.matches || reduced.matches || !viewer.open || closingViewer) {
    clearOutgoingImage();
    return;
   }
   if (outgoingImage) {
    const departing = outgoingImage;
    const departure = departing.animate(
     [{translate:'0 0',opacity:1},{translate:`${direction * -23}% 0`,opacity:0}],
     {duration:520,easing:viewerEasing,fill:'forwards'}
    );
    departure.finished.then(() => {
     if (outgoingImage === departing) clearOutgoingImage();
    });
   }
   const image=viewerStill.hidden?viewerImage:viewerStill;
   imageSlideMotion=image.animate(
    [{translate:`${direction*23}% 0`,opacity:.45},{translate:'0 0',opacity:1}],
    {duration:520,easing:viewerEasing}
   );
  }
  if(viewerImage.complete&&viewerImage.naturalWidth)presentImage();
  else viewerImage.onload=presentImage;
 }
}
let viewerMotion;
let closingViewer = false;
const viewerEasing = 'cubic-bezier(.44, 0, .56, 1)';
function viewerOffset() {
 return mobilePlayground.matches ? '0 56px' : '0 42px';
}
function animateViewerOpen() {
 if(reduced.matches||!viewer.animate)return;
 viewerMotion=viewer.animate(
  [{opacity:0,translate:'0 40px'},{opacity:1,translate:'0 0'}],
  {duration:500,easing:viewerEasing}
 );
}
function closeProjectViewer() {
 if(!viewer.open||closingViewer)return;
 if(reduced.matches||!viewer.animate){viewer.close();return;}
 closingViewer=true;
 const style=getComputedStyle(viewer);
 const from={opacity:style.opacity,translate:style.translate};
 viewerMotion?.cancel();
 viewer.classList.add('viewer-closing');
 viewerMotion=viewer.animate([from,{opacity:0,translate:viewerOffset()}],
  {duration:360,easing:viewerEasing,fill:'forwards'});
 viewerMotion.finished.then(()=>viewer.close(),()=>{});
}
viewer.addEventListener('cancel',event=>{
 event.preventDefault();
 closeProjectViewer();
});
viewer.addEventListener('close',()=>{
 ++slideRequest;
 viewerImage.onload=null;
 clearOutgoingImage();
 imageSlideMotion?.cancel();
 viewerMotion?.cancel();
 viewer.classList.remove('viewer-closing');
 closingViewer=false;
});
reduced.addEventListener('change',()=>{
 if(!reduced.matches)return;
 clearOutgoingImage();
 imageSlideMotion?.cancel();
 if(closingViewer)viewer.close();
 else viewerMotion?.cancel();
});
function openProject(index){viewedProject=projects[index];viewer.dataset.category=viewedProject.category;const site=document.querySelector('#viewer-site');site.hidden=!viewedProject.url;if(viewedProject.url){site.href=viewedProject.url;const label=viewedProject.category==='games'?'Play game':'View site';site.querySelectorAll('.nav-roll > span').forEach(beat=>{beat.textContent=label});}document.querySelector('#viewer-title').textContent=viewedProject.title;document.querySelector('#viewer-meta').textContent=viewedProject.meta;document.querySelector('#viewer-description').textContent=viewedProject.description||'';configureFilmstrip();viewer.showModal();showSlide(0);animateViewerOpen();}
document.querySelector('#viewer-prev').addEventListener('click',()=>showSlide(slideIndex-1,-1));
document.querySelector('#viewer-next').addEventListener('click',()=>showSlide(slideIndex+1,1));
viewer.addEventListener('keydown',event=>{if(event.target.tagName==='VIDEO')return;if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();const direction=event.key==='ArrowRight'?1:-1;showSlide(slideIndex+direction,direction)}});
viewer.addEventListener('close',()=>{viewerVideo.pause();viewerVideo.removeAttribute('src')});
document.querySelectorAll('[data-view-project]').forEach(button=>button.addEventListener('click',()=>openProject(Number(button.dataset.viewProject))));
animationToggle.addEventListener('click',()=>setAnimation(!playing));
reduced.addEventListener('change',()=>{if(reduced.matches){pauseStripVideos();if(viewedProject?.animated)setAnimation(false)}});
viewer.addEventListener('close',()=>setAnimation(false));
const visitor=document.querySelector('#visitor-dialog');document.querySelector('.visitor-button').addEventListener('click',()=>visitor.showModal());document.querySelector('.visitor-back').addEventListener('click',()=>visitor.close());
document.querySelectorAll('.dialog-close').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom){if(dialog===viewer)closeProjectViewer();else dialog.close()}}));

const aboutPanel=document.querySelector('#about-dialog');
document.querySelector('.about-me-button').addEventListener('click',()=>{const url=new URL('about',location.href);url.searchParams.set('from',params.get('from')||'product');if(params.get('return'))url.searchParams.set('return',params.get('return'));url.searchParams.set('origin','playground');url.searchParams.set('category',activeCategory||'ui-ux');url.searchParams.set('position',String(exhibit.scrollLeft));location.href=url.href});
document.querySelector('.about-close').addEventListener('click',()=>aboutPanel.close());

const marketingViewer = document.querySelector('#marketing-viewer');
const marketingContent = marketingViewer.querySelector('.marketing-content');
const marketingMedia = document.querySelector('#marketing-media');
document.querySelector('[aria-controls="marketing-viewer"]').addEventListener('click', () => {
 marketingContent.replaceChildren(marketingMedia.content.cloneNode(true));
 marketingViewer.showModal();
 marketingContent.scrollTop = 0;
 syncGalleryVideos();
});
marketingViewer.addEventListener('close', () => {
 marketingContent.querySelectorAll('video').forEach(video => video.pause());
 marketingContent.replaceChildren();
 syncGalleryVideos();
});

// Decode and play only artwork that is currently inside the exhibition viewport.
const galleryVideos=[...document.querySelectorAll('.gallery-video')];
const videoObserver=new IntersectionObserver(entries=>{for(const entry of entries){const video=entry.target;if(entry.isIntersecting&&!reduced.matches&&!viewer.open&&!marketingViewer.open&&!document.hidden)video.play().catch(()=>{});else video.pause();}},{root:exhibit,threshold:.15});
galleryVideos.forEach(video=>{video.loop=true;video.preload='auto';video.addEventListener('loadeddata',syncGalleryVideos);video.addEventListener('canplay',syncGalleryVideos);videoObserver.observe(video)});
function syncGalleryVideos(){galleryVideos.forEach(video=>{const rect=video.getBoundingClientRect();if(!viewer.open&&!marketingViewer.open&&!document.hidden&&!reduced.matches&&rect.right>0&&rect.left<innerWidth)video.play().catch(()=>{});else video.pause()})}
viewer.addEventListener('close',syncGalleryVideos);new MutationObserver(syncGalleryVideos).observe(viewer,{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',syncGalleryVideos);reduced.addEventListener('change',syncGalleryVideos);
