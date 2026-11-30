const aboutParams = consumeNavigationParams('from', 'return', 'origin', 'category', 'position');
const fromPlayground = aboutParams.get('origin') === 'playground';
const previousPage = new URL(fromPlayground ? 'playground.html' : './', location.href);
const mode = aboutParams.get('from') === 'games' ? 'games' : 'product';
previousPage.searchParams.set(fromPlayground ? 'from' : 'mode', mode);

const returnId = aboutParams.get('return');
if (returnId) previousPage.searchParams.set('return', returnId);
if (fromPlayground) {
  const position = aboutParams.get('position');
  const category = aboutParams.get('category');
  if (position !== null) previousPage.searchParams.set('position', position);
  if (category) previousPage.hash = category;
  const backLabel = document.querySelectorAll('#about-back .nav-roll > span');
  backLabel.forEach(label => { label.textContent = 'Back to Playground'; });
}

document.querySelector('#about-back').href = previousPage.href;
document.querySelector('#about-home').href = previousPage.href;
