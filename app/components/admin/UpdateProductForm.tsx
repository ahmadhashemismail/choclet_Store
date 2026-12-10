"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GetCategory } from "@/app/fetchers/category/fetchgetcategory";
import { getProductById } from "@/app/fetchers/product/fetchgetproduct";
import { updateProduct } from "@/app/fetchers/product/fetchupdateproduct";
import { uploadProductImage } from "@/app/actions/uploadProductImage";
import type { Category } from "@/lib/types/category";
import type { Product } from "@/lib/types/product";
import AdminPageHeader from "./AdminPageHeader";
import { AdminEmptyState, AdminErrorState, AdminSkeleton } from "./AdminState";
import Icon from "./Icon";

export default function UpdateProductForm({ productId }: { productId: number }) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [loadedProduct, loadedCategories] = await Promise.all([
          getProductById(productId),
          GetCategory(),
        ]);
        if (!cancelled) {
          setProduct(loadedProduct);
          setCategories(loadedCategories);
          setCategoryId(loadedProduct.category_id ?? null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error ? loadError.message : "Failed to load product.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [productId, reloadKey]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  function handleFileChange(file: File | null) {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const objectUrl = file ? URL.createObjectURL(file) : null;
    previewUrlRef.current = objectUrl;
    setPreview(objectUrl);
    setSelectedFile(file);
  }

  async function handleUpdateProduct() {
    if (!product) return;

    setSaving(true);
    setError(null);
    try {
      const imageUrl = selectedFile
        ? await uploadProductImage(selectedFile)
        : product.image_url;

      await updateProduct({
        ...product,
        name: product.name.trim(),
        description: product.description.trim(),
        category_id: categoryId,
        image_url: imageUrl,
      });
      router.push("/admin");
      router.refresh();
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update product.",
      );
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="adm-page">
        <AdminSkeleton rows={5} variant="cards" />
      </main>
    );
  }

  if (error && !product) {
    return (
      <main className="adm-page">
        <AdminErrorState
          action={
            <Link className="adm-btn adm-btn--ghost adm-btn--sm" href="/admin">
              Back to catalog
            </Link>
          }
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      </main>
    );
  }

  if (!product) {
    return (
      <main className="adm-page">
        <AdminEmptyState
          action={
            <Link className="adm-btn adm-btn--primary" href="/admin">
              Back to catalog
            </Link>
          }
          description="This product may have been removed from the collection."
          icon="package"
          title="Product not found"
        />
      </main>
    );
  }

  const shownImage = preview ?? product.image_url;

  return (
    <main className="adm-page">
      <AdminPageHeader
        back={{ href: "/admin", label: "Back to catalog" }}
        description="Adjust the details, change the shelf, or replace the photograph."
        eyebrow="The collection"
        title="Edit product"
      />

      <div className="adm-form-layout adm-form-layout--edit">
        <section className="adm-card adm-edit-preview">
          <div className="adm-edit-preview__frame">
            {shownImage ? (
              <Image
                alt={product.name}
                fill
                sizes="(max-width: 900px) 100vw, 420px"
                src={shownImage}
                style={{ objectFit: "cover" }}
                unoptimized
              />
            ) : (
              <span aria-hidden="true" className="adm-edit-preview__empty">
                {product.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <p className="adm-eyebrow">Current selection</p>
          <h2>{product.name}</h2>
          <p className="adm-edit-preview__note">
            Changes appear in the storefront as soon as you save.
          </p>
        </section>

        <section className="adm-card adm-form-card">
          <form
            className="adm-form"
            onSubmit={(event) => {
              event.preventDefault();
              void handleUpdateProduct();
            }}
          >
            <div className="adm-field">
              <label className="adm-field__label" htmlFor="edit-product-name">
                Product name
              </label>
              <input
                className="adm-input"
                id="edit-product-name"
                onChange={(event) =>
                  setProduct({ ...product, name: event.target.value })
                }
                required
                type="text"
                value={product.name}
              />
            </div>

            <div className="adm-field-row">
              <div className="adm-field">
                <label className="adm-field__label" htmlFor="edit-product-price">
                  Price
                </label>
                <input
                  className="adm-input"
                  id="edit-product-price"
                  min="0"
                  onChange={(event) =>
                    setProduct({
                      ...product,
                      price: Number.isFinite(Number(event.target.value))
                        ? Number(event.target.value)
                        : 0,
                    })
                  }
                  required
                  step="0.01"
                  type="number"
                  value={product.price}
                />
              </div>

              <div className="adm-field">
                <label className="adm-field__label" htmlFor="edit-product-category">
                  Category
                </label>
                <select
                  className="adm-input"
                  id="edit-product-category"
                  onChange={(event) =>
                    setCategoryId(
                      event.target.value ? Number(event.target.value) : null,
                    )
                  }
                  value={categoryId ?? ""}
                >
                  <option value="">No category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="adm-field">
              <label className="adm-field__label" htmlFor="edit-product-description">
                Description
              </label>
              <textarea
                className="adm-input adm-textarea"
                id="edit-product-description"
                onChange={(event) =>
                  setProduct({ ...product, description: event.target.value })
                }
                rows={4}
                value={product.description}
              />
            </div>

            <div className="adm-field">
              <label className="adm-field__label" htmlFor="edit-product-image">
                Replace image
              </label>
              <input
                accept="image/jpeg,image/png,image/webp"
                className="adm-file"
                id="edit-product-image"
                name="image_url"
                onChange={(event) =>
                  handleFileChange(event.target.files?.[0] ?? null)
                }
                type="file"
              />
              <p className="adm-field__hint">
                {selectedFile
                  ? `Selected: ${selectedFile.name}`
                  : "Leave empty to keep the current image. JPG, PNG, or WebP up to 5 MB."}
              </p>
            </div>

            {error && (
              <p className="adm-form__feedback adm-form__feedback--error" role="alert">
                {error}
              </p>
            )}

            <div className="adm-form-actions">
              <button className="adm-btn adm-btn--primary" disabled={saving} type="submit">
                {saving ? "Saving changes…" : "Save changes"}
              </button>
              <button
                className="adm-btn adm-btn--ghost"
                disabled={saving}
                onClick={() => router.push("/admin")}
                type="button"
              >
                Cancel
              </button>
              <Link className="adm-text-link" href={`/${product.id}`}>
                View in store
                <Icon name="external" size={14} />
              </Link>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
