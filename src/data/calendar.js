import { memoryPhotos } from "./photos.js";

// En desarrollo, false permite abrir el aniversario al completar el día 24.
// La versión que se regala siempre exige la fecha del aniversario.
export const REQUIRE_ANNIVERSARY_DATE_IN_DEV = true;

// All personal content lives here. Empty photo paths render illustrated placeholders.
// privateLabel is a planning note: it is NEVER rendered in the recipient's UI.
export const config = {
  year: 2026,
  month: 12,
  timeZone: "Europe/Madrid",
  recipientName: "",
  storageKey: "diciembre-contigo-2026-v1",
  brand: "Diciembre, contigo",
  welcome: {
    eyebrow: "UN DICIEMBRE SORPRENDENTE",
    title: "24 sorpresas para",
    titleAccent: "mi persona favorita.",
    intro:
      "Una pequeña sorpresa para cada día. Ábrelas despacito y disfruta de cada una. Y ten paciencia… si puedes. ❤️",
    cta: "Descubrir mis sorpresas",
    signature: "Con todo mi cariño",
  },
  anniversary: {
    date: "2026-12-29",
    location: "Córdoba",
    years: 3,
    teaser: "Has desbloqueado una sorpresa final ❤️",
    cta: "Abrir sorpresa del 29",
    title: "Tres años. Y todo lo que nos queda.",
    message: "Un lugar para celebrar nuestros tres años juntos, en Córdoba.",
    letter: {
      text: "Aquí irá mi carta de aniversario para ti.",
      placeholder: true,
    },
    timeline: [
      { date: "29 de diciembre de 2023", title: "Nuestro comienzo", memoryText: "" },
      { date: "Diciembre de 2026", title: "24 sorpresas para ti", memoryText: "" },
      { date: "29 de diciembre de 2026", title: "Tres años juntos, en Córdoba", memoryText: "" },
    ],
  },
};

export const vouchers = [
  {
    id: "01",
    title: "Sí a todo",
    description: "Durante un rato, tú mandas y yo digo que sí.",
  },
  {
    id: "02",
    title: "Vale por un postre",
    description: "El que tú quieras, donde tú quieras.",
  },
  {
    id: "03",
    title: "Besos donde quieras",
    description: "Tú eliges el sitio, yo pongo el resto.",
  },
  {
    id: "04",
    title: "Masaje de 30 minutos",
    description: "Sin prisas, sin reloj y solo para ti.",
  },
  {
    id: "05",
    title: "Cena romántica",
    description: "Preparada u organizada por mí, para ti.",
  },
  {
    id: "06",
    title: "Desayuno en la cama",
    description: "Con servicio completo y extra de amor.",
  },
];

const physical = (day, privateLabel, extra = {}) => ({
  day,
  type: "physical",
  privateLabel,
  title: "Una sorpresa entre tus manos.",
  rewardText: "Hoy toca desenvolver un poquito de ilusión.",
  physicalGiftHint: `Busca el paquetito número ${day}.`,
  note: "El secreto está dentro. Ábrelo a tu ritmo.",
  ...extra,
});
const voucherDay = (day, voucherIds, extra = {}) => ({
  day,
  type: "vouchers",
  title: "Tiempo para nosotros.",
  rewardText: "Hay regalos que se disfrutan juntos. Tú eliges cuándo.",
  voucherIds,
  ...extra,
});

