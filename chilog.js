document.querySelectorAll('.chi-table-group .chi-group-label').forEach(label => {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'chi-group-toggle';
  const roll = document.createElement('span');
  roll.className = 'nav-roll';
  const text = document.createElement('span');
  text.textContent = label.textContent;
  const duplicate = text.cloneNode(true);
  duplicate.setAttribute('aria-hidden', 'true');
  roll.append(text, duplicate);
  toggle.append(roll);
  toggle.setAttribute('aria-expanded', 'false');

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!isOpen));
  });

  label.after(toggle);
});
