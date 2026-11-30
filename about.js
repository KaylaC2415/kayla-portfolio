const aboutParams = consumeNavigationParams('from', 'return', 'origin', 'category', 'position');
const galleryHome = new URL('./', location.href);
galleryHome.searchParams.set('mode', aboutParams.get('from') === 'games' ? 'games' : 'product');
const returnId = aboutParams.get('return');
if (returnId) galleryHome.searchParams.set('return', returnId);

document.querySelector('#about-home').href = galleryHome.href;
