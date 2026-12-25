import type { StorageSystemId } from "./storageSystems";

export type ScenePartKind = "structure" | "primary" | "bracing" | "rolling" | "safety" | "hardware" | "cargo";
export type ScenePart = { kind: ScenePartKind; title: string; text: string };
export type SystemPalette = { structure: number; primary: number };

export const systemPalettes: Record<StorageSystemId, SystemPalette> = {
  conventional: { structure: 0x31566a, primary: 0xef7138 },
  compact: { structure: 0x23465a, primary: 0xb77732 },
  cantilever: { structure: 0x4c5a63, primary: 0xc95c32 },
  dynamic: { structure: 0x31576b, primary: 0xd5652d },
  mobile: { structure: 0x365c63, primary: 0x5c927f },
  shuttle: { structure: 0x263f62, primary: 0xd17b32 },
  mezzanine: { structure: 0x58656a, primary: 0xb9903b },
  picking: { structure: 0x46745e, primary: 0x879c65 },
  miniload: { structure: 0x385070, primary: 0x60a4a6 },
  automated: { structure: 0x1e4965, primary: 0xe08337 },
  autoportant: { structure: 0x293e57, primary: 0xaa8350 },
};

const sharedDescriptions: Record<ScenePartKind, string> = {
  structure: "Elementos portantes que reciben las cargas del sistema y las transmiten a sus apoyos.",
  primary: "Elementos principales de almacenamiento, transporte o manipulación propios de esta tecnología.",
  bracing: "Perfiles y guías que arriostran, alinean o conducen el movimiento del sistema.",
  rolling: "Rodillos y elementos de rodadura que facilitan el movimiento de la carga o del equipo.",
  safety: "Protecciones, topes y señalización visual para delimitar zonas o retener elementos.",
  hardware: "Placas, conectores, fijaciones y accesorios de unión representados de forma conceptual.",
  cargo: "Unidades de carga ilustrativas; su geometría no representa una especificación de producto.",
};

const titles: Record<StorageSystemId, Partial<Record<ScenePartKind, string>>> = {
  conventional: { structure: "Bastidores y puntales", primary: "Largueros y conectores", bracing: "Diagonales y separadores", safety: "Protecciones y topes", hardware: "Placas base y seguros", cargo: "Paletas y unidades de carga" },
  compact: { structure: "Puntales de calle", primary: "Carriles de apoyo", bracing: "Atados y arriostramientos", safety: "Topes de entrada", hardware: "Ménsulas de apoyo", cargo: "Paletas en profundidad" },
  cantilever: { structure: "Columnas y bases", primary: "Brazos en voladizo", bracing: "Arriostramiento longitudinal", safety: "Retenedores de brazo", hardware: "Placas y anclajes", cargo: "Cargas largas" },
  dynamic: { structure: "Bastidores portantes", primary: "Canales FIFO", bracing: "Guías laterales", rolling: "Rodillos y frenos", safety: "Separadores y topes", hardware: "Apoyos de canal", cargo: "Paletas en flujo" },
  mobile: { structure: "Bloques de estantería", primary: "Chasis y accionamiento", bracing: "Raíles de rodadura", rolling: "Ruedas y carros", safety: "Barreras y enclavamientos", hardware: "Soportes de bastidor", cargo: "Unidades almacenadas" },
  shuttle: { structure: "Bastidores de canal", primary: "Carro satélite", bracing: "Canales de rodadura", rolling: "Ruedas del shuttle", safety: "Topes de canal", hardware: "Estaciones de centrado", cargo: "Paletas en canal" },
  mezzanine: { structure: "Pilares y vigas", primary: "Forjado y viguetas", bracing: "Escalera y pasarela", safety: "Barandillas y rodapié", hardware: "Placas de apoyo", cargo: "Material de picking" },
  picking: { structure: "Bastidores de picking", primary: "Bandejas y niveles", bracing: "Separadores y soportes", safety: "Señalización de ubicaciones", hardware: "Conectores de estante", cargo: "Cubetas y referencias" },
  miniload: { structure: "Estantería para cubetas", primary: "Transelevador y extractor", bracing: "Ménsulas de cubeta", rolling: "Guías del equipo", safety: "Cerramiento de seguridad", hardware: "Puestos de transferencia", cargo: "Cubetas y cajas" },
  automated: { structure: "Estanterías de gran altura", primary: "Mástil y carro extractor", bracing: "Carriles guía", rolling: "Ruedas del transelevador", safety: "Protecciones del pasillo", hardware: "Estación de cabecera", cargo: "Paletas automatizadas" },
  autoportant: { structure: "Bastidores autoportantes", primary: "Cubierta y fachadas", bracing: "Correas y arriostramientos", safety: "Protecciones perimetrales", hardware: "Cimentación y anclajes", cargo: "Paletas almacenadas" },
};

export function getSceneParts(systemId: StorageSystemId): ScenePart[] {
  return (Object.entries(titles[systemId]) as [ScenePartKind, string][]).map(([kind, title]) => ({
    kind,
    title,
    text: sharedDescriptions[kind],
  }));
}

export function getScenePart(systemId: StorageSystemId, kind: ScenePartKind): ScenePart | undefined {
  return getSceneParts(systemId).find((part) => part.kind === kind);
}
