const wardrobe = [
  ['tee', 'Белая футболка', 'Верх', '👕'], ['jeans', 'Прямые джинсы', 'Низ', '👖'],
  ['hoodie', 'Графитовое худи', 'Верх', '👕'], ['coat', 'Бежевое пальто', 'Верхняя одежда', '🧥'],
  ['sneakers', 'Белые кеды', 'Обувь', '👟'], ['bomber', 'Оливковый бомбер', 'Верхняя одежда', '🧥'],
  ['chinos', 'Песочные чиносы', 'Низ', '👖'], ['tote', 'Чёрный шопер', 'Аксессуар', '👜'],
];
const recipes = [
  ['daily', 'Городская база', ['tee', 'jeans', 'sneakers', 'bomber'], 'Белая футболка освежает сочетание денима и оливы.'],
  ['daily', 'Мягкий контраст', ['hoodie', 'chinos', 'sneakers', 'tote'], 'Графитовое худи добавляет контраст светлым брюкам.'],
  ['daily', 'Деним и пальто', ['tee', 'jeans', 'sneakers', 'coat'], 'Прямые джинсы хорошо сочетаются с длинным пальто.'],
  ['walk', 'Длинная прогулка', ['hoodie', 'jeans', 'sneakers', 'bomber'], 'Худи можно надеть под бомбер, если на улице прохладно.'],
  ['walk', 'Налегке', ['tee', 'chinos', 'sneakers', 'tote'], 'Простой светлый комплект с чёрным акцентом.'],
  ['walk', 'Два слоя', ['hoodie', 'jeans', 'sneakers', 'coat'], 'Пальто поверх худи делает образ теплее.'],
  ['meeting', 'Спокойная классика', ['tee', 'chinos', 'sneakers', 'coat'], 'Светлая база и пальто подходят для неформальной встречи.'],
  ['meeting', 'Городской минимализм', ['tee', 'jeans', 'sneakers', 'tote'], 'Заправь футболку и оставь шопер единственным акцентом.'],
  ['meeting', 'Тёплые оттенки', ['tee', 'chinos', 'sneakers', 'bomber'], 'Песочные брюки сочетаются с приглушённой оливой.'],
];
const $ = (selector) => document.querySelector(selector);
const selected = new Set(wardrobe.map(([id]) => id));
let saved = new Set();
try { saved = new Set(JSON.parse(localStorage.getItem('wardrobe-favorites') || '[]')); } catch {}
let favoritesOnly = false;
let current = [];
const photo = ([id, name, , emoji]) => '<div class="photo ' + id + '" role="img" aria-label="' + name + '"><i aria-hidden="true">' + emoji + '</i></div>';

function renderItems() {
  $('#items').innerHTML = wardrobe.map((item) =>
    '<button class="item" data-item="' + item[0] + '" aria-pressed="' + selected.has(item[0]) + '">' +
    photo(item) + '<strong>' + item[1] + '</strong><small>' + item[2] + '</small></button>').join('');
  $('#toggle-all').textContent = selected.size ? 'Снять выбор' : 'Выбрать все';
}

function renderLooks() {
  const visible = favoritesOnly ? recipes.filter((recipe) => saved.has(recipe[1])) : current;
  $('#favorites').setAttribute('aria-pressed', favoritesOnly);
  $('#favorites').textContent = '♡ Избранное (' + saved.size + ')';
  $('#results').innerHTML = visible.map(([, title, ids, tip]) =>
    '<article class="look"><div class="collage">' + ids.map((id) => photo(wardrobe.find((item) => item[0] === id))).join('') +
    '</div><h3>' + title + '</h3><p>' + tip + '</p><button class="outline" aria-pressed="' + saved.has(title) +
    '" data-save="' + title + '">' + (saved.has(title) ? '♥ В избранном' : '♡ Сохранить') + '</button></article>').join('');
  $('#status').textContent = favoritesOnly ? (visible.length ? '' : 'Здесь появятся сохранённые образы.')
    : visible.length ? 'Подборка из выбранных вещей' : 'Добавь к выбору верх, низ и кеды, чтобы собрать образ.';
}

function generate() {
  const occasion = new FormData($('#builder')).get('occasion');
  const compatible = recipes.filter((recipe) => recipe[2].every((id) => selected.has(id)));
  current = [...compatible.filter((recipe) => recipe[0] === occasion),
    ...compatible.filter((recipe) => recipe[0] !== occasion)]
    .filter((recipe, index, list) => list.findIndex((other) => [...other[2]].sort().join() === [...recipe[2]].sort().join()) === index)
    .slice(0, 3);
  favoritesOnly = false;
  renderLooks();
}

$('#items').addEventListener('click', (event) => {
  const button = event.target.closest('[data-item]');
  if (!button) return;
  const id = button.dataset.item;
  if (selected.has(id)) selected.delete(id); else selected.add(id);
  renderItems();
  $('#items').querySelector('[data-item="' + id + '"]').focus();
});
$('#toggle-all').onclick = () => {
  if (selected.size) selected.clear(); else wardrobe.forEach(([id]) => selected.add(id));
  renderItems();
};
$('#builder').onsubmit = (event) => { event.preventDefault(); generate(); };
$('#favorites').onclick = () => { favoritesOnly = !favoritesOnly; renderLooks(); };
$('#results').addEventListener('click', (event) => {
  const button = event.target.closest('[data-save]');
  if (!button) return;
  const title = button.dataset.save;
  if (saved.has(title)) saved.delete(title); else saved.add(title);
  try { localStorage.setItem('wardrobe-favorites', JSON.stringify([...saved])); } catch {}
  renderLooks();
  (Array.from($('#results').querySelectorAll('[data-save]')).find((item) => item.dataset.save === title) || $('#favorites')).focus();
});
$('#pricing').onclick = () => $('#plans').showModal();
$('#pay').onclick = () => { $('#pay-status').textContent = 'Это демо. Оплата пока не подключена.'; };
const art = new Image();
art.onload = () => document.body.classList.add('has-art');
art.src = 'wardrobe.png';
renderItems();
generate();
