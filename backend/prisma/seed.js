const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const users = [
    { login: 'admin', passwd: 'admin123', role: 'admin' },
    { login: 'employee', passwd: 'employee123', role: 'employee' },
    { login: 'user', passwd: 'user123', role: 'user' }
  ];

  for (const user of users) {
    const hashedPassword = bcrypt.hashSync(user.passwd, 10);
    await prisma.user.upsert({
      where: { login: user.login },
      update: {},
      create: {
        login: user.login,
        passwd: hashedPassword,
        role: user.role
      }
    });
  }

  console.log('Seed data created successfully');

  const incidents = [
    { type: 'Драка', description: 'Массовая драка у входа в ночной клуб, задействованы 5 человек. Один госпитализирован с травмами.', location: 'ул. Ленина, 45', placeType: 'Улица/Общественное место', status: 'Закрыт', severity: 'high', datetime: new Date('2026-05-10T23:14:00'), injured: 1, dead: 0, source: 'Очевидец' },
    { type: 'Кража', description: 'Карманная кража в час пик. У пассажира похищен телефон и кошелёк в автобусе маршрута №12.', location: 'Автобус №12, остановка "Центральная"', placeType: 'Транспорт', status: 'В обработке', severity: 'medium', datetime: new Date('2026-05-18T08:35:00'), injured: 0, dead: 0, source: 'Заявление пострадавшего' },
    { type: 'Пожар', description: 'Возгорание в торговом павильоне рынка. Площадь пожара составила около 30 кв. м. Эвакуированы 12 человек.', location: 'Центральный рынок, павильон 14', placeType: 'Магазин/ТЦ', status: 'Закрыт', severity: 'critical', datetime: new Date('2026-05-03T14:22:00'), injured: 2, dead: 0, source: 'МЧС' },
    { type: 'Вандализм', description: 'Повреждение скамеек и фонарных столбов в парке. Разбиты 3 фонаря, сломаны 2 скамейки.', location: 'Парк Победы', placeType: 'Парк/Сквер', status: 'Закрыт', severity: 'low', datetime: new Date('2026-05-22T02:10:00'), injured: 0, dead: 0, source: 'Охрана парка' },
    { type: 'Ограбление', description: 'Вооружённое ограбление продуктового магазина. Преступник угрожал кассиру предметом, похожим на нож.', location: 'Магазин "Продукты", пр. Мира, 88', placeType: 'Магазин/ТЦ', status: 'В обработке', severity: 'critical', datetime: new Date('2026-05-29T20:45:00'), injured: 0, dead: 0, source: 'Камеры видеонаблюдения' },
    { type: 'Хулиганство', description: 'Группа подростков нарушала общественный порядок, выкрикивала оскорбления в адрес прохожих.', location: 'ул. Советская, сквер у фонтана', placeType: 'Парк/Сквер', status: 'Закрыт', severity: 'low', datetime: new Date('2026-06-01T19:30:00'), injured: 0, dead: 0, source: 'Патруль полиции' },
    { type: 'ДТП', description: 'Столкновение двух автомобилей на пешеходном переходе. Сбит пешеход, доставлен в больницу.', location: 'Перекрёсток ул. Гагарина и пр. Строителей', placeType: 'Улица/Общественное место', status: 'Закрыт', severity: 'critical', datetime: new Date('2026-05-07T07:55:00'), injured: 1, dead: 0, source: 'ГИБДД' },
    { type: 'Нападение', description: 'Нападение на пожилого мужчину с целью завладения имуществом. Похищена сумка с документами.', location: 'ул. Гагарина, 12, подъезд №3', placeType: 'Жилое помещение', status: 'В обработке', severity: 'high', datetime: new Date('2026-05-25T18:10:00'), injured: 1, dead: 0, source: 'Заявление пострадавшего' },
    { type: 'Распитие алкоголя', description: 'Группа лиц распивала спиртные напитки на детской площадке, нарушая общественный порядок.', location: 'Детская площадка, мкр. Солнечный, д. 5', placeType: 'Жилое помещение', status: 'Закрыт', severity: 'low', datetime: new Date('2026-06-03T16:40:00'), injured: 0, dead: 0, source: 'Жалоба жителей' },
    { type: 'Кража', description: 'Кража велосипеда из закрытого подъезда. Замок был спилен. Ущерб оценивается в 35 000 руб.', location: 'ул. Пушкина, 7, подъезд №1', placeType: 'Жилое помещение', status: 'В обработке', severity: 'medium', datetime: new Date('2026-06-05T11:00:00'), injured: 0, dead: 0, source: 'Заявление пострадавшего' },
    { type: 'Подозрительный предмет', description: 'Обнаружен бесхозный пакет у входа в торговый центр. Проведена эвакуация, оцепление. Угрозы не выявлено.', location: 'ТЦ "Галактика", главный вход', placeType: 'Магазин/ТЦ', status: 'Закрыт', severity: 'high', datetime: new Date('2026-05-15T13:20:00'), injured: 0, dead: 0, source: 'Охрана ТЦ' },
    { type: 'Конфликт', description: 'Словесный конфликт между пассажирами перерос в потасовку в вагоне метро. Потребовалось вмешательство охраны.', location: 'Станция метро "Площадь Революции"', placeType: 'Транспорт', status: 'Закрыт', severity: 'medium', datetime: new Date('2026-05-20T17:50:00'), injured: 0, dead: 0, source: 'Служба безопасности метро' },
    { type: 'Пожар', description: 'Пожар в административном здании школы. Эвакуированы 240 учеников и 18 педагогов. Пострадавших нет.', location: 'Школа №14, ул. Комсомольская, 3', placeType: 'Учреждение', status: 'Закрыт', severity: 'critical', datetime: new Date('2026-04-28T09:15:00'), injured: 0, dead: 0, source: 'МЧС' },
    { type: 'Мошенничество', description: 'Гражданин обратился с заявлением о телефонном мошенничестве. Переведено 80 000 руб. под предлогом безопасности счёта.', location: 'Онлайн / ул. Декабристов, 19', placeType: 'Жилое помещение', status: 'В обработке', severity: 'medium', datetime: new Date('2026-06-07T10:00:00'), injured: 0, dead: 0, source: 'Заявление пострадавшего' },
    { type: 'Драка', description: 'Конфликт болельщиков после футбольного матча. Пострадали 3 человека, задержаны 5.', location: 'Стадион "Динамо", выход №4', placeType: 'Учреждение', status: 'Закрыт', severity: 'high', datetime: new Date('2026-05-31T22:00:00'), injured: 3, dead: 0, source: 'Полиция' },
  ];

  for (const incident of incidents) {
    await prisma.incident.create({ data: incident });
  }

  console.log('Incidents seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
