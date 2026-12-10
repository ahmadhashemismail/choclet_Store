import Link from "next/link";
import Icon from "@/app/components/admin/Icon";
import { formatDate, money } from "@/app/components/admin/format";

type DeliveryDetailsProps = {
  delivery: {
    id: number;
    name: string;
    checkout_id: number;
  };
  checkout: {
    user_Name: string;
    phone_Number: number;
    price: number;
    created_at: string | null;
    accepted: boolean | null;
  } | null;
};

export default function DeliveryDetails({ delivery, checkout }: DeliveryDetailsProps) {
  return (
    <section aria-label={`Delivery ${delivery.id}`} className="adm-delivery">
      <header className="adm-delivery__head">
        <div>
          <p className="adm-eyebrow">Delivery record</p>
          <h1>#{delivery.id}</h1>
          <p className="adm-delivery__sub">
            Assigned to <strong>{delivery.name}</strong>
          </p>
        </div>
        <div className="adm-delivery__stamp">
          <span className="adm-pill adm-pill--ok">
            <Icon name="check" size={13} />
            Accepted
          </span>
          <Link className="adm-btn adm-btn--ghost adm-btn--sm" href="/delivery-checkout">
            <Icon name="clipboard" size={14} />
            Queue
          </Link>
        </div>
      </header>

      <div className="adm-delivery__grid">
        <div className="adm-card adm-facts">
          <h2>Delivery</h2>
          <dl>
            <div>
              <dt>Delivery account</dt>
              <dd>{delivery.name}</dd>
            </div>
            <div>
              <dt>Checkout ID</dt>
              <dd>
                <span className="adm-id adm-id--soft">#{delivery.checkout_id}</span>
              </dd>
            </div>
            <div>
              <dt>Record status</dt>
              <dd>
                <span className="adm-pill adm-pill--ok">Accepted</span>
              </dd>
            </div>
          </dl>
        </div>

        {checkout ? (
          <div className="adm-card adm-facts">
            <div className="adm-facts__head">
              <h2>Customer &amp; order</h2>
              <span className="adm-price adm-price--lg">{money(checkout.price)}</span>
            </div>
            <dl>
              <div>
                <dt>Customer</dt>
                <dd>{checkout.user_Name}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a className="adm-inline-link" href={`tel:${checkout.phone_Number}`}>
                    <Icon name="phone" size={14} />
                    {checkout.phone_Number}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Checkout accepted</dt>
                <dd>{checkout.accepted ? "Yes" : "No"}</dd>
              </div>
              <div>
                <dt>Checkout date</dt>
                <dd>
                  {formatDate(checkout.created_at, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div>
                <dt>Order total</dt>
                <dd className="adm-facts__total">{money(checkout.price)}</dd>
              </div>
            </dl>
          </div>
        ) : (
          <div className="adm-card adm-facts">
            <h2>Customer &amp; order</h2>
            <p className="adm-muted">
              The checkout linked to this delivery is no longer available. The
              delivery record is still valid.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
