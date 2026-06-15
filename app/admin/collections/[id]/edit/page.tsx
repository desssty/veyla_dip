// app/admin/collections/[id]/edit/page.tsx
import { notFound } from "next/navigation";
import { getCollectionById } from "@/actions/admin/collections";
import CollectionForm from "../../CollectionForm";

export default async function EditCollectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const result = await getCollectionById(id);
  if (!result.success) notFound();

  const collection = result.data;

  return (
    <div className="max-w-4xl mx-auto px-5 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Редактировать коллекцию</h1>
        <p className="text-muted-foreground">
          {collection.name}
          {collection.deletedAt && (
            <span className="ml-2 inline-flex px-2 py-0.5 rounded-md text-xs bg-red-100 text-red-700">
              Удалено
            </span>
          )}
        </p>
      </div>

      <CollectionForm collection={collection} />
    </div>
  );
}
