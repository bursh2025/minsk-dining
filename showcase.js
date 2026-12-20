'use strict';

const collection = document.querySelector('.collection');
const modal = document.querySelector('dialog');
const choices = modal.querySelector('.choices');
const share = document.querySelector('.share');
const canonical = document.querySelector('link[rel="canonical"]').href;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function heading(text) {
  modal.querySelector('h2').textContent = text;
  choices.replaceChildren();
}

function showMaps(project) {
  heading(project.name);
  for (const place of project.locations) {
    const row = element('section');
    row.append(element('h3', place.address));
    if (place.note) row.append(element('p', place.note));
    const links = element('div', null, 'map-links');
    for (const [label, url] of [['Яндекс Карты', place.yandex], ['Google Maps', place.google]]) {
      if (!url) continue;
      const link = element('a', label);
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', label + ' — ' + place.address);
      link.append(document.querySelector('#card').content.querySelector('.visit svg').cloneNode(true));
      links.append(link);
    }
    row.append(links);
    choices.append(row);
  }
  modal.showModal();
  modal.scrollTop = 0;
}

function addressCount(n) {
  if (n % 100 >= 11 && n % 100 <= 14) return n + ' адресов';
  return n + (n % 10 === 1 ? ' адрес' : [2,3,4].includes(n % 10) ? ' адреса' : ' адресов');
}

function render(project, index) {
  const card = document.querySelector('#card').content.firstElementChild.cloneNode(true);
  const scene = card.querySelector('.scene');
  const title = card.querySelector('h2');
  const location = card.querySelector('.location');
  const link = card.querySelector('.visit');
  const design = project.scene && document.getElementById(project.scene);
  if (design) {
    card.classList.add(project.scene);
    scene.append(design.content.cloneNode(true));
  } else if (project.image) {
    const picture = element('img', null, 'backdrop');
    picture.src = project.image;
    picture.alt = '';
    if (index >= 4) picture.loading = 'lazy';
    scene.append(picture);
  }

  card.querySelector('.category').textContent = project.category;
  if (project.logo) {
    const logo = new Image();
    logo.alt = project.name;
    logo.src = project.logo;
    title.append(logo);
  } else {
    title.textContent = project.name;
  }
  if (project.locations?.length) {
    const count = project.locations.length;
    const label = count === 1 ? project.locations[0].address : addressCount(count);
    location.querySelector('span').textContent = label;
    location.setAttribute('aria-label', project.name + ' — ' + label + '. Открыть карты');
    location.addEventListener('click', () => showMaps(project));
  } else {
    location.remove();
  }
  link.href = project.url;
  link.setAttribute('aria-label', 'Открыть сайт ' + project.name + ' в новой вкладке');
  collection.append(card);
}

projects.forEach(render);
modal.querySelector('.close').addEventListener('click', () => modal.close());
modal.addEventListener('click', (event) => {
  if (event.target === modal) modal.close();
});

let timeout;
async function shareCollection() {
  if (navigator.share && matchMedia('(pointer:coarse)').matches) {
    try {
      await navigator.share({ title: 'Рестораны и кафе Минска', url: canonical });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(canonical);
    const notice = document.querySelector('.notice');
    notice.textContent = 'Ссылка скопирована';
    clearTimeout(timeout);
    timeout = setTimeout(() => { notice.textContent = ''; }, 2300);
  } catch {
    heading('Поделиться');
    const field = element('input');
    field.readOnly = true;
    field.setAttribute('aria-label', 'Ссылка на страницу');
    field.value = canonical;
    field.addEventListener('click', () => field.select());
    choices.append(element('p', 'Скопируйте ссылку на подборку'), field);
    modal.showModal();
    field.select();
  }
}
share.hidden = false;
share.addEventListener('click', shareCollection);
