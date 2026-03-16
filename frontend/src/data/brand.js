export const BRAND_NAME = "ArcLoom";
export const BRAND_TAGLINE = "Inherited from dynasties, made for today";
export const WHATSAPP_NUMBER = "919530212663";
export const INSTAGRAM_URL = "https://www.instagram.com/arcloomofficial?igsh=dnBwemN3ZDk4OWc0";

export const REFERENCE_FEED_IMAGES = [
  "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/al9oq9uu_IMG_4622.PNG",
  "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/txhuinby_IMG_4623.PNG",
  "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/gq48ljyh_IMG_4624.PNG",
  "https://customer-assets.emergentagent.com/job_fit-preview-24/artifacts/lxbon5cq_IMG_4625.PNG",
];

export const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1771170963409-3d8e216847c9?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA0MTJ8MHwxfHNlYXJjaHwzfHxpbmRpYW4lMjByb3lhbCUyMHBhbGFjZSUyMGFyY2hpdGVjdHVyZSUyMGFyY2hlcyUyMHN0b25lJTIwYmVpZ2V8ZW58MHx8fHwxNzczNjg5NDAxfDA&ixlib=rb-4.1.0&q=85",
  "https://images.unsplash.com/photo-1646345976058-d54b4e1e353a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA0MTJ8MHwxfHNlYXJjaHwyfHxpbmRpYW4lMjByb3lhbCUyMHBhbGFjZSUyMGFyY2hpdGVjdHVyZSUyMGFyY2hlcyUyMHN0b25lJTIwYmVpZ2V8ZW58MHx8fHwxNzczNjg5NDAxfDA&ixlib=rb-4.1.0&q=85",
];

export const WHATSAPP_LINK = (productName = "ArcLoom collection") =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi ArcLoom, I want to inquire about ${productName}.`)}`;
