/* Порядок в этом списке задаёт порядок на странице.
   Для новой карточки с фотографией см. пример в README.md. */
const projects = [
  {
    name: 'Café de Paris',
    category: 'Французский ресторан',
    url: 'https://bursh2025.github.io/cafe-de-paris-minsk/',
    scene: 'paris',
    social: 'cafedeparisminsk',
    logo: 'images/paris.svg',
    locations: [
      {
        address: 'ул. Карла Маркса, 8',
        slug: 'paris', relax: 'cafe-deparis',
        note: 'В Яндекс Картах — ул. Володарского, 21',
        yandex: 'https://yandex.by/maps/org/cafe_de_paris/1321672131/',
        google: 'https://www.google.com/maps/search/?api=1&query=Caf%C3%A9+de+Paris%2C+Minsk&query_place_id=ChIJSbtlx8LP20YRRldHqKRFl2I'
      }
    ]
  },
  {
    name: 'Michel',
    category: 'Европейское кафе',
    url: 'https://bursh2025.github.io/michel-minsk/',
    scene: 'michel',
    social: 'michelcafe.minsk',
    locations: [
      {
        address: 'ул. Карла Маркса, 9',
        slug: 'michel', relax: 'michel',
        yandex: 'https://yandex.by/maps/org/michel/115601659483/',
        google: 'https://www.google.com/maps/search/?api=1&hl=ru&query='+encodeURIComponent('Michel ул. Карла Маркса, 9 Минск')
      }
    ]
  },
  {
    name: 'Milano',
    category: 'Итальянское кафе',
    url: 'https://bursh2025.github.io/milano-preview/',
    scene: 'milano',
    social: 'milanocafe_minsk',
    locations: [
      {
        address: 'ул. Володарского, 19',
        slug: 'milano', relax: 'milanocafe',
        yandex: 'https://yandex.by/maps/org/milano/1393492015/',
        google: 'https://www.google.com/maps/search/?api=1&hl=ru&query='+encodeURIComponent('Milano ул. Володарского, 19 Минск')
      }
    ]
  },
  {
    name: 'PAUL',
    category: 'Французские пекарни',
    url: 'https://bursh2025.github.io/PAULL/',
    scene: 'paul',
    social: 'paul.belarus',
    logo: 'images/paul.svg',
    locations: [
      {
        address: 'ул. Интернациональная, 21',
        slug: 'paul-international', short: 'Интернациональная, 21', relax: 'paul',
        yandex: 'https://yandex.by/maps/org/paul/106379170969/',
        google: 'https://www.google.com/maps/search/?api=1&hl=ru&query='+encodeURIComponent('PAUL ул. Интернациональная, 21 Минск')
      },
      {
        address: 'ул. Карла Маркса, 17',
        slug: 'paul-marx', short: 'Карла Маркса, 17', relax: 'paul-7',
        yandex: 'https://yandex.by/maps/org/paul/210637050046/',
        google: 'https://www.google.com/maps/search/?api=1&hl=ru&query='+encodeURIComponent('PAUL ул. Карла Маркса, 17 Минск')
      },
      {
        address: 'пр-т Независимости, 48',
        slug: 'paul-avenue', short: 'Независимости, 48', relax: 'paul-4',
        note: 'В Яндекс Картах — б-р Мулявина, 2',
        yandex: 'https://yandex.by/maps/org/paul/210720313594/',
        google: 'https://www.google.com/maps/search/?api=1&hl=ru&query='+encodeURIComponent('PAUL бульвар Мулявина 2 Минск')
      },
      {
        address: 'ул. Петра Мстиславца, 11',
        slug: 'paul-dana', short: 'Dana Mall', relax: 'paul-1',
        note: 'ТРЦ Dana Mall, 1-й этаж',
        yandex: 'https://yandex.by/maps/org/paul/192106098226/',
        google: 'https://www.google.com/maps/search/?api=1&hl=ru&query='+encodeURIComponent('PAUL ул. Петра Мстиславца, 11 Минск')
      },
      {
        address: 'пр-т Победителей, 65',
        slug: 'paul-zamok', short: 'ТЦ «Замок»', relax: 'paul-2',
        note: 'ТЦ «Замок», 1-й этаж',
        yandex: 'https://yandex.by/maps/org/paul/174417984424/',
        google: 'https://www.google.com/maps/search/?api=1&hl=ru&query='+encodeURIComponent('PAUL пр-т Победителей, 65 Минск')
      }
    ]
  }
];
