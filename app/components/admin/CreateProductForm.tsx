"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createProductAction } from "@/app/actions/createProductAction";
import { GetCategory } from "@/app/fetchers/category/fetchgetcategory";
import type { Category } from "@/lib/types/category";
import AdminPageHeader from "./AdminPageHeader";
import Icon from "./Icon";

export default function CreateProductForm() {
  const productFormRef = useRef<HTMLFormElement | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [categoryReload, setCategoryReload] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [productMessage, setProductMessage] = useState<string | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchCategories() {
      setCategoryError(null);
      try {
        const result = await GetCategory();
        if (!cancelled) setCategories(Array.isArray(result) ? result : []);
      } catch (loadError) {
        console.error("Failed to fetch categories:", loadError);
        if (!cancelled) setCategoryError("Could not load categories.");
      }
    }

    void fetchCategories();
    return () => {
      cancelled = true;
    };
  }, [categoryReload]);

  const handleCreateProduct = async (formData: FormData) => {
    setSavingProduct(true);
    setError(null);
    setProductMessage(null);

    try {
      await createProductAction(formData);
      productFormRef.current?.reset();
      setProductMessage("Product added successfully. You can add another.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create product.");
    } finally {
      setSavingProduct(false);
    }
  };

  return (
    <main className="adm-page">
      <AdminPageHeader
        back={{ href: "/admin", label: "Back to catalog" }}
        description="Add a chocolate to the collection. It will appear in the storefront as soon as you save it."
        eyebrow="The collection"
        title="Add a chocolate"
      />

      <div className="adm-form-layout">
        <section className="adm-card adm-form-card">
          <form action={handleCreateProduct} className="adm-form" ref={productFormRef}>
            <div className="adm-field">
              <label className="adm-field__label" htmlFor="new-product-name">
                Product name
              </label>
              <input
                className="adm-input"
                id="new-product-name"
                name="name"
                placeholder="e.g. Sea Salt Truffle"
                required
                type="text"
              />
            </div>

            <div className="adm-field-row">
              <div className="adm-field">
                <label className="adm-field__label" htmlFor="new-product-price">
                  Price
                </label>
                <input
                  className="adm-input"
                  id="new-product-price"
                  min="0"
                  name="price"
                  placeholder="0.00"
                  required
                  step="0.01"
                  type="number"
                />
              </div>

              <div className="adm-field">
                <label className="adm-field__label" htmlFor="new-product-category">
                  Category
                </label>
                <select
                  className="adm-input"
                  defaultValue=""
                  id="new-product-category"
                  name="category_id"
                >
                  <option value="">No category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {categoryError && (
                  <p className="adm-field__hint adm-field__hint--error">
                    {categoryError}{" "}
                    <button
                      className="adm-inline-button"
                      onClick={() => setCategoryReload((key) => key + 1)}
                      type="button"
                    >
                      Retry
                    </button>
                  </p>
                )}
              </div>
            </div>

            <div className="adm-field">
              <label className="adm-field__label" htmlFor="new-product-description">
                Description
              </label>
              <textarea
                className="adm-input adm-textarea"
                id="new-product-description"
                name="description"
                placeholder="Tell everyone what makes it special…"
                required
                rows={4}
              />
            </div>

            <div className="adm-field">
              <label className="adm-field__label" htmlFor="new-product-image">
                Product image
              </label>
              <input
                accept="image/jpeg,image/png,image/webp"
                className="adm-file"
                id="new-product-image"
                name="image_url"
                required
                type="file"
              />
              <p className="adm-field__hint">JPG, PNG, or WebP up to 5 MB.</p>
            </div>

            {error && (
              <p className="adm-form__feedback adm-form__feedback--error" role="alert">
                {error}
              </p>
            )}
            {productMessage && (
              <p className="adm-form__feedback adm-form__feedback--ok" role="status">
                <Icon name="check-circle" size={15} />
                {productMessage}
              </p>
            )}

            <div className="adm-form-actions">
              <button className="adm-btn adm-btn--primary" disabled={savingProduct} type="submit">
                {savingProduct ? "Adding chocolate…" : "Add chocolate"}
              </button>
              <Link className="adm-btn adm-btn--ghost" href="/admin">
                Cancel
              </Link>
            </div>
          </form>
        </section>

        <aside className="adm-form-aside">
          <p className="adm-eyebrow">Before you add</p>
          <h2>Make the shelf feel considered</h2>
          <ul>
            <li>Use a clear name that reads well on a phone.</li>
            <li>Prices are in dollars; keep two decimals.</li>
            <li>Choose a category so customers can browse quickly.</li>
            <li>Bright, simple photos look best in the collection.</li>
          </ul>
          <Link className="adm-text-link" href="/createCategory">
            Manage categories
            <Icon name="chevron-right" size={14} />
          </Link>
        </aside>
      </div>
    </main>
  );
}
