import type { ScheduleId } from "./site";

export const LANGS = ["es", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "es";
export const LANG_STORAGE_KEY = "ibce-lang";

export function isLang(value: unknown): value is Lang {
  return value === "es" || value === "en";
}

/**
 * Contrato de atributos para componentes (Fase 4) y script de idioma (Fase 5).
 * El servidor renderiza el español y el script de idioma solo intercambia
 * texto y atributos con `textContent` / `setAttribute`, sin construir marcado.
 *
 * - Texto visible: `data-es={es.ruta} data-en={en.ruta}` con el texto español
 *   como hijo; en cliente `el.textContent = el.dataset[lang]`.
 * - Alt de imagen informativa: `alt={es.images.x}` más
 *   `data-alt-es={es.images.x} data-alt-en={en.images.x}`; en cliente
 *   `img.alt = img.dataset[...]`.
 * - Aria-label: `aria-label={es.a11y.x}` más
 *   `data-aria-es={es.a11y.x} data-aria-en={en.a11y.x}`; en cliente
 *   `setAttribute("aria-label", ...)`.
 * - Título del documento: `data-es={es.meta.title} data-en={en.meta.title}`
 *   en el elemento title con texto inicial español; en cliente
 *   `document.title = ...`.
 * - Meta description: valor inicial `es.meta.description` desde `BaseLayout`;
 *   actualización con `en.meta.description`.
 * - Imagen decorativa (hero): `alt=""` y contenedor `aria-hidden="true"`,
 *   sin claves de diccionario ni cambios.
 *
 * El título del hero se renderiza en dos elementos span (uno por línea)
 * separados por un salto de línea real del marcado. El lead de obra social se
 * renderiza en diez nodos en orden (span/negrita/enlace) usando los tramos de
 * `communityCare.lead`, con `years`, `families` y `bags` en negrita y
 * `bancoDeAlimentos` y `btk` como enlaces externos.
 * `actions.welcomeCard` se reutiliza en hero y footer; `nav.*` se reutiliza
 * en la navegación de escritorio y en el drawer móvil.
 */
export interface Dictionary {
  meta: {
    title: string;
    description: string;
  };
  a11y: {
    skipToContent: string;
    brandLabel: string;
    navLabel: string;
    languageGroupLabel: string;
    switchToSpanish: string;
    switchToEnglish: string;
    heroTimesLabel: string;
  };
  actions: {
    welcomeCard: string;
    directions: string;
    openInMaps: string;
  };
  nav: {
    identity: string;
    ministries: string;
    communityCare: string;
    visitUs: string;
    menuToggle: string;
  };
  hero: {
    location: string;
    titleLine1: string;
    titleLine2: string;
    lead: string;
    timesKicker: string;
  };
  schedule: Record<ScheduleId, { day: string; service: string }>;
  identity: {
    kicker: string;
    title: string;
    believe: {
      kicker: string;
      heading: string;
      body: string;
      values: string;
    };
    history: {
      kicker: string;
      heading: string;
      body: string;
      pastorLabel: string;
      pastorSuffix: string;
    };
  };
  ministries: {
    kicker: string;
    title: string;
    items: {
      generations: { label: string; title: string; description: string };
      formation: { label: string; title: string; description: string };
      service: { label: string; title: string; description: string };
    };
  };
  communityCare: {
    kicker: string;
    title: string;
    lead: {
      beforeYears: string;
      years: string;
      betweenYearsAndFamilies: string;
      families: string;
      betweenFamiliesAndPartner: string;
      bancoDeAlimentos: string;
      betweenPartnerAndBags: string;
      bags: string;
      afterBags: string;
      btk: string;
    };
    partners: {
      doIt: { name: string; description: string };
      misionActivacion: { name: string; description: string };
      arbolDeVida: { name: string; description: string };
    };
  };
  footer: {
    quote: string;
    facebook: string;
    headings: {
      times: string;
      location: string;
      contact: string;
    };
    addressReference: string;
    note: string;
    copyright: string;
    registration: string;
  };
  images: {
    worshipAlt: string;
    pastorAlt: string;
    entranceAlt: string;
  };
}

export const es: Dictionary = {
  meta: {
    title: "Iglesia Bíblica Camino de Esperanza, Guayabo de Bagaces",
    description:
      "Iglesia Bíblica Camino de Esperanza en Guayabo de Bagaces, Guanacaste. Reuniones los domingos a las 9:00 a.m. y oración los miércoles a las 7:00 p.m.",
  },
  a11y: {
    skipToContent: "Saltar al contenido",
    brandLabel: "Iglesia Bíblica Camino de Esperanza",
    navLabel: "Principal",
    languageGroupLabel: "Idioma / Language",
    switchToSpanish: "ES: Cambiar a español",
    switchToEnglish: "EN: Switch to English",
    heroTimesLabel: "Horarios de reunión",
  },
  actions: {
    welcomeCard: "Llenar tarjeta de bienvenida",
    directions: "Cómo llegar",
    openInMaps: "Ver en Google Maps",
  },
  nav: {
    identity: "Identidad",
    ministries: "Ministerios",
    communityCare: "Obra social",
    visitUs: "Visítanos",
    menuToggle: "Menú",
  },
  hero: {
    location: "Guayabo de Bagaces, Guanacaste, Costa Rica",
    titleLine1: "Iglesia Bíblica",
    titleLine2: "Camino de Esperanza",
    lead: "Una iglesia cristiana en Guayabo que enseña la Biblia, forma personas y apoya a las familias de la comunidad.",
    timesKicker: "Horarios de reunión",
  },
  schedule: {
    sunday: {
      day: "Domingos",
      service: "Reunión principal (niños y adolescentes)",
    },
    wednesday: {
      day: "Miércoles",
      service: "Servicio de oración",
    },
  },
  identity: {
    kicker: "Identidad",
    title: "Una iglesia basada en la Biblia y abierta a todos",
    believe: {
      kicker: "Qué creemos",
      heading: "Seguir a Jesucristo en la fe y en el servicio",
      body: "Creemos que la fe en Jesús transforma tanto la vida personal como la de la comunidad. Buscamos compartir su mensaje, aprender juntos de la Biblia, formar líderes y ayudar de forma práctica a quienes lo necesitan.",
      values:
        "Respeto, integridad, compromiso, amor, cooperación, esfuerzo, lealtad y responsabilidad.",
    },
    history: {
      kicker: "Historia y liderazgo",
      heading: "Cómo comenzamos",
      body: "Comenzamos en 1996 visitando casas en la comunidad para compartir el mensaje cristiano. El 4 de junio de 2000 quedamos establecidos formalmente como iglesia, afiliada a la Asociación de Iglesias Bíblicas Costarricenses (AIBC), y en febrero de 2004 nos constituimos legalmente como Asociación Cristiana Camino de Esperanza para nuestra administración jurídica.",
      pastorLabel: "Pastor a cargo:",
      pastorSuffix: "al frente de la iglesia desde sus inicios.",
    },
  },
  ministries: {
    kicker: "Ministerios",
    title: "Grupos y áreas de participación",
    items: {
      generations: {
        label: "Etapas",
        title:
          "Niños, adolescentes, jóvenes, mujeres, caballeros y adultos mayores",
        description:
          "Grupos por edad para estudiar la Biblia, apoyarse y compartir.",
      },
      formation: {
        label: "Formación",
        title: "Predicación, estudios bíblicos y formación cristiana",
        description:
          "Aprendizaje continuo basado en la Biblia para aplicarlo en la vida diaria.",
      },
      service: {
        label: "Servicio",
        title: "Música, formación de líderes y administración",
        description:
          "Equipos de voluntarios que apoyan la organización y las actividades de la iglesia.",
      },
    },
  },
  communityCare: {
    kicker: "Obra social",
    title: "Apoyo a las familias de la zona y alianzas",
    lead: {
      beforeYears: "Durante más de",
      years: "25 años",
      betweenYearsAndFamilies:
        "en Guayabo y comunidades vecinas, hemos apoyado a hogares con necesidades mediante alianzas formales. Cada mes entregamos alimentos básicos a",
      families: "15 familias",
      betweenFamiliesAndPartner: "calificadas junto al",
      bancoDeAlimentos: "Banco de Alimentos de Costa Rica",
      betweenPartnerAndBags: ", además de",
      bags: "10 bolsas mensuales",
      afterBags: "adicionales con",
      btk: "Beyond the Known (BTK)",
    },
    partners: {
      doIt: {
        name: "Fundación Do It",
        description:
          "Gestión y entrega de sillas de ruedas y equipo ortopédico sin costo para personas con discapacidad.",
      },
      misionActivacion: {
        name: "Misión Activación",
        description:
          "Apoyo con alimentos, ropa y artículos para el hogar destinados a familias vulnerables.",
      },
      arbolDeVida: {
        name: "Árbol de Vida",
        description:
          "Más de 15 años de alianza en estudios bíblicos y capacitación de líderes locales.",
      },
    },
  },
  footer: {
    quote:
      "«El crecimiento de la iglesia no se mide por lo que tiene, sino por lo que puede dar.»",
    facebook: "Facebook",
    headings: {
      times: "Horarios",
      location: "Dirección",
      contact: "Contacto",
    },
    addressReference: "500 metros sur y 50 metros este del EBAIS",
    note: "Únicos canales oficiales. No solicitamos dinero ni datos personales por mensaje.",
    copyright:
      "© 2026 Asociación Cristiana Camino de Esperanza, afiliada a la AIBC",
    registration: "Inscrita en el Registro de Asociaciones, Costa Rica",
  },
  images: {
    worshipAlt: "Congregación de pie durante un tiempo de alabanza y adoración",
    pastorAlt: "Pastor Bolívar Danilo Mejías Rojas junto a su esposa Maritza Elizondo Muñoz",
    entranceAlt: "Entrada del templo con el cartel Bienvenidos a Casa",
  },
};

export const en: Dictionary = {
  meta: {
    title: "Camino de Esperanza Bible Church, Guayabo de Bagaces",
    description:
      "Camino de Esperanza Bible Church in Guayabo de Bagaces, Guanacaste. Gatherings on Sundays at 9:00 a.m. and prayer on Wednesdays at 7:00 p.m.",
  },
  a11y: {
    skipToContent: "Skip to content",
    brandLabel: "Camino de Esperanza Bible Church",
    navLabel: "Main",
    languageGroupLabel: "Idioma / Language",
    switchToSpanish: "ES: Switch to Spanish",
    switchToEnglish: "EN: Switch to English",
    heroTimesLabel: "Gathering times",
  },
  actions: {
    welcomeCard: "Fill out welcome card",
    directions: "Get directions",
    openInMaps: "Open in Google Maps",
  },
  nav: {
    identity: "Identity",
    ministries: "Ministries",
    communityCare: "Community Care",
    visitUs: "Visit Us",
    menuToggle: "Menu",
  },
  hero: {
    location: "Guayabo de Bagaces, Guanacaste, Costa Rica",
    titleLine1: "Camino de Esperanza",
    titleLine2: "Bible Church",
    lead: "A Christian church in Guayabo that teaches the Bible, helps people grow in their faith, and supports local families.",
    timesKicker: "Gathering times",
  },
  schedule: {
    sunday: {
      day: "Sundays",
      service: "Main service (kids & teens)",
    },
    wednesday: {
      day: "Wednesdays",
      service: "Prayer service",
    },
  },
  identity: {
    kicker: "Identity",
    title: "A church grounded in the Bible and open to everyone",
    believe: {
      kicker: "What we believe",
      heading: "Following Jesus in faith and everyday service",
      body: "We believe faith in Jesus transforms both personal life and the community around us. We share his message, learn from the Bible together, develop leaders, and offer practical help to those in need.",
      values:
        "Respect, integrity, commitment, love, cooperation, diligence, loyalty, and accountability.",
    },
    history: {
      kicker: "History & leadership",
      heading: "How we started",
      body: "We started in 1996 by visiting local homes to share the Christian message. On June 4, 2000, we were formally established as a church affiliated with the Association of Costa Rican Bible Churches (AIBC), and in February 2004 we were legally incorporated as the Christian Association Camino de Esperanza for legal administration.",
      pastorLabel: "Lead pastor:",
      pastorSuffix: "leading the church since its earliest days.",
    },
  },
  ministries: {
    kicker: "Ministries",
    title: "Groups and ways to participate",
    items: {
      generations: {
        label: "Generations",
        title: "Children, teens, young adults, women, men, and seniors",
        description:
          "Age-based groups to study the Bible, support one another, and connect.",
      },
      formation: {
        label: "Formation",
        title: "Preaching, Bible studies, and Christian growth",
        description:
          "Ongoing learning based on the Bible and applied to everyday life.",
      },
      service: {
        label: "Service",
        title: "Music, leadership training, and administration",
        description:
          "Volunteer teams who help run and organize church activities.",
      },
    },
  },
  communityCare: {
    kicker: "Community Care",
    title: "Support for local families and partnerships",
    lead: {
      beforeYears: "For more than",
      years: "25 years",
      betweenYearsAndFamilies:
        "in Guayabo and neighboring communities, we have supported households in need through formal partnerships. Every month we deliver staple food to",
      families: "15 qualifying families",
      betweenFamiliesAndPartner: "with",
      bancoDeAlimentos: "Banco de Alimentos de Costa Rica",
      betweenPartnerAndBags: ", plus",
      bags: "10 additional monthly bags",
      afterBags: "with",
      btk: "Beyond the Known (BTK)",
    },
    partners: {
      doIt: {
        name: "Fundación Do It",
        description:
          "Sourcing and providing wheelchairs and orthopedic equipment at no cost for people with disabilities.",
      },
      misionActivacion: {
        name: "Misión Activación",
        description:
          "Support with food, clothing, and household essentials for vulnerable families.",
      },
      arbolDeVida: {
        name: "Árbol de Vida",
        description:
          "More than 15 years partnering in Bible studies and local leadership training.",
      },
    },
  },
  footer: {
    quote:
      "“The growth of the church is not measured by what it owns, but by what it can give.”",
    facebook: "Facebook",
    headings: {
      times: "Times",
      location: "Location",
      contact: "Contact",
    },
    addressReference: "500 m south and 50 m east of the EBAIS clinic",
    note: "Our only official channels. We never ask for money or personal details by message.",
    copyright:
      "© 2026 Christian Association Camino de Esperanza, affiliated with AIBC",
    registration: "Registered nonprofit association, Costa Rica",
  },
  images: {
    worshipAlt: "Congregation standing together during worship",
    pastorAlt: "Pastor Bolívar Danilo Mejías Rojas with his wife Maritza Elizondo Muñoz",
    entranceAlt: "Sanctuary entrance featuring the Welcome Home sign",
  },
};

export const dictionaries: Record<Lang, Dictionary> = { es, en };

export function getDictionary(lang: Lang): Dictionary {
  return dictionaries[lang];
}
