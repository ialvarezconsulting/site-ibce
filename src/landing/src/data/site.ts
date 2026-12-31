export const SITE = {
  name: "Iglesia Bíblica Camino de Esperanza",
  shortName: "Camino de Esperanza",
  legalName: "Asociación Cristiana Camino de Esperanza",
  affiliation: "AIBC",
  leadPastor: "Bolívar Danilo Mejías Rojas",
  address: {
    locality: "Guayabo de Bagaces",
    region: "Guanacaste",
    country: "Costa Rica",
    countryCode: "CR",
  },
  geo: { lat: 10.7021264, lng: -85.2238343 },
} as const;

export const LINKS = {
  mapsPlace:
    "https://www.google.com/maps/place/Iglesia+B%C3%ADblica+Camino+de+Esperanza/@10.7016837,-85.2250672,17z/data=!4m6!3m5!1s0x8f755c4ecfbd6e27:0x1124288e4fe24a47!8m2!3d10.7021264!4d-85.2238343!16s%2Fg%2F11c1pdxk9j?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D",
  mapsEmbed:
    "https://www.google.com/maps?q=10.7021264,-85.2238343&z=16&output=embed",
  mapsDirections:
    "https://www.google.com/maps/dir/?api=1&destination=10.7021264,-85.2238343",
  facebook: "https://www.facebook.com/IglesiaBiblicaCaminodeEsperanza",
  welcomeForm:
    "https://docs.google.com/forms/d/e/1FAIpQLScOfvXhiLUKsv11nsDPHeYaNmFvrRtczR_CFmcIkvU9SclyNw/viewform",
  doIt: "https://doitcenterfoundation.com/",
  misionActivacion: "https://missionactivation.org/",
  arbolDeVida: "https://arboldevida.camp/",
  beyondTheKnown: "https://www.beyondtheknown.org/",
  bancoDeAlimentos: "https://bancodealimentos.or.cr/",
} as const;

export const MEETING_SCHEDULE = [
  { id: "sunday", time: "9:00 a.m.", children: true },
  { id: "wednesday", time: "7:00 p.m.", children: false },
] as const;

export type ScheduleId = (typeof MEETING_SCHEDULE)[number]["id"];
