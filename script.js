/*  
    выбираем кнопку создать заказ 
    выбираем модальное окно, которое должно отображаться при клике на кнопку
*/
const orderBtn = document.getElementById("createOrderBtn");
const orderModalWindow = document.getElementById("orderModal");

/* выбираем все input нашей формы */
const orderForm = document.getElementById("orderForm");
const customerInputName = document.getElementById("customerName");
const customerInputPhone = document.getElementById("customerPhone");
const productInputName = document.getElementById("productName");
const inputQuantity = document.getElementById("quantity");
const inputPricePerUnit = document.getElementById("pricePerUnit");
const search = document.getElementById("searchInput");

/* выбираем все кнопки модального окна */
const closeModalWindow = document.getElementById("closeModal");
const cancelOrderBtn = document.getElementById("cancelOrderBtn");
const createOrderBtn = document.querySelector(".btn-primary");

/* выбираем div в котором будем отобображать наши созданные заказы */
const ordersContainer = document.getElementById("ordersContainer");

/* переменная в которой мы будем отображать все новые заказы */
const newOrder = document.getElementById("newCounter");

/* отображаем все заказы и общую сумму всех заказов */
const totalOrders = document.getElementById("totalOrders");
const activeOrders = document.getElementById("activeOrders");
const allCounter = document.getElementById("allCounter");
const totalAmount = document.getElementById("totalAmount");
const newCounter = document.getElementById("newCounter");
const inProgressCounter = document.getElementById("inProgressCounter");
const completedCounter = document.getElementById("completedCounter");
const cancelledCounter = document.getElementById("cancelledCounter");
const averageAmount = document.getElementById("averageAmount");

const notificationElement = document.getElementById("notification");

/* отображаем текущую дату */
const currentDate = document.getElementById("currentDate");
currentDate.textContent = getCurrentDate();

/* функция открытия и закрытия модального окна */
function openModal() {
  orderModalWindow.style.display = "block";
  orderForm.reset();
}

function showNotification(message, type = 'info') {
  if (!notificationElement) {
    console.error("Элемент уведомления с id='notification' не найден.");
    return;
  }

  notificationElement.classList.remove('success', 'error', 'info');
  notificationElement.classList.add(type);
  notificationElement.textContent = message;
  notificationElement.classList.add("show");

  setTimeout(() => {
    if (notificationElement) {
      notificationElement.classList.remove("show");
    }
  }, 3000);
}

function closeModal() {
  orderModalWindow.style.display = "none";
}

orderModalWindow.addEventListener("click", function (event) {
  // Проверяем, был ли клик именно на фоне модального окна (оверлее)
  if (event.target === orderModalWindow) {
    closeModal();
  }
});

/* открываем и закрываем модальное окно по клику */
orderBtn.addEventListener("click", openModal);
closeModalWindow.addEventListener("click", closeModal);
cancelOrderBtn.addEventListener("click", closeModal);

/* функция получения текущей даты */
function getCurrentDate() {
  const date = new Date();
  return date.toLocaleDateString();
}

/* здесь мы будем хранить наши заказы */
let arrayItems = [];

/* функция с помощью которой мы создаем наш заказ */
function createOrder(event) {
  event.preventDefault();

  /* наш создаем объект в котором будут храниться наши данные по заказу */
  const item = {
    id: generateId(),
    orderNumber: generateOrderNumber(),
    userName: customerInputName.value.trim(),
    userPhoneNumber: parseInt(customerInputPhone.value),
    itemName: productInputName.value.trim(),
    quantity: parseInt(inputQuantity.value),
    price: parseFloat(inputPricePerUnit.value),
    total: parseFloat(inputQuantity.value * inputPricePerUnit.value),
    status: "Новый",
    date: getCurrentDate(),
  };

  /* создаем функцию генерации уникального Id */
  function generateId() {
    return Date.now();
  }

  /* функция генерации номера заказа */
  function generateOrderNumber() {
    if (arrayItems.length === 0) {
      return 1;
    } else {
      const number = arrayItems.map((item) => item.orderNumber);
      const maxNumber = Math.max(...number);
      return maxNumber + 1;
    }
  }

  if (
    !item.userName ||
    isNaN(item.userPhoneNumber) ||
    !item.itemName ||
    isNaN(item.quantity) ||
    item.quantity <= 0 ||
    isNaN(item.price) ||
    item.price <= 0
  ) {
    showNotification("Пожалуйста, заполните все поля корректно.", "error");
    return;
  }

  addNewOrder(item);
  closeModal();
  showNotification("Заказ создан успешно!", "success");
}

/* создаем функцию создания нового заказа */
function addNewOrder(item) {
  arrayItems.push(item);
  renderOurOrder();
  getStatistic();
  updateFiltersCount();
  saveOrders();
}

function changeStatus(orderId, newStatus) {
  const order = arrayItems.find((i) => i.id === orderId);
  if (order) {
    order.status = newStatus;
    renderOurOrder();
    getStatistic();
    updateFiltersCount();
    saveOrders();
  }
}

/* создаем функцию которая будет отрисовывать наш заказ в общем списке */

