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
    <section className="delivery-order-card" aria-label={`Delivery ${delivery.id}`}>
      <span className="delivery-order-card__eyebrow">Delivery</span>
      <h1>#{delivery.id}</h1>
      <dl>
        <dt>Delivery account</dt>
        <dd>{delivery.name}</dd>
        <dt>Checkout ID</dt>
        <dd>{delivery.checkout_id}</dd>
        {checkout && (
          <>
            <dt>Checkout accepted</dt>
            <dd>{checkout.accepted ? "Yes" : "No"}</dd>
            <dt>Customer</dt>
            <dd>{checkout.user_Name}</dd>
            <dt>Phone</dt>
            <dd>{checkout.phone_Number}</dd>
            <dt>Price</dt>
            <dd className="delivery-order-card__price">
              {Number(checkout.price).toFixed(2)}
            </dd>
            <dt>Checkout date</dt>
            <dd>
              {checkout.created_at
                ? new Intl.DateTimeFormat("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(checkout.created_at))
                : "—"}
            </dd>
          </>
        )}
      </dl>
    </section>
  );
}
