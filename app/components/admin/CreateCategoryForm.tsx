"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { createCategoryAction } from "@/app/actions/createCategoryAction";
import AdminPageHeader from "./AdminPageHeader";
import Icon from "./Icon";

export default function CreateCategoryForm() {
  const categoryFormRef = useRef<HTMLFormElement | null>(null);
  const [savingCategory, setSavingCategory] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [categoryMessage, setCategoryMessage] = useState<string | null>(null);

  const handleCreateCategory = async (formData: FormData) => {
    setSavingCategory(true);
    setCategoryError(null);
    setCategoryMessage(null);

    try {
      await createCategoryAction(formData);
      categoryFormRef.current?.reset();
      setCategoryMessage("Category created successfully. It is ready to use.");
    } catch (err) {
      setCategoryError(
        err instanceof Error ? err.message : "Failed to create category.",
      );
    } finally {
      setSavingCategory(false);
    }
  };

  return (
    <main className="adm-page">
      <AdminPageHeader
        back={{ href: "/admin", label: "Back to catalog" }}
        description="Give a group of chocolates a home so the storefront stays easy to browse."
        eyebrow="The shelves"
        title="Create a category"
      />

      <div className="adm-form-layout">
        <section className="adm-card adm-form-card">
          <form
            action={handleCreateCategory}
            className="adm-form"
            ref={categoryFormRef}
          >
            <div className="adm-field">
              <label className="adm-field__label" htmlFor="new-category-name">
                Category name
              </label>
              <input
                className="adm-input"
                id="new-category-name"
                name="name"
                placeholder="e.g. Dark chocolate"
                required
                type="text"
              />
              <p className="adm-field__hint">
                Broad names work best — think “Signature bars” or “Holiday picks”.
              </p>
            </div>

            {categoryError && (
              <p className="adm-form__feedback adm-form__feedback--error" role="alert">
                {categoryError}
              </p>
            )}
            {categoryMessage && (
              <p className="adm-form__feedback adm-form__feedback--ok" role="status">
                <Icon name="check-circle" size={15} />
                {categoryMessage}
              </p>
            )}

            <div className="adm-form-actions">
              <button
                className="adm-btn adm-btn--primary"
                disabled={savingCategory}
                type="submit"
              >
                {savingCategory ? "Creating category…" : "Create category"}
              </button>
              <Link className="adm-btn adm-btn--ghost" href="/admin">
                Cancel
              </Link>
            </div>
          </form>
        </section>

        <aside className="adm-form-aside">
          <p className="adm-eyebrow">A quiet rule</p>
          <h2>One clear idea per shelf</h2>
          <p>
            Categories help customers find a chocolate by mood, flavour, or
            occasion. Keep the name short and let the products do the talking.
          </p>
          <Link className="adm-text-link" href="/createProduct">
            Add a product
            <Icon name="chevron-right" size={14} />
          </Link>
        </aside>
      </div>
    </main>
  );
}