function createOrderCard(order) {
  const orderItemList = document.createElement("div");
  orderItemList.classList.add("order-card");

  const statusClass = `status-${order.status
    .toLowerCase()
    .replace(/\s+/g, "-")}`;
  orderItemList.classList.add(statusClass);

  let buttonsStatus = "";

  if (order.status === "Новый") {
    buttonsStatus = `
      <button onclick="changeStatus(${order.id}, 'В работе')">Взять в работу</button>
      <button onclick="changeStatus(${order.id}, 'Отменённые')">Отменить заказ</button>
    `;
  } else if (order.status === "В работе") {
    buttonsStatus = `
      <button onclick="changeStatus(${order.id}, 'Завершённые')">Завершить заказ</button>
      <button onclick="changeStatus(${order.id}, 'Отменённые')">Отменить заказ</button>
    `;
  } else {
    buttonsStatus = `
      <button onclick="deleteOrder(${order.id})">Удалить заказ</button>
    `;
  }

  orderItemList.innerHTML = `
  <div>
        <h3>Заказ #${order.orderNumber}</h3>
        <span class="date">${order.date}</span>
    </div>
    <div class="card-body">
        <div class="customer-info">
            <p>👤 ${order.userName}</p>
            <p>📱 ${order.userPhoneNumber}</p>
        </div>
        <div class="order-info">
            <p>📦 ${order.itemName}</p>
            <p>Количество: ${order.quantity} шт.</p>
            <p>Цена: ${order.price} руб/шт</p>
            <p class="total">ИТОГО: ${order.total} руб.</p>
        </div>
    </div>
    <div class="card-status">Статус: ${order.status}</div>
    <div class="card-actions">
        ${buttonsStatus}
    </div>
  `;
  return orderItemList;
}

function renderOurOrder() {
  ordersContainer.innerHTML = "";
  const filteredArray = getFilterOrders();
  if (filteredArray.length === 0) {
    showNotification("Заказы не найдены", "info");
  } else {
    filteredArray.forEach((item) => {
      const card = createOrderCard(item);
      ordersContainer.appendChild(card);
    });
  }
}

function deleteOrder(orderId) {
  const userConfirmed = confirm("Вы уверены, что хотите удалить этот заказ?");
  if (userConfirmed) {
    arrayItems = arrayItems.filter((i) => i.id !== orderId);
    renderOurOrder();
    getStatistic();
    updateFiltersCount();
    saveOrders();
  }
}

function getStatistic() {
  const allOrders = arrayItems.length;
  totalOrders.textContent = allOrders;

  const inProgress = arrayItems.filter(
    (i) => i.status === "Новый" || i.status === "В работе"
  ).length;

  activeOrders.textContent = inProgress;

  const completed = arrayItems.filter((i) => i.status === "Завершённые");
  const totalSum = completed.reduce((item, order) => item + order.total, 0);
  totalAmount.textContent = `${totalSum.toFixed(2)} руб.`;

  if (completed.length > 0) {
    const average = totalSum / completed.length;
    averageAmount.textContent = `${average.toFixed(2)} руб.`;
  }
}

function updateFiltersCount() {
  const counters = {
    allCounters: arrayItems.length,
    newCounter: arrayItems.filter((i) => i.status === "Новый").length,
    inProgressCounter: arrayItems.filter((i) => i.status === "В работе").length,
    canceledCounter: arrayItems.filter((i) => i.status === "Отменённые").length,
    completedConter: arrayItems.filter((i) => i.status === "Завершённые")
      .length,
  };
  allCounter.textContent = counters.allCounters;
  newCounter.textContent = counters.newCounter;
  inProgressCounter.textContent = counters.inProgressCounter;
  completedCounter.textContent = counters.completedConter;
  cancelledCounter.textContent = counters.canceledCounter;
}

/* по клику мы создаем заказ */
orderForm.addEventListener("submit", createOrder);

let currentFilter = "Все";

function getFilterOrders() {
  let filtered = [...arrayItems];

  if (currentFilter !== "Все") {
    filtered = filtered.filter((i) => i.status === currentFilter);
  }
  return filtered;
}

const statusButton = document.querySelectorAll(".btn-filter");

statusButton.forEach((btn) =>
  btn.addEventListener("click", function () {
    statusButton.forEach((b) => b.classList.remove("active"));
    this.classList.add("active");
    currentFilter = this.dataset.status;
    renderOurOrder();
  })
);

function getSearchData() {
  const searchValue = search.value.trim().toLowerCase();

  // если поле пустое — показываем все заказы
  if (!searchValue) {
    renderOurOrder();
    return;
  }

  const findUserName = arrayItems.find((o) =>
    o.userName.toLowerCase().includes(searchValue)
  );
  const findUserId = arrayItems.find((i) => i.id);

  ordersContainer.textContent = "";

  if (findUserName && findUserId) {
    const card = createOrderCard(findUserName, findUserId);
    ordersContainer.appendChild(card);
  } 
}

search.addEventListener("input", getSearchData);


function saveOrders() {
  localStorage.setItem("orders", JSON.stringify(arrayItems));
}

function loadFromLocalStorage() {
  const savedElements = localStorage.getItem("orders");
  if (savedElements) {
    arrayItems = JSON.parse(savedElements);
    renderOurOrder();
    getStatistic();
    updateFiltersCount();
  } 
}

document.addEventListener("DOMContentLoaded", loadFromLocalStorage);
