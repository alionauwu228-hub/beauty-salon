const STORAGE_KEYS = {
  users: "salonUsers_v2",
  orders: "salonOrders_v2",
  currentUser: "salonCurrentUser_v2"
};

const DEFAULT_USERS = [
  {
    fullName: "Анна Смирнова",
    phone: "8(999)111-22-33",
    email: "anna@example.ru",
    login: "anna",
    password: "anna123",
    role: "client"
  },
  {
    fullName: "Мария Соколова",
    phone: "8(999)222-33-44",
    email: "maria@example.ru",
    login: "maria",
    password: "maria123",
    role: "client"
  },
  {
    fullName: "Елена Волкова",
    phone: "8(999)333-44-55",
    email: "elena@example.ru",
    login: "elena",
    password: "elena123",
    role: "client"
  },
  {
    fullName: "Администратор салона",
    phone: "8(999)000-00-00",
    email: "admin@salon.ru",
    login: "admin",
    password: "admin123",
    role: "admin"
  }
];

const DEFAULT_ORDERS = [
  {
    id: 1,
    clientName: "Анна Смирнова",
    clientEmail: "anna@example.ru",
    service: "Стрижка женская — 2000 ₽",
    date: "2026-12-10 14:00",
    payment: "Картой онлайн",
    status: "new"
  },
  {
    id: 2,
    clientName: "Мария Соколова",
    clientEmail: "maria@example.ru",
    service: "Маникюр с покрытием — 1800 ₽",
    date: "2026-12-05 15:30",
    payment: "СБП",
    status: "confirmed"
  },
  {
    id: 3,
    clientName: "Елена Волкова",
    clientEmail: "elena@example.ru",
    service: "Окрашивание волос — 4500 ₽",
    date: "2026-11-20 12:00",
    payment: "Наличными в салоне",
    status: "done"
  }
];

const STATUS_META = {
  new: { label: "Новая", className: "badge-new" },
  confirmed: { label: "Подтверждена", className: "badge-confirmed" },
  done: { label: "Выполнена", className: "badge-done" },
  cancelled: { label: "Отменена", className: "badge-cancelled" }
};

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

function getUsers() {
  const raw = localStorage.getItem(STORAGE_KEYS.users);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(DEFAULT_USERS));
    return [...DEFAULT_USERS];
  }
  return JSON.parse(raw);
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function getOrders() {
  const raw = localStorage.getItem(STORAGE_KEYS.orders);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(DEFAULT_ORDERS));
    return [...DEFAULT_ORDERS];
  }
  return JSON.parse(raw);
}

function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
}

function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.currentUser);
  return raw ? JSON.parse(raw) : null;
}

function setCurrentUser(user) {
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
}

const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const loginInput = document.getElementById("login").value.trim();
    const passwordInput = document.getElementById("password").value;

    const users = getUsers();
    const foundUser = users.find(
      (u) =>
        u.email.toLowerCase() === loginInput.toLowerCase() ||
        u.phone === loginInput ||
        (u.login && u.login.toLowerCase() === loginInput.toLowerCase())
    );

    if (!foundUser) {
      showToast("Аккаунт не найден. Пожалуйста, зарегистрируйтесь");
      return;
    }

    if (foundUser.password !== passwordInput) {
      showToast("Неверный пароль");
      return;
    }

    setCurrentUser(foundUser);

    if (foundUser.role === "admin") {
      showToast(`Вход выполнен: ${foundUser.fullName}`);
      setTimeout(() => {
        window.location.href = "admin.html";
      }, 700);
    } else {
      showToast(`Добро пожаловать, ${foundUser.fullName}!`);
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 700);
    }
  });
}

const registerForm = document.getElementById("register-form");
if (registerForm) {
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const fullName = document.getElementById("full_name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const login = document.getElementById("reg-login").value.trim();
    const password = document.getElementById("reg-password").value;

    if (password.length < 6) {
      showToast("Пароль должен содержать минимум 6 символов");
      return;
    }

    const users = getUsers();
    const duplicate = users.some(
      (u) =>
        u.login.toLowerCase() === login.toLowerCase() ||
        u.email.toLowerCase() === email.toLowerCase() ||
        u.phone === phone
    );

    if (duplicate) {
      showToast("Пользователь с таким логином, почтой или телефоном уже существует");
      return;
    }

    const newUser = {
      fullName,
      phone,
      email,
      login,
      password,
      role: "client"
    };

    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);

    showToast("Регистрация прошла успешно! Переходим ко входу...");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 900);
  });
}

