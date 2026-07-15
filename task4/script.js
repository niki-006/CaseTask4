function load(key) {
  var data = localStorage.getItem(key);
  return data ? JSON.parse(data) : null;
}
function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

var users = load('shop_users') || [];
var books = load('shop_books');
var orders = load('shop_orders') || [];
var currentUserId = localStorage.getItem('shop_currentUser') || null;

if (!books) {
  books = [
    { id: 'b1', title: '1984', author: 'Джордж Оруэлл', category: 'Антиутопия', year: 1949, price: 450, status: 'available', stock: 5 },
    { id: 'b2', title: 'Мастер и Маргарита', author: 'Михаил Булгаков', category: 'Классика', year: 1967, price: 500, status: 'available', stock: 4 },
    { id: 'b3', title: 'Гарри Поттер и философский камень', author: 'Дж. К. Роулинг', category: 'Фэнтези', year: 1997, price: 600, status: 'available', stock: 6 },
    { id: 'b4', title: 'Три товарища', author: 'Эрих Мария Ремарк', category: 'Классика', year: 1936, price: 480, status: 'available', stock: 3 },
    { id: 'b5', title: 'Автостопом по галактике', author: 'Дуглас Адамс', category: 'Фантастика', year: 1979, price: 400, status: 'available', stock: 5 },
    { id: 'b6', title: 'Убить пересмешника', author: 'Харпер Ли', category: 'Классика', year: 1960, price: 420, status: 'available', stock: 2 },
    { id: 'b7', title: 'Задача трёх тел', author: 'Лю Цысинь', category: 'Фантастика', year: 2008, price: 550, status: 'available', stock: 4 },
    { id: 'b8', title: 'Преступление и наказание', author: 'Фёдор Достоевский', category: 'Классика', year: 1866, price: 380, status: 'available', stock: 3 }
  ];
  save('shop_books', books);
}

