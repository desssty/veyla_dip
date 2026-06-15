// app/admin/collections/new/page.tsx
import CollectionForm from "../CollectionForm";

export default function NewCollectionPage() {
  return (
    <div className="max-w-4xl mx-auto px-5 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Новая коллекция</h1>
        <p className="text-muted-foreground">
          Создание новой сезонной коллекции
        </p>
      </div>

      <CollectionForm />
    </div>
  );
}
