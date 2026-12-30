import Products from "../../../Routes/Products";
import { getProducts, getCategories } from "../../../lib/store";

// Always read fresh data so admin changes show immediately.
export const dynamic = "force-dynamic";

export default async function Page() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return <Products products={products} categories={categories} />;
}
