// Copia las fotos en public/assets/photos/ y usa rutas relativas, por ejemplo
// { src: "assets/photos/cordoba.webp", alt: "Descripción de la foto", caption: "Dedicatoria" }.
// Una ruta vacía conserva la ilustración original o el marco de papel.
export const heroPhoto = { src: "", alt: "", caption: "" };

// Una foto principal por número de casilla. Solo se muestra dentro de la sorpresa.
export const memoryPhotos = {
  9: { src: "assets/photos/dia-09.jpg", alt: "Una fotografía nuestra juntos", caption: "" },
};

// Fotos adicionales para el álbum del día 9, en orden de lectura.
export const galleryPhotos = [];

// La tira del aniversario solo se monta al abrir la sorpresa final.
export const finalSurprisePhotos = [
  { src: "", alt: "Nuestra primera fotografía del álbum", caption: "" },
  { src: "", alt: "Nuestra fotografía de aniversario", caption: "Córdoba" },
  { src: "", alt: "Otro instante juntos", caption: "" },
];
