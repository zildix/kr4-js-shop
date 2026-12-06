// data.js — данные магазина.
// Каталог хранится как массив объектов с единой структурой:
// id (уникальный), title, category, price (число, руб.), discountPercent,
// rating, isAvailable, image, description, specs (характеристики для страницы товара).

const categoryLabels = {
  consoles: 'Консоли',
  audio: 'Аудио',
  monitors: 'Мониторы',
  accessories: 'Аксессуары'
};

const products = [
  {
    id: 1,
    title: 'Sony PlayStation 5',
    category: 'consoles',
    price: 54990,
    discountPercent: 0,
    rating: 4.9,
    isAvailable: true,
    image: 'images/ps5.png',
    description: 'Консоль нового поколения с графикой 4K, мгновенными загрузками благодаря скоростному SSD и геймпадом DualSense.',
    specs: {
      'Тип': 'Стационарная консоль',
      'Накопитель': 'SSD 1 ТБ',
      'Разрешение': '4K Ultra HD, HDR, до 120 FPS',
      'Процессор': '8-ядерный AMD Zen 2, 3.5 ГГц',
      'Графика': 'AMD Radeon RDNA 2, 10.3 TFLOPS',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 2,
    title: 'Наушники Sony WH-1000XM5',
    category: 'audio',
    price: 29990,
    discountPercent: 10,
    rating: 4.8,
    isAvailable: true,
    image: 'images/WH-1000XM5.png',
    description: 'Флагманские беспроводные наушники с шумоподавлением, до 30 часов работы и поддержкой LDAC.',
    specs: {
      'Тип': 'Полноразмерные, закрытые',
      'Подключение': 'Bluetooth 5.2, LDAC, кабель 3.5 мм',
      'Шумоподавление': 'Активное (ANC)',
      'Автономность': 'до 30 часов',
      'Вес': '250 г',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 3,
    title: 'Монитор 27" LG UltraGear',
    category: 'monitors',
    price: 26490,
    discountPercent: 0,
    rating: 4.7,
    isAvailable: true,
    image: 'images/LG-Ultra-Gear.png',
    description: 'Скоростной игровой монитор с IPS-матрицей, разрешением 2K QHD, частотой 144 Гц и откликом 1 мс.',
    specs: {
      'Диагональ': '27 дюймов',
      'Матрица': 'IPS',
      'Разрешение': '2560 × 1440 (QHD)',
      'Частота обновления': '144 Гц',
      'Время отклика': '1 мс',
      'Гарантия': '24 месяца'
    }
  },
  {
    id: 4,
    title: 'Microsoft Xbox Series X',
    category: 'consoles',
    price: 49990,
    discountPercent: 5,
    rating: 4.7,
    isAvailable: true,
    image: 'images/xbox-series-x.svg',
    description: 'Самая мощная консоль Xbox: 4K до 120 FPS, быстрый SSD и обратная совместимость с играми прошлых поколений.',
    specs: {
      'Тип': 'Стационарная консоль',
      'Накопитель': 'SSD 1 ТБ',
      'Разрешение': '4K, до 120 FPS',
      'Процессор': '8-ядерный AMD Zen 2, 3.8 ГГц',
      'Графика': 'AMD RDNA 2, 12 TFLOPS',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 5,
    title: 'Nintendo Switch OLED',
    category: 'consoles',
    price: 32990,
    discountPercent: 0,
    rating: 4.6,
    isAvailable: false,
    image: 'images/nintendo-switch-oled.svg',
    description: 'Гибридная консоль с 7-дюймовым OLED-экраном: играйте дома на телевизоре или в дороге в портативном режиме.',
    specs: {
      'Тип': 'Гибридная консоль',
      'Экран': '7" OLED, 1280 × 720',
      'Память': '64 ГБ, слот microSD',
      'Автономность': '4,5–9 часов',
      'Режимы': 'Портативный, настольный, ТВ',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 6,
    title: 'Мышь Logitech G Pro X Superlight',
    category: 'accessories',
    price: 11990,
    discountPercent: 10,
    rating: 4.8,
    isAvailable: true,
    image: 'images/logitech-g-pro-x.svg',
    description: 'Сверхлёгкая беспроводная мышь для киберспорта: вес менее 65 граммов и сенсор HERO 25K.',
    specs: {
      'Тип': 'Беспроводная, игровая',
      'Сенсор': 'HERO 25K, до 25 600 DPI',
      'Вес': '63 г',
      'Автономность': 'до 70 часов',
      'Подключение': 'LIGHTSPEED 2.4 ГГц',
      'Гарантия': '24 месяца'
    }
  },
  {
    id: 7,
    title: 'Клавиатура Keychron K8',
    category: 'accessories',
    price: 8990,
    discountPercent: 0,
    rating: 4.5,
    isAvailable: true,
    image: 'images/keychron-k8.svg',
    description: 'Компактная механическая клавиатура TKL с подсветкой, hot-swap переключателями и подключением по Bluetooth.',
    specs: {
      'Формат': 'TKL (87 клавиш)',
      'Переключатели': 'Gateron, hot-swap',
      'Подключение': 'Bluetooth 5.1 / USB-C',
      'Подсветка': 'RGB',
      'Совместимость': 'Windows, macOS, Linux',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 8,
    title: 'Геймпад Sony DualSense Edge',
    category: 'accessories',
    price: 18990,
    discountPercent: 15,
    rating: 4.4,
    isAvailable: true,
    image: 'images/dualsense-edge.svg',
    description: 'Профессиональный геймпад для PS5: сменные стики, настраиваемые профили и регулируемые триггеры.',
    specs: {
      'Совместимость': 'PlayStation 5, ПК',
      'Подключение': 'Беспроводное, Bluetooth',
      'Особенности': 'Сменные стики, задние кнопки',
      'Автономность': 'до 12 часов',
      'Профили': '4 настраиваемых профиля',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 9,
    title: 'Колонка JBL Charge 5',
    category: 'audio',
    price: 12990,
    discountPercent: 0,
    rating: 4.6,
    isAvailable: true,
    image: 'images/jbl-charge-5.svg',
    description: 'Портативная колонка с мощным басом, защитой от воды IP67 и функцией powerbank для смартфона.',
    specs: {
      'Тип': 'Портативная, стерео',
      'Защита': 'IP67 (вода и пыль)',
      'Автономность': 'до 20 часов',
      'Подключение': 'Bluetooth 5.1, USB-C',
      'Вес': '960 г',
      'Гарантия': '12 месяцев'
    }
  },
  {
    id: 10,
    title: 'Гарнитура HyperX Cloud II',
    category: 'audio',
    price: 7990,
    discountPercent: 20,
    rating: 4.5,
    isAvailable: true,
    image: 'images/hyperx-cloud-ii.svg',
    description: 'Игровая гарнитура с виртуальным объёмным звуком 7.1, мягкими амбушюрами и съёмным микрофоном.',
    specs: {
      'Тип': 'Полноразмерная, проводная',
      'Звук': 'Виртуальный 7.1',
      'Микрофон': 'Съёмный, шумоподавляющий',
      'Подключение': 'USB / 3.5 мм',
      'Вес': '320 г',
      'Гарантия': '24 месяца'
    }
  },
  {
    id: 11,
    title: 'Монитор 32" Samsung Odyssey G5',
    category: 'monitors',
    price: 31990,
    discountPercent: 8,
    rating: 4.6,
    isAvailable: true,
    image: 'images/samsung-odyssey-g5.svg',
    description: 'Изогнутый игровой монитор 1000R с разрешением QHD, частотой 165 Гц и поддержкой FreeSync Premium.',
    specs: {
      'Диагональ': '32 дюйма',
      'Матрица': 'VA, изогнутая 1000R',
      'Разрешение': '2560 × 1440 (QHD)',
      'Частота обновления': '165 Гц',
      'Время отклика': '1 мс',
      'Гарантия': '24 месяца'
    }
  },
  {
    id: 12,
    title: 'Монитор 27" Dell S2722QC 4K',
    category: 'monitors',
    price: 29990,
    discountPercent: 0,
    rating: 4.4,
    isAvailable: false,
    image: 'images/dell-s2722qc.svg',
    description: 'Офисный 4K-монитор с точной цветопередачей, USB-C подключением и зарядкой ноутбука по одному кабелю.',
    specs: {
      'Диагональ': '27 дюймов',
      'Матрица': 'IPS',
      'Разрешение': '3840 × 2160 (4K UHD)',
      'Порты': 'USB-C (65 Вт), HDMI',
      'Частота обновления': '60 Гц',
      'Гарантия': '36 месяцев'
    }
  }
];
