import type { Text } from "./types";

/* Solution's visual for direction v2: the journey of one order. Each stage carries the technical decision that
   holds it up, in one line, taken only from the Solution case study («Decisiones que importaron» and the
   overview). Nothing here is new information. The last stage is purchase tracking (Meta), the only tracking the
   case study describes. */

export type OrderStage = { id: string; name: Text; decision: Text; code?: string };

const t = (es: string, en: string): Text => ({ es, en });

export const orderJourney: { title: Text; order: string; stages: readonly OrderStage[] } = {
  title: t("El viaje de un pedido en Solution", "The journey of one order at Solution"),
  /** Shown as the order's label; it is the event ID pattern the case study quotes, not a real order. */
  order: "orderId",
  stages: [
    { id: "checkout", name: t("Checkout", "Checkout"),
      decision: t("La API crea el pedido y cotiza el envío en vivo con Correo Argentino.", "The API creates the order and quotes shipping live from Correo Argentino.") },
    { id: "mercado-pago", name: t("Mercado Pago", "Mercado Pago"),
      decision: t("Volver a la URL de «éxito» no marca el pedido como pagado.", "Landing on the “success” URL doesn’t mark the order as paid.") },
    { id: "webhook", name: t("Webhook verificado", "Verified webhook"),
      decision: t("Cada webhook se valida con firma HMAC.", "Every webhook is verified with an HMAC signature.") },
    { id: "confirmed", name: t("Pedido confirmado", "Order confirmed"),
      decision: t("El servidor consulta el pago, verifica que sea de ese pedido y recién ahí lo confirma.", "The server asks for the payment, checks it belongs to that order, and only then confirms it.") },
    { id: "dispatch", name: t("Despacho a Correo", "Dispatch to Correo"),
      decision: t("Crear el envío despacha un paquete real: solo se reintentan errores de red, con backoff.", "Creating the shipment dispatches a real package: only network errors are retried, with backoff.") },
    { id: "tracking", name: t("Seguimiento de la compra", "Purchase tracking"),
      decision: t("Conversions API desde el servidor con el mismo ID que el pixel: Meta cuenta la venta una vez.", "Conversions API from the server with the pixel’s event ID: Meta counts the sale once."),
      code: "purchase_<orderId>" },
  ],
};
