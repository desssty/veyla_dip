import { deleteImages, uploadImage } from "@/lib/local-upload";

export type ImageUpdateResult = {
  url: string | null;
  oldUrlToDelete: string | null;
  newUrlToDeleteOnError: string | null;
};

export type RequiredImageUpdateResult = Omit<ImageUpdateResult, "url"> & {
  url: string;
};

/**
 * Загрузка обязательной картинки при создании.
 * Например: Product.image1, Collection.image1
 */
export async function uploadRequiredImage(
  file: File | null | undefined,
  folder: string,
): Promise<string> {
  if (!file || file.size === 0) {
    throw new Error("Обязательное изображение не предоставлено");
  }

  return uploadImage(file, folder);
}

/**
 * Загрузка необязательной картинки при создании.
 * Например: Product.image2, Collection.image3 и т.д.
 */
export async function uploadOptionalImage(
  file: File | null | undefined,
  folder: string,
): Promise<string | null> {
  if (!file || file.size === 0) {
    return null;
  }

  return uploadImage(file, folder);
}

/**
 * Обновление обязательной картинки.
 *
 * Логика:
 * - новая картинка пришла -> загружаем новую, старую потом удаляем
 * - новая картинка не пришла -> оставляем старую
 * - удалить обязательную картинку нельзя
 */
export async function handleRequiredImageUpdate(
  newFile: File | null | undefined,
  currentUrl: string,
  folder: string,
): Promise<RequiredImageUpdateResult> {
  if (!currentUrl) {
    throw new Error("Текущее обязательное изображение не найдено");
  }

  if (!newFile || newFile.size === 0) {
    return {
      url: currentUrl,
      oldUrlToDelete: null,
      newUrlToDeleteOnError: null,
    };
  }

  const newUrl = await uploadImage(newFile, folder);

  return {
    url: newUrl,
    oldUrlToDelete: currentUrl,
    newUrlToDeleteOnError: newUrl,
  };
}

/**
 * Обновление необязательной картинки.
 *
 * Логика:
 * - remove = true -> удалить картинку, в БД поставить null
 * - новый файл пришёл -> заменить картинку
 * - ничего не пришло -> оставить старую
 */
export async function handleOptionalImageUpdate(
  newFile: File | null | undefined,
  currentUrl: string | null,
  remove: boolean,
  folder: string,
): Promise<ImageUpdateResult> {
  const hasNewFile = Boolean(newFile && newFile.size > 0);

  if (remove && hasNewFile) {
    throw new Error("Нельзя одновременно удалить и заменить изображение");
  }

  if (remove) {
    return {
      url: null,
      oldUrlToDelete: currentUrl,
      newUrlToDeleteOnError: null,
    };
  }

  if (hasNewFile && newFile) {
    const newUrl = await uploadImage(newFile, folder);

    return {
      url: newUrl,
      oldUrlToDelete: currentUrl,
      newUrlToDeleteOnError: newUrl,
    };
  }

  return {
    url: currentUrl,
    oldUrlToDelete: null,
    newUrlToDeleteOnError: null,
  };
}

/**
 * Удаляет старые картинки после успешного обновления записи в БД.
 *
 * Вызывать ПОСЛЕ prisma.update()
 */
export async function cleanupOldImages(
  results: ImageUpdateResult[],
): Promise<void> {
  const oldUrls = results.map((result) => result.oldUrlToDelete);

  await deleteImages(oldUrls);
}

/**
 * Удаляет новые загруженные картинки, если после загрузки произошла ошибка.
 *
 * Например:
 * - новую картинку загрузили
 * - prisma.update() упал
 * - значит новую картинку надо удалить, чтобы не оставлять мусор
 */
export async function cleanupNewImagesOnError(
  results: ImageUpdateResult[],
): Promise<void> {
  const newUrls = results.map((result) => result.newUrlToDeleteOnError);

  await deleteImages(newUrls);
}

/**
 * Просто удалить список картинок.
 * Удобно при deleteProduct/deleteCollection/deletePost.
 */
export async function cleanupImages(
  urls: Array<string | null | undefined>,
): Promise<void> {
  await deleteImages(urls);
}
