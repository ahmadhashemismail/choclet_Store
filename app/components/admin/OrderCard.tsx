import Image from "next/image";
import type { checkout } from "@/lib/types/checkout";
import { formatDate, money } from "./format";
import Icon from "./Icon";

type OrderCardProps = {
  order: checkout;
  status: "accepted" | "awaiting";
  eyebrow?: string;
};

export default function OrderCard({
  order,
  status,
  eyebrow = "Order",
}: OrderCardProps) {
  const items = Array.isArray(order.items) ? order.items : [];
  const date = formatDate(order.created_at, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <article className="adm-order">
      <header className="adm-order__head">
        <div className="adm-order__id">
          <p className="adm-eyebrow">{eyebrow}</p>
          <h2>#{order.id}</h2>
        </div>
        <div className="adm-order__stamp">
          <span
            className={`adm-pill ${status === "accepted" ? "adm-pill--ok" : "adm-pill--wait"}`}
          >
            <Icon name={status === "accepted" ? "check" : "clipboard"} size={13} />
            {status === "accepted" ? "Accepted" : "Awaiting delivery"}
          </span>
          <time className="adm-order__date" dateTime={order.created_at ?? undefined}>
            {date}
          </time>
        </div>
      </header>

      <div className="adm-order__facts">
        <div>
          <span>Customer</span>
          <strong>{order.user_Name}</strong>
        </div>
        <div>
          <span>Phone</span>
          <strong className="adm-order__phone">
            <Icon name="phone" size={14} />
            {order.phone_Number}
          </strong>
        </div>
        <div>
          <span>Products</span>
          <strong>
            {items.length} {items.length === 1 ? "line" : "lines"}
          </strong>
        </div>
      </div>

      {items.length ? (
        <div className="adm-order__items-wrap">
          <h3>Order items</h3>
          <ul className="adm-order__items">
            {items.map((item, index) => (
              <li className="adm-order__item" key={`${item.product_id}-${index}`}>
                <span className="adm-order__thumb">
                  {item.image_url ? (
                    <Image
                      alt={item.name}
                      fill
                      sizes="56px"
                      src={item.image_url}
                      style={{ objectFit: "cover" }}
                      unoptimized
                    />
                  ) : (
                    <span aria-hidden="true">
                      {item.name.charAt(0).toUpperCase() || "?"}
                    </span>
                  )}
                </span>
                <span className="adm-order__item-copy">
                  <strong>{item.name}</strong>
                  <small>
                    {item.quantity} × {money(item.unit_price)}
                  </small>
                </span>
                <strong className="adm-order__item-total">
                  {money(Number(item.unit_price) * Number(item.quantity))}
                </strong>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="adm-order__note">
          <Icon name="alert" size={15} />
          Product images and details are unavailable for this older order.
        </p>
      )}

      <footer className="adm-order__foot">
        <span>Order total</span>
        <strong>{money(order.price)}</strong>
      </footer>
    </article>
  );
}