const welcomeText = document.getElementById("welcome-text");
const bookingForm = document.getElementById("booking-form");
const clientOrdersBody = document.getElementById("client-orders-body");

if (welcomeText || bookingForm || clientOrdersBody) {
  const currentUser = getCurrentUser();
  const displayName = currentUser ? currentUser.fullName : "Анна Смирнова";
  const userEmail = currentUser ? currentUser.email : "anna@example.ru";

  if (welcomeText) {
    welcomeText.textContent = `Здравствуйте, ${displayName}! Выберите услугу и удобное время для визита.`;
  }

  function renderClientOrders() {
    if (!clientOrdersBody) return;
    const orders = getOrders();
    const userOrders = orders.filter(
      (o) =>
        (o.clientEmail && o.clientEmail.toLowerCase() === userEmail.toLowerCase()) ||
        o.clientName === displayName
    );

    clientOrdersBody.innerHTML = "";

    if (userOrders.length === 0) {
      clientOrdersBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: #718096; padding: 20px;">
            У вас пока нет записей. Выберите услугу выше и создайте первую заявку!
          </td>
        </tr>
      `;
      return;
    }

    [...userOrders].reverse().forEach((order, index) => {
      const meta = STATUS_META[order.status] || STATUS_META.new;
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${index + 1}</td>
        <td>${order.service}</td>
        <td>${order.date}</td>
        <td>${order.payment}</td>
        <td><span class="badge ${meta.className}">${meta.label}</span></td>
      `;
      clientOrdersBody.appendChild(tr);
    });
  }

  renderClientOrders();

  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const service = document.getElementById("service").value;
      const rawDate = document.getElementById("visit-date").value;
      const formattedDate = rawDate ? rawDate.replace("T", " ") : "2026-12-10 14:00";
      const payment = document.getElementById("payment").value;

      const orders = getOrders();
      const nextId = orders.length ? Math.max(...orders.map((o) => o.id)) + 1 : 1;

      orders.push({
        id: nextId,
        clientName: displayName,
        clientEmail: userEmail,
        service,
        date: formattedDate,
        payment,
        status: "new"
      });

      saveOrders(orders);
      renderClientOrders();
      showToast("Запись успешно добавлена!");
    });
  }
}

const adminOrdersBody = document.getElementById("admin-orders-body");
const statusFilter = document.getElementById("status-filter");

if (adminOrdersBody) {
  function renderAdminOrders() {
    const orders = getOrders();
    const filterValue = statusFilter ? statusFilter.value : "all";
    adminOrdersBody.innerHTML = "";

    orders
      .filter((order) => filterValue === "all" || order.status === filterValue)
      .forEach((order, idx) => {
        const meta = STATUS_META[order.status] || STATUS_META.new;
        const tr = document.createElement("tr");
        tr.dataset.status = order.status;
        tr.innerHTML = `
          <td>${idx + 1}</td>
          <td>${order.clientName}</td>
          <td>${order.service}</td>
          <td>${order.date}</td>
          <td>${order.payment}</td>
          <td><span class="badge ${meta.className} status-badge">${meta.label}</span></td>
          <td>
            <select class="status-select" data-id="${order.id}" aria-label="Статус заявки ${idx + 1}">
              <option value="new" ${order.status === "new" ? "selected" : ""}>Новая</option>
              <option value="confirmed" ${order.status === "confirmed" ? "selected" : ""}>Подтверждена</option>
              <option value="done" ${order.status === "done" ? "selected" : ""}>Выполнена</option>
              <option value="cancelled" ${order.status === "cancelled" ? "selected" : ""}>Отменена</option>
            </select>
          </td>
        `;
        adminOrdersBody.appendChild(tr);
      });
  }

  renderAdminOrders();

  adminOrdersBody.addEventListener("change", (e) => {
    if (!e.target.classList.contains("status-select")) return;

    const orderId = Number(e.target.dataset.id);
    const newStatus = e.target.value;
    const orders = getOrders();
    const targetOrder = orders.find((o) => o.id === orderId);

    if (targetOrder) {
      targetOrder.status = newStatus;
      saveOrders(orders);
      renderAdminOrders();
      const meta = STATUS_META[newStatus];
      showToast(`Статус обновлён: «${meta.label}»`);
    }
  });

  if (statusFilter) {
    statusFilter.addEventListener("change", () => {
      renderAdminOrders();
    });
  }
}