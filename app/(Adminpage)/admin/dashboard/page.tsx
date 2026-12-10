"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DELETE } from "@/app/fetchers/product/fetchDeleteProduct";
import { GetCategory } from "@/app/fetchers/category/fetchgetcategory";
import { getProduct } from "@/app/fetchers/product/fetchgetproduct";
import type { Category } from "@/lib/types/category";
import type { Product } from "@/lib/types/product";

type AdminView = "products" | "categories";

export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [view, setView] = useState<AdminView>("products");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingProduct, setDeletingProduct] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadAdminData() {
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
  }, []);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === null ||
        product.category_id === selectedCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        (categories.find((category) => category.id === product.category_id)
          ?.name ?? "")
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [categories, products, search, selectedCategory]);

  async function confirmDelete() {
    if (!productToDelete || deletingProduct) return;

    const product = productToDelete;
    setDeletingProduct(true);
    setDeleteError(null);
    try {
      await DELETE(product.id);
      setProducts((current) =>
        current.filter((item) => item.id !== product.id),
      );
      setError(null);
      setProductToDelete(null);
    } catch (deleteError) {
      setDeleteError(
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete product.",
      );
    } finally {
      setDeletingProduct(false);
    }
  }


  const isProductView = view === "products";
  const title = view === "products" ? "Products" : "Categories";

  return (
    <main className="admin-page">
      <nav className="admin-page__tabs" aria-label="Store management sections">
        <button className={view === "products" ? "is-active" : ""} onClick={() => { setSearch(""); setView("products"); }} type="button">Products</button>
        <button className={view === "categories" ? "is-active" : ""} onClick={() => { setSearch(""); setView("categories"); setSelectedCategory(null); }} type="button">Categories</button>
      </nav>
      <div className={`admin-page__layout${isProductView ? "" : " admin-page__layout--single"}`}>
          {isProductView && (
            <aside className="admin-page__sidebar">
              <div className="admin-page__sidebar-heading">
                <h2>Categories</h2>
                <Link href="/createCategory">Create new</Link>
              </div>
              <button className={`admin-page__category${selectedCategory === null ? " is-active" : ""}`} onClick={() => { setSelectedCategory(null); setView("products"); }} type="button">
                <span>All products</span><span>{products.length}</span>
              </button>
              {categories.map((category) => (
                <button className={`admin-page__category${selectedCategory === category.id ? " is-active" : ""}`} key={category.id} onClick={() => { setSelectedCategory(category.id); setView("products"); }} type="button">
                  <span>{category.name}</span>
                  <span>{products.filter((product) => product.category_id === category.id).length}</span>
                </button>
              ))}
            </aside>
          )}

          <section className="admin-page__content">
            <div className="admin-page__heading">
              <div>
                <span className="admin-page__eyebrow">STORE MANAGEMENT</span>
                <h1>{title}</h1>
                <p>{isProductView ? "Manage your catalog and keep your collection up to date." : "Organize the products in your store."}</p>
              </div>
              <div className="admin-page__actions">
                <input aria-label={`Search ${view}`} onChange={(event) => setSearch(event.target.value)} placeholder={isProductView ? "Search products" : "Search categories"} type="search" value={search} />
                {isProductView ? <Link className="admin-page__add-button" href="/createProduct">Add product</Link> : <Link className="admin-page__add-button" href="/createCategory">Add category</Link>}
              </div>
            </div>

            {error && <p className="admin-page__message admin-page__message--error" role="alert">{error}</p>}
            {loading ? <p className="admin-page__message">Loading store data...</p> : (
              <div className="admin-page__table-wrap">
                <table className={`admin-page__table${isProductView ? " admin-page__table--products" : ""}`}>
                  {isProductView ? <>
                    <thead><tr><th scope="col">Product</th><th scope="col">Category</th><th scope="col">Price</th><th scope="col">Actions</th></tr></thead>
                    <tbody>
                      {filteredProducts.map((product) => <tr key={product.id}>
                        <td><div className="admin-page__product">{product.image_url ? <Image alt="" className="admin-page__thumbnail" height={44} src={product.image_url} unoptimized width={44} /> : <span aria-hidden="true" className="admin-page__thumbnail admin-page__thumbnail--empty">{product.name.charAt(0).toUpperCase()}</span>}<span>{product.name}</span></div></td>
                        <td>{categories.find((category) => category.id === product.category_id)?.name ?? "Uncategorized"}</td>
                        <td>${Number(product.price).toFixed(2)}</td>
                        <td><div className="admin-page__row-actions"><Link href={`/${product.id}/updateProduct`}>Edit</Link><button onClick={() => { setDeleteError(null); setProductToDelete(product); }} type="button">Delete</button><Link href={`/${product.id}`}>View</Link></div></td>
                      </tr>)}
                      {filteredProducts.length === 0 && <tr><td className="admin-page__empty" colSpan={4}>No products found.</td></tr>}
                    </tbody>
                  </> : <>
                    <thead><tr><th scope="col">Category</th><th scope="col">Products</th></tr></thead>
                    <tbody>
                      {categories.filter((category) => category.name.toLowerCase().includes(search.trim().toLowerCase())).map((category) => <tr key={category.id}><td>{category.name}</td><td>{products.filter((product) => product.category_id === category.id).length}</td></tr>)}
                      {categories.filter((category) => category.name.toLowerCase().includes(search.trim().toLowerCase())).length === 0 && <tr><td className="admin-page__empty" colSpan={2}>No categories found.</td></tr>}
                    </tbody>
                  </>}
                </table>
              </div>
            )}
          </section>
      </div>
      {productToDelete && (
        <dialog
          open
          aria-labelledby="admin-delete-title"
          aria-modal="true"
          className="admin-delete-dialog"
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
          role="alertdialog"
        >
          <section className="admin-delete-dialog__card">
            <span className="admin-delete-dialog__icon" aria-hidden="true">!</span>
            <p className="admin-delete-dialog__eyebrow">Remove from collection</p>
            <h2 id="admin-delete-title">Delete this product?</h2>
            <p className="admin-delete-dialog__copy">
              <strong>{productToDelete.name}</strong> will be permanently removed from your store.
            </p>
            {deleteError && <p className="admin-delete-dialog__error" role="alert">{deleteError}</p>}
            <div className="admin-delete-dialog__actions">
              <button
                type="button"
                className="admin-delete-dialog__cancel"
                autoFocus
                disabled={deletingProduct}
                onClick={() => setProductToDelete(null)}
              >
                Keep product
              </button>
              <button
                type="button"
                className="admin-delete-dialog__confirm"
                disabled={deletingProduct}
                onClick={() => void confirmDelete()}
              >
                {deletingProduct ? "Deleting..." : "Delete product"}
              </button>
            </div>
          </section>
        </dialog>
      )}
    </main>
  );
}
