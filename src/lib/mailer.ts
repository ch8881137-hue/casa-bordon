import { formatMoney, orderStatusLabel } from './format';
import { Order, OrderStatus } from './types';

export function buildWelcomeEmailHtml(name: string, email: string): string {
  return `
    <div style="font-family: Georgia, serif; color: #2b211b; background: #f3efe8; padding: 32px; border: 1px solid #d7cfc3;">
      <p style="margin: 0 0 16px; font-size: 20px;">Casa Bordón</p>
      <h2 style="margin: 0 0 16px; font-weight: 400; font-size: 26px;">Bienvenido al registro del taller, ${name}.</h2>
      <p style="font-family: system-ui, sans-serif; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
        Tu cuenta asociada a <strong>${email}</strong> quedó activa. Desde tu panel puedes consultar el estado de calibración de tus instrumentos, descargar comprobantes y gestionar envíos asegurados.
      </p>
      <p style="font-family: system-ui, sans-serif; font-size: 14px; color: #6e645b; margin: 24px 0 0; border-top: 1px solid #d7cfc3; padding-top: 16px;">
        Correo transaccional generado por el motor simulado de Resend en Casa Bordón.
      </p>
    </div>
  `;
}

export function buildOrderConfirmationHtml(order: Order): string {
  const rows = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #d7cfc3;">${item.productName} (x${item.quantity})</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #d7cfc3; text-align: right;">${formatMoney(item.unitPriceCents * item.quantity)}</td>
        </tr>
      `
    )
    .join('');

  return `
    <div style="font-family: Georgia, serif; color: #2b211b; background: #f3efe8; padding: 32px; border: 1px solid #d7cfc3;">
      <p style="margin: 0 0 12px; font-size: 18px;">Casa Bordón</p>
      <h2 style="margin: 0 0 12px; font-weight: 400; font-size: 26px;">Orden ${order.orderNumber} recibida en taller.</h2>
      <p style="font-family: system-ui, sans-serif; font-size: 15px; line-height: 1.6; margin: 0 0 20px;">
        Hola ${order.customerName}, confirmamos el cargo simulado en tarjeta terminación <strong>${order.paymentLast4}</strong> (ref. ${order.paymentRef}). Nuestro luthier revisará la afinación y octavación antes de sellar el embalaje.
      </p>
      <table style="width: 100%; border-collapse: collapse; font-family: system-ui, sans-serif; font-size: 14px; margin-bottom: 20px;">
        <thead>
          <tr>
            <th style="text-align: left; padding-bottom: 8px; border-bottom: 1px solid #2b211b;">Instrumento</th>
            <th style="text-align: right; padding-bottom: 8px; border-bottom: 1px solid #2b211b;">Importe</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <p style="font-family: system-ui, sans-serif; font-size: 14px; margin: 4px 0;">Subtotal: ${formatMoney(order.subtotalCents)}</p>
      ${order.discountCents > 0 ? `<p style="font-family: system-ui, sans-serif; font-size: 14px; margin: 4px 0;">Descuento (${order.couponCode}): -${formatMoney(order.discountCents)}</p>` : ''}
      <p style="font-family: system-ui, sans-serif; font-size: 14px; margin: 4px 0;">Envío (${order.shippingMethod}): ${order.shippingCents === 0 ? 'Sin cargo' : formatMoney(order.shippingCents)}</p>
      <p style="font-family: Georgia, serif; font-size: 19px; margin: 12px 0 20px;"><strong>Total pagado: ${formatMoney(order.totalCents)}</strong></p>
      <p style="font-family: system-ui, sans-serif; font-size: 14px; color: #544b43; margin: 0;">
        Destino: ${order.shippingAddress}, ${order.shippingCity}
      </p>
    </div>
  `;
}

export function buildOrderStatusHtml(order: Order, nextStatus: OrderStatus): string {
  return `
    <div style="font-family: Georgia, serif; color: #2b211b; background: #f3efe8; padding: 32px; border: 1px solid #d7cfc3;">
      <p style="margin: 0 0 12px; font-size: 18px;">Casa Bordón</p>
      <h2 style="margin: 0 0 12px; font-weight: 400; font-size: 25px;">Actualización de tu orden ${order.orderNumber}</h2>
      <p style="font-family: system-ui, sans-serif; font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
        Hola ${order.customerName}, tu pedido cambió al estado: <strong>${orderStatusLabel(nextStatus)}</strong>.
      </p>
      <p style="font-family: system-ui, sans-serif; font-size: 14px; line-height: 1.6; color: #544b43; margin: 0;">
        Puedes revisar el historial completo desde la sección Mi cuenta en la tienda.
      </p>
    </div>
  `;
}
