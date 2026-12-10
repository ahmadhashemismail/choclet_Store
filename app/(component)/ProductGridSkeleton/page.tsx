export default function ProductGridSkeleton() {
  return (
    <div className="product-grid-skeleton" role="status" aria-busy="true">
      <span className="product-grid-skeleton__sr-only">Loading chocolates</span>
      {Array.from({ length: 2 }, (_, sectionIndex) => (
        <section className="product-grid-skeleton__section" key={sectionIndex}>
          <span className="product-grid-skeleton__block product-grid-skeleton__title" />
          <div className="product-grid-skeleton__carts">
            {Array.from({ length: 4 }, (_, cartIndex) => (
              <div className="product-grid-skeleton__card" key={cartIndex}>
                <span className="product-grid-skeleton__block product-grid-skeleton__media" />
                <span className="product-grid-skeleton__block product-grid-skeleton__line" />
                <span className="product-grid-skeleton__block product-grid-skeleton__line--short" />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