function saveAll() {
  save('shop_users', users);
  save('shop_books', books);
  save('shop_orders', orders);
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function getUser(id) {
  return users.find(function (u) { return u.id === id; });
}

function currentUser() {
  return getUser(currentUserId);
}

function getBook(id) {
  return books.find(function (b) { return b.id === id; });
}

function escapeHtml(text) {
  var div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function registerUser() {
  var username = document.getElementById('regUsername').value.trim();
  var password = document.getElementById('regPassword').value;
  var role = document.getElementById('regRole').value;
  var errorBox = document.getElementById('regError');
  errorBox.textContent = '';
  if (!username || !password) {
    errorBox.textContent = 'Заполните оба поля.';
    return;
  }
  var exists = users.find(function (u) { return u.username === username; });
  if (exists) {
    errorBox.textContent = 'Такой пользователь уже существует.';
    return;
  }
  var user = { id: genId(), username: username, password: password, role: role };
  users.push(user);
  saveAll();
  currentUserId = user.id;
  localStorage.setItem('shop_currentUser', currentUserId);
  enterApp();
}

function loginUser() {
  var username = document.getElementById('loginUsername').value.trim();
  var password = document.getElementById('loginPassword').value;
  var errorBox = document.getElementById('loginError');
  errorBox.textContent = '';
  var user = users.find(function (u) { return u.username === username && u.password === password; });
  if (!user) {
    errorBox.textContent = 'Неверное имя пользователя или пароль.';
    return;
  }
  currentUserId = user.id;
  localStorage.setItem('shop_currentUser', currentUserId);
  enterApp();
}

function logoutUser() {
  currentUserId = null;
  localStorage.removeItem('shop_currentUser');
  document.getElementById('mainNav').classList.add('hidden');
  document.getElementById('userbar').classList.add('hidden');
  document.getElementById('authView').classList.remove('hidden');
  hideAllViews();
}

function enterApp() {
  document.getElementById('authView').classList.add('hidden');
  document.getElementById('mainNav').classList.remove('hidden');
  document.getElementById('userbar').classList.remove('hidden');
  renderUserbar();
  renderNav();
  var user = currentUser();
  if (user.role === 'admin') {
    showView('adminBooks');
  } else {
    showView('catalog');
  }
}

function renderUserbar() {
  var user = currentUser();
  document.getElementById('userbar').innerHTML =
    'Вы вошли как <b>' + escapeHtml(user.username) + '</b> (' + (user.role === 'admin' ? 'администратор' : 'пользователь') +
    ') <button onclick="logoutUser()">Выйти</button>';
}

function renderNav() {
  var user = currentUser();
  var nav = document.getElementById('mainNav');
  if (user.role === 'admin') {
    nav.innerHTML =
      '<button data-view="adminBooks">Книги</button>' +
      '<button data-view="adminRentals">Аренды</button>';
  } else {
    nav.innerHTML =
      '<button data-view="catalog">Каталог</button>' +
      '<button data-view="myBooks">Мои книги</button>';
  }
  nav.onclick = function (e) {
    if (e.target.dataset.view) showView(e.target.dataset.view);
  };
}

function hideAllViews() {
  ['catalogView', 'myBooksView', 'adminBooksView', 'adminRentalsView'].forEach(function (id) {
    document.getElementById(id).classList.add('hidden');
  });
}

function showView(name) {
  hideAllViews();
  document.querySelectorAll('#mainNav button').forEach(function (btn) {
    btn.classList.toggle('active', btn.dataset.view === name);
  });
  if (name === 'catalog') renderCatalog();
  if (name === 'myBooks') renderMyBooks();
  if (name === 'adminBooks') renderAdminBooks();
  if (name === 'adminRentals') renderAdminRentals();
}

function uniqueValues(list, field) {
  var values = [];
  list.forEach(function (item) {
    if (values.indexOf(item[field]) === -1) values.push(item[field]);
  });
  return values;
}

function filterAndSortBooks() {
  var category = document.getElementById('filterCategory').value;
  var author = document.getElementById('filterAuthor').value;
  var sortMode = document.getElementById('filterSort').value;
  var result = books.slice();
  if (category) result = result.filter(function (b) { return b.category === category; });
  if (author) result = result.filter(function (b) { return b.author === author; });
  if (sortMode === 'category') result.sort(function (a, b) { return a.category.localeCompare(b.category); });
  if (sortMode === 'author') result.sort(function (a, b) { return a.author.localeCompare(b.author); });
  if (sortMode === 'year_asc') result.sort(function (a, b) { return a.year - b.year; });
  if (sortMode === 'year_desc') result.sort(function (a, b) { return b.year - a.year; });
  return result;
}

function renderCatalog() {
  var view = document.getElementById('catalogView');
  view.classList.remove('hidden');
  var categories = uniqueValues(books, 'category');
  var authors = uniqueValues(books, 'author');
  var html = '<h2>Каталог книг</h2>';
  html += '<div class="filters">';
  html += '<select id="filterCategory" onchange="renderCatalog()"><option value="">Все категории</option>';
  categories.forEach(function (c) { html += '<option value="' + c + '">' + c + '</option>'; });
  html += '</select>';
  html += '<select id="filterAuthor" onchange="renderCatalog()"><option value="">Все авторы</option>';
  authors.forEach(function (a) { html += '<option value="' + a + '">' + a + '</option>'; });
  html += '</select>';
  html += '<select id="filterSort" onchange="renderCatalog()">';
  html += '<option value="category">По категории</option>';
  html += '<option value="author">По автору</option>';
  html += '<option value="year_asc">По году (старые сначала)</option>';
  html += '<option value="year_desc">По году (новые сначала)</option>';
  html += '</select></div>';
  view.innerHTML = html;

  var list = filterAndSortBooks();
  var listHtml = '';
  if (list.length === 0) {
    listHtml = '<p class="small">Книг по заданным фильтрам не найдено.</p>';
  }
  list.forEach(function (b) {
    listHtml += '<div class="card">';
    listHtml += '<h3>' + escapeHtml(b.title) + '</h3>';
    listHtml += '<div class="meta">' + escapeHtml(b.author) + ' • ' + b.year + ' год</div>';
    listHtml += '<span class="tag">' + escapeHtml(b.category) + '</span>';
    listHtml += '<p>Цена: ' + b.price + ' ₽ • В наличии: ' + b.stock + ' шт.</p>';
    if (b.status === 'unavailable' || b.stock <= 0) {
      listHtml += '<p class="status-unavailable">Недоступна для покупки/аренды</p>';
    } else {
      listHtml += '<button class="primary" onclick="buyBook(\'' + b.id + '\')">Купить</button>';
      listHtml += '<select id="rentPeriod_' + b.id + '" style="width:auto;display:inline-block;margin:0 6px;">';
      listHtml += '<option value="2weeks">Аренда на 2 недели</option>';
      listHtml += '<option value="1month">Аренда на 1 месяц</option>';
      listHtml += '<option value="3months">Аренда на 3 месяца</option>';
      listHtml += '</select>';
      listHtml += '<button class="secondary" onclick="rentBook(\'' + b.id + '\')">Взять в аренду</button>';
    }
    listHtml += '</div>';
  });
  view.innerHTML += listHtml;
}

function periodToDays(period) {
  if (period === '2weeks') return 14;
  if (period === '1month') return 30;
  if (period === '3months') return 90;
  return 30;
}

function buyBook(bookId) {
  var book = getBook(bookId);
  if (book.stock <= 0 || book.status === 'unavailable') {
    alert('Книга недоступна.');
    return;
  }
  book.stock -= 1;
  orders.push({
    id: genId(),
    bookId: bookId,
    userId: currentUserId,
    type: 'buy',
    period: null,
    startDate: Date.now(),
    endDate: null,
    returned: false
  });
  saveAll();
  renderCatalog();
  alert('Книга куплена: ' + book.title);
}

function rentBook(bookId) {
  var book = getBook(bookId);
  if (book.stock <= 0 || book.status === 'unavailable') {
    alert('Книга недоступна.');
    return;
  }
  var period = document.getElementById('rentPeriod_' + bookId).value;
  var days = periodToDays(period);
  book.stock -= 1;
  orders.push({
    id: genId(),
    bookId: bookId,
    userId: currentUserId,
    type: 'rent',
    period: period,
    startDate: Date.now(),
    endDate: Date.now() + days * 24 * 60 * 60 * 1000,
    returned: false
  });
  saveAll();
  renderCatalog();
  alert('Книга взята в аренду: ' + book.title);
}

function returnBook(orderId) {
  var order = orders.find(function (o) { return o.id === orderId; });
  order.returned = true;
  var book = getBook(order.bookId);
  if (book) book.stock += 1;
  saveAll();
  renderMyBooks();
}

function daysLeft(endDate) {
  return Math.ceil((endDate - Date.now()) / (24 * 60 * 60 * 1000));
}

function renderMyBooks() {
  var view = document.getElementById('myBooksView');
  view.classList.remove('hidden');
  var myOrders = orders.filter(function (o) { return o.userId === currentUserId; });
  var html = '<h2>Мои книги</h2>';

  var expiringSoon = myOrders.filter(function (o) {
    return o.type === 'rent' && !o.returned && daysLeft(o.endDate) <= 3 && daysLeft(o.endDate) >= 0;
  });
  var expired = myOrders.filter(function (o) {
    return o.type === 'rent' && !o.returned && daysLeft(o.endDate) < 0;
  });
  expiringSoon.forEach(function (o) {
    var book = getBook(o.bookId);
    html += '<div class="warning">Напоминание: аренда книги "' + escapeHtml(book.title) +
      '" заканчивается через ' + daysLeft(o.endDate) + ' дн.</div>';
  });
  expired.forEach(function (o) {
    var book = getBook(o.bookId);
    html += '<div class="warning">Срок аренды книги "' + escapeHtml(book.title) + '" истёк. Пожалуйста, верните книгу.</div>';
  });

  if (myOrders.length === 0) {
    html += '<p class="small">Вы пока не купили и не арендовали ни одной книги.</p>';
    view.innerHTML = html;
    return;
  }

  view.innerHTML = html;
  myOrders.sort(function (a, b) { return b.startDate - a.startDate; });
  myOrders.forEach(function (o) {
    var book = getBook(o.bookId);
    if (!book) return;
    var card = '<div class="card">';
    card += '<h3>' + escapeHtml(book.title) + '</h3>';
    card += '<div class="meta">' + escapeHtml(book.author) + ' • ' + book.year + ' год</div>';
    if (o.type === 'buy') {
      card += '<p>Куплена ' + new Date(o.startDate).toLocaleDateString() + '</p>';
    } else {
      card += '<p>Аренда с ' + new Date(o.startDate).toLocaleDateString() + ' до ' + new Date(o.endDate).toLocaleDateString() + '</p>';
      if (o.returned) {
        card += '<p class="small">Книга возвращена.</p>';
      } else {
        card += '<button class="secondary" onclick="returnBook(\'' + o.id + '\')">Вернуть книгу</button>';
      }
    }
    card += '</div>';
    view.innerHTML += card;
  });
}

function renderAdminBooks() {
  var view = document.getElementById('adminBooksView');
  view.classList.remove('hidden');
  var html = '<h2>Добавить книгу</h2>';
  html += '<div class="card">';
  html += '<input id="newTitle" placeholder="Название">';
  html += '<input id="newAuthor" placeholder="Автор">';
  html += '<input id="newCategory" placeholder="Категория">';
  html += '<input id="newYear" type="number" placeholder="Год написания">';
  html += '<input id="newPrice" type="number" placeholder="Цена">';
  html += '<input id="newStock" type="number" placeholder="Количество на складе">';
  html += '<button class="primary" onclick="addBook()">Добавить</button>';
  html += '</div>';

  html += '<h2>Управление книгами</h2>';
  view.innerHTML = html;

  books.forEach(function (b) {
    var card = '<div class="card">';
    card += '<h3>' + escapeHtml(b.title) + '</h3>';
    card += '<div class="meta">' + escapeHtml(b.author) + ' • ' + escapeHtml(b.category) + ' • ' + b.year + ' год</div>';
    card += 'Цена: <input type="number" value="' + b.price + '" id="price_' + b.id + '" style="width:100px;display:inline-block;">';
    card += ' <button class="secondary" onclick="updatePrice(\'' + b.id + '\')">Сохранить цену</button><br>';
    card += 'Наличие: <input type="number" value="' + b.stock + '" id="stock_' + b.id + '" style="width:100px;display:inline-block;">';
    card += ' <button class="secondary" onclick="updateStock(\'' + b.id + '\')">Сохранить</button><br>';
    card += 'Статус: <span class="' + (b.status === 'available' ? 'status-available' : 'status-unavailable') + '">' +
      (b.status === 'available' ? 'Доступна' : 'Недоступна') + '</span>';
    card += ' <button class="secondary" onclick="toggleStatus(\'' + b.id + '\')">Сменить статус</button><br>';
    card += '<button class="danger" onclick="deleteBook(\'' + b.id + '\')">Удалить книгу</button>';
    card += '</div>';
    view.innerHTML += card;
  });
}

function addBook() {
  var title = document.getElementById('newTitle').value.trim();
  var author = document.getElementById('newAuthor').value.trim();
  var category = document.getElementById('newCategory').value.trim();
  var year = parseInt(document.getElementById('newYear').value, 10);
  var price = parseFloat(document.getElementById('newPrice').value);
  var stock = parseInt(document.getElementById('newStock').value, 10);
  if (!title || !author || !category || !year || !price || !stock) {
    alert('Заполните все поля корректно.');
    return;
  }
  books.push({
    id: genId(),
    title: title,
    author: author,
    category: category,
    year: year,
    price: price,
    status: 'available',
    stock: stock
  });
  saveAll();
  renderAdminBooks();
}

function updatePrice(bookId) {
  var book = getBook(bookId);
  var value = parseFloat(document.getElementById('price_' + bookId).value);
  if (isNaN(value) || value <= 0) {
    alert('Некорректная цена.');
    return;
  }
  book.price = value;
  saveAll();
  renderAdminBooks();
}

function updateStock(bookId) {
  var book = getBook(bookId);
  var value = parseInt(document.getElementById('stock_' + bookId).value, 10);
  if (isNaN(value) || value < 0) {
    alert('Некорректное количество.');
    return;
  }
  book.stock = value;
  saveAll();
  renderAdminBooks();
}

function toggleStatus(bookId) {
  var book = getBook(bookId);
  book.status = book.status === 'available' ? 'unavailable' : 'available';
  saveAll();
  renderAdminBooks();
}

function deleteBook(bookId) {
  if (!confirm('Удалить книгу из каталога?')) return;
  books = books.filter(function (b) { return b.id !== bookId; });
  saveAll();
  renderAdminBooks();
}

function renderAdminRentals() {
  var view = document.getElementById('adminRentalsView');
  view.classList.remove('hidden');
  var rentals = orders.filter(function (o) { return o.type === 'rent'; });
  var html = '<h2>Активные и завершённые аренды</h2>';
  if (rentals.length === 0) {
    html += '<p class="small">Аренд пока нет.</p>';
    view.innerHTML = html;
    return;
  }
  html += '<table><tr><th>Книга</th><th>Пользователь</th><th>Срок аренды</th><th>Статус</th></tr>';
  rentals.sort(function (a, b) { return a.endDate - b.endDate; });
  rentals.forEach(function (o) {
    var book = getBook(o.bookId);
    var user = getUser(o.userId);
    if (!book || !user) return;
    var left = daysLeft(o.endDate);
    var statusText = '';
    if (o.returned) {
      statusText = 'Возвращена';
    } else if (left < 0) {
      statusText = '<span class="status-unavailable">Просрочена, напоминание отправлено</span>';
    } else if (left <= 3) {
      statusText = '<span class="status-unavailable">Истекает через ' + left + ' дн., напоминание отправлено</span>';
    } else {
      statusText = '<span class="status-available">Активна, осталось ' + left + ' дн.</span>';
    }
    html += '<tr><td>' + escapeHtml(book.title) + '</td><td>' + escapeHtml(user.username) +
      '</td><td>' + new Date(o.startDate).toLocaleDateString() + ' — ' + new Date(o.endDate).toLocaleDateString() +
      '</td><td>' + statusText + '</td></tr>';
  });
  html += '</table>';
  view.innerHTML = html;
}

if (currentUserId && getUser(currentUserId)) {
  enterApp();
}