const entries = [
  {
    day: 1,
    type: "letter",
    interactionType: "day-one",
    privateLabel: "Carta física de bienvenida + QR",
    title: "Quién nos lo iba a decir",
    rewardText: "",
    letter: {
      text: `Bueno, pues aquí empieza una de las partes más especiales de este calendario. Como sé lo mucho que te gusta que te diga cosas bonitas (aunque luego me haga el tonto), he querido aprovechar estos 24 días para escribirte algunas de esas cosas que pienso muchas veces, pero que no siempre te digo.

Durante estos días vas a encontrarte con recuerdos nuestros y un montón de cosas que me encantan de ti y qué mejor manera de empezar que recordando cómo empezó todo.

Pensar que todo empezó siendo vecinos de la misma urba y que ahora llevemos tres años juntos me sigue sorprendiendo. Qué suerte tuve de vivir al lado de la mujer de mi vida. Sobre todo porque al principio yo pensaba: «¿Y esta niñata qué hace viniendo con los mayores?».

Y mírame después, buscando cualquier excusa para verte, jugando a las cartas contigo, preguntándote si ibas a bajar a la piscina o saliendo de casa justo cuando sabía que ibas a pasar.

Me pasé dos años intentando conquistarte (aunque tú dices que fueron 3) mientras tú te hacías la dura. Hasta que decidí aplicar mi maravillosa estrategia de dejar de hacerte caso… y coló jeje.

Quién me iba a decir entonces que aquella chica acabaría siendo la persona con la que quiero compartir mi vida.

Y pensar que todo esto empezó simplemente por vivir en la misma urba. ❤️`,
    },
  },
  physical(2, "Kit Kat", {
    interactionType: "scratch",
    scratchPhoto: {
      src: "assets/photos/dia-02.webp",
      alt: "Una fotografía nuestra juntos",
    },
  }),
  physical(3, "Mascarilla facial hidratante", {
    interactionType: "bubbles",
    title: "Un pequeño mimo para ti.",
    rewardText: "Hoy toca un poquito de cuidado y cariño.",
    physicalGiftHint: "Busca el paquetito número 3. ❤️",
    note: "",
  }),
  physical(4, "Gomas de pelo", {
    interactionType: "hearts",
    title: "Hay cosas que se eligen con el corazón.",
    rewardText: "Hoy tienes otro detallito preparado.",
    physicalGiftHint: "Busca el paquetito número 4. ❤️",
    note: "",
    heartMessages: [
      "Me encanta verte sonreír.",
      "Por muchos años más juntos.",
      "Y todavía quedan muchas sorpresas por abrir…",
    ],
  }),
  voucherDay(5, ["01", "02"], {
    interactionType: "voucher-envelope",
    title: "Dos cosas para ti.",
    rewardText: "Tus dos vales ya te esperan.",
  }),
  physical(6, "Vela aromática de frutos rojos", {
    interactionType: "candle",
    title: "Un poquito de luz para ti.",
    rewardText: "Hoy toca ponerle un poquito de luz a tu día.",
    physicalGiftHint: "Busca el paquetito número 6. ❤️",
    note: "",
  }),
  physical(7, "Reese's", {
    interactionType: "luck-machine",
    title: "¡Premio asegurado!",
    rewardText: "¡Premio asegurado!",
    physicalGiftHint: "Busca el paquetito número 7. ❤️",
    note: "",
  }),
  physical(8, "Diadema nueva", {
    interactionType: "ribbon-pull",
    title: "Hay algo escondido aquí…",
    rewardText: "Hay una sorpresita esperándote.",
    physicalGiftHint: "Busca el paquetito número 8. ❤️",
    note: "",
  }),
  {
    day: 9,
    type: "memory",
    interactionType: "photo-puzzle",
    privateLabel: "Fotografía con dedicatoria, física y digital",
    title: "Reconstruye nuestro recuerdo.",
    rewardText: "Este recuerdo también tiene una versión física. Busca el paquetito número 9. ❤️",
    day9Photo: memoryPhotos[9].src,
    day9Back: "Este recuerdo también tiene una versión física.\n\nBusca el paquetito número 9. ❤️",
    image: memoryPhotos[9],
    special: true,
  },
  physical(10, "Máscara de pestañas y lápiz de ojos", {
    interactionType: "paper-layers",
    rewardText: "Hoy tienes un detallito para ti.",
    physicalGiftHint: "Busca el paquetito número 10. ❤️",
    note: "",
  }),
  voucherDay(11, ["03", "04"], { interactionType: "voucher-envelope" }),
  physical(12, "Su dulce favorito", {
    interactionType: "fortune-wheel",
    rewardText: "Hoy toca algo dulce.",
    physicalGiftHint: "Busca el paquetito número 12. ❤️",
    note: "",
    wheelSegments: [
      "HOY",
      "TOCA",
      "ALGO",
      "MUY",
      "DULCE",
      "❤️",
    ],
  }),
  physical(13, "Parches hidratantes para los ojos", {
    interactionType: "scratch-pearl",
    variant: "pearl",
    rewardText: "Hoy toca dedicarte un ratito.",
    physicalGiftHint: "Busca el paquetito número 13. ❤️",
    note: "",
  }),
  physical(14, "Lencería, primera parte", {
    interactionType: "tear-wrapper",
    rewardText: "Hoy tienes una sorpresa un poquito especial.",
    physicalGiftHint: "Busca el paquetito número 14. ❤️",
    note: "",
  }),
  physical(15, "Rodillo facial de jade", {
    interactionType: "slide-cover",
    rewardText: "",
    physicalGiftHint: "Busca el paquetito número 15. ❤️",
    note: "",
  }),
  physical(16, "Gafas de sol", {
    interactionType: "secret-date",
    secretDate: "2023-11-17",
    secretHint: "Fue el día de nuestro primer beso.",
    rewardText: "¡Te has acordado!",
    physicalGiftHint: "Busca el paquetito número 16. ❤️",
    note: "",
  }),
  physical(17, "Kit Kat", {
    interactionType: "hearts",
    title: "Hay cosas que se eligen con el corazón.",
    rewardText: "",
    physicalGiftHint: "Busca el paquetito número 17. ❤️",
    note: "",
    heartMessages: [
      "Me encanta lo mucho que te ilusionan las sorpresas.",
      "Me encanta que te alegres conmigo cuando algo me sale bien.",
      "Me encantan los detalles que tienes conmigo, aunque digas que no eres nada moñas.",
    ],
  }),
  physical(18, "Esponjitas de maquillaje", {
    interactionType: "bubbles-eighteen",
    rewardText: "Hoy tienes otro detallito esperándote.",
    physicalGiftHint: "Busca el paquetito número 18. ❤️",
    note: "",
    bubbleArrangement: [
      [10, 16, 75], [41, 7, 69], [72, 20, 78], [5, 47, 68],
      [37, 43, 91], [73, 56, 67], [19, 76, 76], [54, 77, 72],
    ],
  }),
  {
    day: 19,
    type: "in-person",
    privateLabel: "Ramo de flores",
    interactionType: "bouquet",
    title: "Un ramo para ti.",
    rewardText: "Hoy tu regalo no está escondido en ningún paquete. Te lo daré cuando nos veamos. ❤️",
    note: "",
  },
  physical(20, "Segunda vela aromática", {
    interactionType: "candle",
    candleRevealMode: "direct",
    interactionTitle: "Un poquito de luz para hoy.",
    rewardText: "Una pequeña sorpresa para alegrarte el día.",
    physicalGiftHint: "Busca el paquetito número 20. ❤️",
    note: "",
  }),
  physical(21, "Lencería, segunda parte", {
    interactionType: "quiz-twenty-one",
    rewardText: "¡Mentira, yo te quiero más! ❤️",
    physicalGiftHint: "Ahora ve a buscar el paquetito número 21.",
    note: "",
    quiz: {
      question: "¿Quién quiere más al otro?",
      options: ["Yo te quiero más", "Tú me quieres más", "Los dos por igual"],
    },
  }),
  voucherDay(22, ["05", "06"], {
    interactionType: "voucher-envelope",
    voucherLayout: "pair",
    interactionTitle: "Dos planes que tenemos pendientes.",
    interactionInstruction: "Abre los sobres y descubre tus vales.",
    title: "Dos planes que tenemos pendientes.",
    rewardText: "",
    voucherCompleteText: "Estos dos planes los tenemos que cumplir. ❤️",
  }),
  physical(23, "Bolso negro", {
    interactionType: "gift-box",
    rewardText: "Ya casi estamos en Navidad…",
    physicalGiftHint: "Busca el paquetito número 23. ❤️",
    note: "",
  }),
  {
    day: 24,
    type: "future",
    special: true,
    interactionType: "future-letter",
    privateLabel: "Vino blanco para nuestra primera casa + carta",
    title: "24 de diciembre",
    interactionInstruction: "El último regalo es un poquito diferente.",
    letter: {
      text: "Mi amor,\n\nLlegamos al último día de este calendario, pero hay una cosa que me hace mucha más ilusión que cualquiera de estos regalos.\n\nPensar en todo lo que todavía nos queda por vivir juntos.\n\nEn nuestros planes, nuestros viajes, nuestras cenas, nuestras series… y en ese día en el que tengamos nuestra propia casa.\n\nPor eso, el regalo de hoy es un poquito diferente.\n\nBusca el paquetito número 24. ❤️",
      signature: "Te quiero ❤️",
    },
    meaningCta: "Descubrir el significado del regalo",
    meaning: "Es una botella de vino para guardar hasta el día en que tengamos nuestra primera casa.\n\nY cuando llegue ese momento, la abrimos juntos para celebrar todo lo que hemos conseguido. ❤️",
    closing: "24 días, 24 sorpresas y un montón de cosas que todavía nos quedan por vivir.",
    completionTeaser: "¿Pensabas que esto terminaba aquí? Vuelve el 29 de diciembre. ❤️",
  },
];

// Defaults can be overridden per entry. locked and opened come from resolveDoor.
export const calendar = entries.map((entry) => ({
  interactionType: "default",
  revealMode: "direct",
  image: memoryPhotos[entry.day],
  ...entry,
}));
