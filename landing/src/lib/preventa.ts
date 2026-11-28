export const WHATSAPP_DUDAS = (process.env.NEXT_PUBLIC_WHATSAPP_DUDAS || "5491122984742").replace(/\D/g, "");
export const LINK_WHATSAPP = `https://wa.me/${WHATSAPP_DUDAS}?text=${encodeURIComponent("Hola, tengo una duda sobre el kit Rumen TAC")}`;
