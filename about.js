const aboutParams = new URLSearchParams(location.search);
const gallery = new URL('./', location.href);
gallery.searchParams.set('mode', aboutParams.get('from') === 'games' ? 'games' : 'product');

document.querySelector('#about-back').href = gallery.href;
document.querySelector('#about-home').href = gallery.href;
