// app/admin/products/new/page.tsx
import ProductForm from "../ProductForm";

export default function NewProductPage() {
  return (
    <div className="max-w-4xl mx-auto px-5 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Новый товар</h1>
        <p className="text-muted-foreground">Добавление товара в каталог</p>
      </div>

      <ProductForm />
    </div>
  );
}
