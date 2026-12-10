"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { DELETE } from "@/app/fetchers/product/fetchDeleteProduct";
import { GetCategory } from "@/app/fetchers/category/fetchgetcategory";
import { getProduct } from "@/app/fetchers/product/fetchgetproduct";
import type { Category } from "@/lib/types/category";
import type { Product } from "@/lib/types/product";
import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminSkeleton,
  AdminStat,
} from "@/app/components/admin/AdminState";
import Icon from "@/app/components/admin/Icon";
import { money } from "@/app/components/admin/format";

type AdminView = "products" | "categories";

export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [view, setView] = useState<AdminView>("products");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingProduct, setDeletingProduct] = useState(false);
  const deleteDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadAdminData() {
      setLoading(true);
      setError(null);
      try {
        const [productList, categoryList] = await Promise.all([
          getProduct(),
          GetCategory(),
        ]);
        if (!cancelled) {
          setProducts(productList);
          setCategories(categoryList);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Failed to load store data.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadAdminData();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, [productToDelete]);

  const categoryName = useMemo(() => {
    const byId = new Map(categories.map((category) => [category.id, category.name]));
    return (product: Product) =>
      product.category_id === null
        ? "Uncategorized"
        : byId.get(product.category_id) ?? "Uncategorized";
  }, [categories]);

  const productCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const product of products) {
      if (product.category_id === null) continue;
      counts.set(product.category_id, (counts.get(product.category_id) ?? 0) + 1);
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === null ||
        (selectedCategory === -1
          ? product.category_id === null
          : product.category_id === selectedCategory);
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        categoryName(product).toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [categoryName, products, search, selectedCategory]);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    return categories.filter(
      (category) => !query || category.name.toLowerCase().includes(query),
    );
  }, [categories, search]);

  const isProductView = view === "products";
  const uncategorized = products.filter(
    (product) => product.category_id === null,
  ).length;
  const selectedCategoryName =
    selectedCategory === null
      ? null
      : selectedCategory === -1
        ? "Uncategorized"
        : categories.find((category) => category.id === selectedCategory)?.name ??
          "Selected category";

  function switchView(nextView: AdminView) {
    setSearch("");
    setView(nextView);
    if (nextView === "categories") setSelectedCategory(null);
  }

  async function confirmDelete() {
    if (!productToDelete || deletingProduct) return;

    const product = productToDelete;
    setDeletingProduct(true);
    setDeleteError(null);
    try {
      await DELETE(product.id);
      setProducts((current) => current.filter((item) => item.id !== product.id));
      setError(null);
      setProductToDelete(null);
    } catch (deleteError) {
      setDeleteError(
        deleteError instanceof Error ? deleteError.message : "Failed to delete product.",
      );
    } finally {
      setDeletingProduct(false);
    }
  }

  const emptyCatalog = !loading && !error && filteredProducts.length === 0;
  const emptyCategories = !loading && !error && filteredCategories.length === 0;

  return (
    <main className="adm-page">
      <AdminPageHeader
        description="Manage the collection, keep categories tidy, and make changes without leaving the counter."
        eyebrow="Store management"
        title="Catalog"
      />

      <div className="adm-stats" aria-label="Catalog summary">
        <AdminStat icon="package" label="Products" value={products.length} />
        <AdminStat icon="layers" label="Categories" value={categories.length} />
        <AdminStat
          hint={uncategorized ? "Needs a home" : "All sorted"}
          icon="tag"
          label="Uncategorized"
          value={uncategorized}
        />
      </div>

      <div className="adm-tabs" role="group" aria-label="Catalog views">
        <button
          aria-pressed={isProductView}
          className={`adm-tab${isProductView ? " is-active" : ""}`}
          onClick={() => switchView("products")}
          type="button"
        >
          Products
          <span className="adm-tab__count">{products.length}</span>
        </button>
        <button
          aria-pressed={!isProductView}
          className={`adm-tab${!isProductView ? " is-active" : ""}`}
          onClick={() => switchView("categories")}
          type="button"
        >
          Categories
          <span className="adm-tab__count">{categories.length}</span>
        </button>
      </div>

      <div className={`adm-catalog${isProductView ? "" : " adm-catalog--single"}`}>
        {isProductView && (
          <aside className="adm-cats" aria-label="Filter products by category">
            <div className="adm-cats__head">
              <h2>Categories</h2>
              <Link href="/createCategory">New</Link>
            </div>
            <div className="adm-cats__list">
              <button
                aria-pressed={selectedCategory === null}
                className={`adm-cat${selectedCategory === null ? " is-active" : ""}`}
                onClick={() => setSelectedCategory(null)}
                type="button"
              >
                <span>All products</span>
                <span className="adm-cat__count">{products.length}</span>
              </button>
              {categories.map((category) => (
                <button
                  aria-pressed={selectedCategory === category.id}
                  className={`adm-cat${
                    selectedCategory === category.id ? " is-active" : ""
                  }`}
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  type="button"
                >
                  <span>{category.name}</span>
                  <span className="adm-cat__count">
                    {productCounts.get(category.id) ?? 0}
                  </span>
                </button>
              ))}
              {uncategorized > 0 && (
                <button
                  aria-pressed={selectedCategory === -1}
                  className={`adm-cat${
                    selectedCategory === -1 ? " is-active" : ""
                  }`}
                  onClick={() => setSelectedCategory(-1)}
                  type="button"
                >
                  <span>Uncategorized</span>
                  <span className="adm-cat__count">{uncategorized}</span>
                </button>
              )}
            </div>
          </aside>
        )}

        <section className="adm-card adm-catalog__content" aria-live="polite">
          <div className="adm-catalog__bar">
            <div>
              <p className="adm-eyebrow">{isProductView ? "The collection" : "The shelves"}</p>
              <h2>{isProductView ? "Products" : "Categories"}</h2>
              <p className="adm-catalog__count">
                {isProductView
                  ? `Showing ${filteredProducts.length} of ${products.length}`
                  : `Showing ${filteredCategories.length} of ${categories.length}`}
                {isProductView && selectedCategoryName
                  ? ` · ${selectedCategoryName}`
                  : ""}
              </p>
            </div>

            <div className="adm-toolbar">
              <label className="adm-search">
                <span className="sr-only">
                  {isProductView
                    ? "Search products by name or category"
                    : "Search categories"}
                </span>
                <Icon className="adm-search__icon" name="search" size={16} />
                <input
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={isProductView ? "Search products" : "Search categories"}
                  type="search"
                  value={search}
                />
              </label>
              <Link
                className="adm-btn adm-btn--primary"
                href={isProductView ? "/createProduct" : "/createCategory"}
              >
                <Icon name="plus" size={16} />
                {isProductView ? "Add product" : "Add category"}
              </Link>
            </div>
          </div>

          {error ? (
            <AdminErrorState
              message={error}
              onRetry={() => setReloadKey((key) => key + 1)}
            />
          ) : loading ? (
            <AdminSkeleton rows={6} />
          ) : isProductView ? (
            emptyCatalog ? (
              <AdminEmptyState
                description={
                  search || selectedCategory !== null
                    ? "Try a different search or choose another category."
                    : "Add your first chocolate to start the collection."
                }
                icon={search ? "search" : "package"}
                title={
                  products.length === 0
                    ? "No products yet"
                    : "No products match these filters"
                }
                action={
                  products.length === 0 ? (
                    <Link className="adm-btn adm-btn--primary" href="/createProduct">
                      <Icon name="plus" size={16} />
                      Add product
                    </Link>
                  ) : (
                    <button
                      className="adm-btn adm-btn--ghost"
                      onClick={() => {
                        setSearch("");
                        setSelectedCategory(null);
                      }}
                      type="button"
                    >
                      Clear filters
                    </button>
                  )
                }
              />
            ) : (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th scope="col">Product</th>
                      <th scope="col">Category</th>
                      <th scope="col">Price</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td data-label="Product">
                          <div className="adm-product">
                            {product.image_url ? (
                              <Image
                                alt=""
                                className="adm-thumb"
                                height={48}
                                src={product.image_url}
                                unoptimized
                                width={48}
                              />
                            ) : (
                              <span
                                aria-hidden="true"
                                className="adm-thumb adm-thumb--empty"
                              >
                                {product.name.charAt(0).toUpperCase()}
                              </span>
                            )}
                            <span className="adm-product__name" title={product.name}>
                              {product.name}
                            </span>
                          </div>
                        </td>
                        <td data-label="Category">
                          <span className="adm-cell-text">{categoryName(product)}</span>
                        </td>
                        <td data-label="Price">
                          <span className="adm-price">{money(product.price)}</span>
                        </td>
                        <td className="adm-table__actions" data-label="Actions">
                          <div className="adm-row-actions">
                            <Link
                              className="adm-row-action"
                              href={`/${product.id}/updateProduct`}
                            >
                              <Icon name="edit" size={14} />
                              Edit
                            </Link>
                            <button
                              className="adm-row-action adm-row-action--danger"
                              onClick={() => {
                                setDeleteError(null);
                                setProductToDelete(product);
                              }}
                              type="button"
                            >
                              <Icon name="trash" size={14} />
                              Delete
                            </button>
                            <Link className="adm-row-action" href={`/${product.id}`}>
                              <Icon name="eye" size={14} />
                              View
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : emptyCategories ? (
            <AdminEmptyState
              description={
                search
                  ? "Try a different search term."
                  : "Create a shelf so every chocolate has a home."
              }
              icon={search ? "search" : "layers"}
              title={categories.length === 0 ? "No categories yet" : "No categories found"}
              action={
                categories.length === 0 ? (
                  <Link className="adm-btn adm-btn--primary" href="/createCategory">
                    <Icon name="plus" size={16} />
                    Add category
                  </Link>
                ) : (
                  <button
                    className="adm-btn adm-btn--ghost"
                    onClick={() => setSearch("")}
                    type="button"
                  >
                    Clear search
                  </button>
                )
              }
            />
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th scope="col">Category</th>
                    <th scope="col">Products</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCategories.map((category) => (
                    <tr key={category.id}>
                      <td data-label="Category">
                        <span className="adm-product__name">{category.name}</span>
                      </td>
                      <td data-label="Products">
                        <span className="adm-count-chip">
                          {productCounts.get(category.id) ?? 0}
                        </span>
                      </td>
                      <td className="adm-table__actions" data-label="Actions">
                        <div className="adm-row-actions">
                          <button
                            className="adm-row-action"
                            onClick={() => {
                              setSelectedCategory(category.id);
                              setSearch("");
                              setView("products");
                            }}
                            type="button"
                          >
                            <Icon name="package" size={14} />
                            View products
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {productToDelete && (
        <dialog
          aria-describedby="admin-delete-copy"
          aria-labelledby="admin-delete-title"
          aria-modal="true"
          className="adm-dialog"
          onCancel={(event) => {
            event.preventDefault();
            if (!deletingProduct) setProductToDelete(null);
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget && !deletingProduct) {
              setProductToDelete(null);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !deletingProduct) {
              setProductToDelete(null);
            }
          }}
          ref={deleteDialogRef}
          role="alertdialog"
        >
          <section className="adm-dialog__card">
            <span aria-hidden="true" className="adm-dialog__icon">
              <Icon name="trash" size={20} />
            </span>
            <p className="adm-eyebrow">Remove from collection</p>
            <h2 id="admin-delete-title">Delete this product?</h2>
            <p className="adm-dialog__copy" id="admin-delete-copy">
              <strong>{productToDelete.name}</strong> will be permanently removed
              from your store. This cannot be undone.
            </p>
            {deleteError && (
              <p className="adm-form__feedback adm-form__feedback--error" role="alert">
                {deleteError}
              </p>
            )}
            <div className="adm-dialog__actions">
              <button
                autoFocus
                className="adm-btn adm-btn--ghost"
                disabled={deletingProduct}
                onClick={() => setProductToDelete(null)}
                type="button"
              >
                Keep product
              </button>
              <button
                className="adm-btn adm-btn--danger"
                disabled={deletingProduct}
                onClick={() => void confirmDelete()}
                type="button"
              >
                {deletingProduct ? "Deleting…" : "Delete product"}
              </button>
            </div>
          </section>
        </dialog>
      )}
    </main>
  );
}
