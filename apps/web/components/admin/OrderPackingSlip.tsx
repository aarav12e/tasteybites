import { formatINR, type OrderDTO, type StoreSettingsDTO } from "@tasteiy/shared";

export function OrderPackingSlip({
  order,
  settings,
}: {
  order: OrderDTO;
  settings?: StoreSettingsDTO | null;
}) {
  const fssai = settings?.fssai || "10024000000000";
  const supportEmail = settings?.supportEmail || "namaste@tasteiy.com";
  const supportPhone = settings?.supportPhone || "+91 98765 43210";
  const isPaid = order.payment?.status === "paid";

  return (
    <div className="hidden print:block bg-white text-black p-6 max-w-3xl mx-auto text-xs leading-normal">
      {/* Top Tear-Off Customer Shipping Address Label */}
      <section className="border-2 border-dashed border-neutral-800 rounded-lg p-5 mb-6">
        <div className="flex justify-between items-start gap-4 border-b border-neutral-300 pb-3 mb-3">
          <div>
            <p className="text-base font-bold tracking-tight uppercase">Tasteiy Heritage Kitchen</p>
            <p className="text-[11px] text-neutral-700">
              FSSAI Lic: {fssai} · {supportPhone}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono font-bold text-sm">{order.orderNumber}</p>
            <p className="text-[11px] font-bold uppercase mt-0.5">
              {isPaid ? "PREPAID ORDER" : `PAYMENT: ${order.payment.status.toUpperCase()}`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 items-start">
          <div className="col-span-8 space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-600">
              Ship To Customer:
            </p>
            <p className="text-sm font-bold">{order.customer.name}</p>
            <p className="font-semibold">Phone: {order.customer.phone}</p>
            <p>{order.shippingAddress.line1}</p>
            {order.shippingAddress.line2 ? <p>{order.shippingAddress.line2}</p> : null}
            <p className="font-semibold">
              {order.shippingAddress.city}, {order.shippingAddress.state}
            </p>
            <p className="text-base font-mono font-bold pt-0.5">
              PIN: {order.shippingAddress.pincode}
            </p>
            {order.shippingAddress.gpsLocation ? (
              <p className="text-[10px] font-mono break-all text-neutral-700">
                GPS: {order.shippingAddress.gpsLocation}
              </p>
            ) : null}
          </div>

          <div className="col-span-4 border-l border-neutral-300 pl-3 space-y-1.5 text-[11px]">
            <p className="font-bold uppercase">Dispatch Info</p>
            <p>Items: {order.items.reduce((sum, i) => sum + i.qty, 0)} pack(s)</p>
            {order.tracking?.carrier ? <p>Courier: {order.tracking.carrier}</p> : null}
            {order.tracking?.trackingId ? (
              <p className="font-mono break-all">AWB: {order.tracking.trackingId}</p>
            ) : null}
            <p className="pt-2 font-semibold uppercase text-[10px] border-t border-neutral-200">
              Perishable Food · Handle With Care · Keep Dry
            </p>
          </div>
        </div>
      </section>

      {/* Kitchen Packing Slip & GST Tax Summary */}
      <section className="border border-neutral-800 rounded-lg p-5 space-y-4">
        <div className="flex justify-between items-start gap-4 border-b border-neutral-300 pb-3">
          <div>
            <h1 className="text-base font-bold uppercase">
              Kitchen Packing Slip &amp; Tax Invoice
            </h1>
            <p className="text-[11px] text-neutral-700">
              Tasteiy Artisanal Snacks · {supportEmail} · {supportPhone}
            </p>
            <p className="text-[11px] text-neutral-700">FSSAI Reg No: {fssai}</p>
          </div>
          <div className="text-right text-[11px]">
            <p>
              <strong>Order #:</strong> <span className="font-mono">{order.orderNumber}</span>
            </p>
            <p>
              <strong>Date:</strong> {new Date(order.createdAt).toLocaleString("en-IN")}
            </p>
            {order.payment?.razorpayPaymentId ? (
              <p className="font-mono">
                <strong>Txn:</strong> {order.payment.razorpayPaymentId}
              </p>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-[11px]">
          <div>
            <p className="font-bold uppercase text-neutral-600 mb-0.5">Billed &amp; Shipped To</p>
            <p className="font-semibold">{order.customer.name}</p>
            <p>{order.customer.email}</p>
            <p>{order.customer.phone}</p>
            <p>
              {order.shippingAddress.line1}, {order.shippingAddress.city} -{" "}
              {order.shippingAddress.pincode}
            </p>
          </div>
          {order.notes ? (
            <div className="bg-neutral-100 p-2 rounded border border-neutral-300">
              <p className="font-bold uppercase text-[10px]">Customer Note</p>
              <p>{order.notes}</p>
            </div>
          ) : null}
        </div>

        <table className="w-full border-collapse border border-neutral-400 text-xs">
          <thead>
            <tr className="bg-neutral-100">
              <th className="border border-neutral-400 px-2 py-1.5 text-center w-10">Pack</th>
              <th className="border border-neutral-400 px-2 py-1.5 text-left">Item Description</th>
              <th className="border border-neutral-400 px-2 py-1.5 text-center w-16">Pack Size</th>
              <th className="border border-neutral-400 px-2 py-1.5 text-center w-12">Qty</th>
              <th className="border border-neutral-400 px-2 py-1.5 text-right w-20">Rate</th>
              <th className="border border-neutral-400 px-2 py-1.5 text-right w-24">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, idx) => (
              <tr key={`${item.product}-${idx}`}>
                <td className="border border-neutral-400 px-2 py-1.5 text-center">☐</td>
                <td className="border border-neutral-400 px-2 py-1.5 font-medium">{item.name}</td>
                <td className="border border-neutral-400 px-2 py-1.5 text-center">
                  {item.weightLabel || "Std"}
                </td>
                <td className="border border-neutral-400 px-2 py-1.5 text-center font-semibold">
                  {item.qty}
                </td>
                <td className="border border-neutral-400 px-2 py-1.5 text-right">
                  {formatINR(item.price)}
                </td>
                <td className="border border-neutral-400 px-2 py-1.5 text-right font-semibold">
                  {formatINR(item.price * item.qty)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-64 space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Subtotal (incl. GST)</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping &amp; Packaging</span>
              <span>{formatINR(order.shipping)}</span>
            </div>
            {order.discount > 0 ? (
              <div className="flex justify-between">
                <span>Discount {order.coupon ? `(${order.coupon})` : ""}</span>
                <span>-{formatINR(order.discount)}</span>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-neutral-800 pt-1.5 text-sm font-bold">
              <span>Grand Total</span>
              <span>{formatINR(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="border-t border-neutral-300 pt-3 flex justify-between items-end text-[11px] text-neutral-700">
          <p>All item prices are inclusive of applicable GST. Thank you for ordering from Tasteiy!</p>
          <div className="flex gap-6 pt-4">
            <span>Packed By: ______________</span>
            <span>QC Checked: ______________</span>
          </div>
        </div>
      </section>
    </div>
  );
}
