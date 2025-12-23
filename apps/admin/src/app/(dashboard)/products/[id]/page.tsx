'use client';

import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter, useParams } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from '@shop/ui';
import { ArrowLeft, Upload, Trash2, Star, StarOff, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function EditProductPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    category_id: '',
  });

  const [initialFormData, setInitialFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    category_id: '',
  });

  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const { data } = await apiClient.get(`/api/products/${id}`);
      return data.data;
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await apiClient.get('/api/categories');
      return data.data;
    },
  });

  const { data: images, isLoading: imagesLoading } = useQuery({
    queryKey: ['product-images', id],
    queryFn: async () => {
      const { data } = await apiClient.get(`/api/products/${id}/images`);
      return data.data;
    },
  });

  useEffect(() => {
    if (product) {
      const data = {
        name: product.name,
        description: product.description,
        price: product.price.toString(),
        stock_quantity: product.stock_quantity.toString(),
        category_id: product.category_id,
      };
      setFormData(data);
      setInitialFormData(data);
    }
  }, [product]);

  // Check if form has changes
  const hasChanges = JSON.stringify(formData) !== JSON.stringify(initialFormData);

  const updateMutation = useMutation({
    mutationFn: async () => {
      await apiClient.patch(`/api/products/${id}`, {
        ...formData,
        price: parseFloat(formData.price),
        stock_quantity: parseInt(formData.stock_quantity, 10),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      setInitialFormData(formData);
      toast.success('Товар успешно сохранен!', {
        duration: 3000,
        icon: '✅',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка обновления товара', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await apiClient.post(`/api/products/${id}/images/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-images', id] });
      queryClient.invalidateQueries({ queryKey: ['product', id] });
      toast.success('Медиафайл успешно загружен!', {
        duration: 3000,
        icon: '📁',
      });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка загрузки файла', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  const deleteImageMutation = useMutation({
    mutationFn: async (imageId: string) => {
      await apiClient.delete(`/api/products/${id}/images/${imageId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-images', id] });
      queryClient.invalidateQueries({ queryKey: ['product', id] });
      toast.success('Изображение успешно удалено!', {
        duration: 3000,
        icon: '✅',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка удаления изображения', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  const setPrimaryImageMutation = useMutation({
    mutationFn: async (imageId: string) => {
      await apiClient.patch(`/api/products/${id}/images/${imageId}/primary`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-images', id] });
      queryClient.invalidateQueries({ queryKey: ['product', id] });
      toast.success('Основное изображение установлено!', {
        duration: 3000,
        icon: '⭐',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Ошибка установки основного изображения', {
        duration: 4000,
        icon: '❌',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type (images and webm video)
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'video/webm'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Поддерживаются только изображения (JPEG, PNG, WebP) и видео WebM', {
          duration: 4000,
          icon: '⚠️',
        });
        return;
      }
      // Validate file size (10MB for video, 5MB for images)
      const maxSize = file.type === 'video/webm' ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error(`Размер файла не должен превышать ${file.type === 'video/webm' ? '10' : '5'}MB`, {
          duration: 4000,
          icon: '⚠️',
        });
        return;
      }
      uploadImageMutation.mutate(file);
    }
  };

  const handleDeleteImage = (imageId: string) => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 text-2xl">⚠️</div>
          <div>
            <p className="font-semibold text-base">Удалить изображение?</p>
            <p className="text-sm text-gray-600 mt-1">Это действие нельзя отменить</p>
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors font-medium"
          >
            Отмена
          </button>
          <button
            onClick={() => {
              deleteImageMutation.mutate(imageId);
              toast.dismiss(t.id);
            }}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors font-medium"
          >
            Удалить
          </button>
        </div>
      </div>
    ), {
      duration: Infinity,
      style: {
        maxWidth: '400px',
      }
    });
  };

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-8 text-3xl font-bold">Редактировать товар</h1>
        <p className="text-muted-foreground">Загрузка...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <Link href="/products">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Назад к списку
          </Button>
        </Link>
        <h1 className="mt-4 text-3xl font-bold">Редактировать товар</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Product Information */}
        <Card>
          <CardHeader>
            <CardTitle>Информация о товаре</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Название *
                </label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-medium">
                  Описание *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  required
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="price" className="text-sm font-medium">
                    Цена *
                  </label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="stock_quantity" className="text-sm font-medium">
                    Количество на складе *
                  </label>
                  <Input
                    id="stock_quantity"
                    name="stock_quantity"
                    type="number"
                    value={formData.stock_quantity}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="category_id" className="text-sm font-medium">
                  Категория *
                </label>
                <select
                  id="category_id"
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleChange}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  required
                >
                  <option value="">Выберите категорию</option>
                  {categories?.map((cat: any) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-4 pt-4">
                {hasChanges && (
                  <Button
                    type="submit"
                    disabled={updateMutation.isPending}
                  >
                    {updateMutation.isPending ? 'Сохранение...' : 'Сохранить изменения'}
                  </Button>
                )}
                <Link href="/products">
                  <Button type="button" variant="outline">
                    Назад к списку
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Image Management */}
        <Card>
          <CardHeader>
            <CardTitle>Изображения товара</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Upload Section */}
            <div className="mb-6">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/webm"
                onChange={handleFileChange}
                className="hidden"
                id="image-upload"
              />
              <label htmlFor="image-upload">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full cursor-pointer"
                  disabled={uploadImageMutation.isPending}
                  onClick={() => fileInputRef.current?.click()}
                  asChild
                >
                  <div>
                    <Upload className="mr-2 h-4 w-4" />
                    {uploadImageMutation.isPending ? 'Загрузка...' : 'Загрузить медиа'}
                  </div>
                </Button>
              </label>
              <p className="mt-2 text-xs text-muted-foreground">
                Изображения: JPEG, PNG, WebP (макс. 5MB). Видео: WebM (макс. 10MB).
              </p>
            </div>

            {/* Images List */}
            {imagesLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Загрузка изображений...</p>
              </div>
            ) : images && images.length > 0 ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  {images.map((image: any) => {
                    const isVideo = image.url.endsWith('.webm');
                    const fileName = image.url.split('/').pop() || 'unknown';
                    const isSelected = selectedMediaId === image.id;

                    return (
                      <div
                        key={image.id}
                        className={`group relative flex items-center gap-4 rounded-lg border-2 p-3 transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-primary bg-primary/10'
                            : image.is_primary
                            ? 'border-primary/50 bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedMediaId(isSelected ? null : image.id)}
                      >
                      {/* Preview Thumbnail */}
                      <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border bg-muted">
                        {isVideo ? (
                          <div className="relative h-full w-full bg-black flex items-center justify-center">
                            <video
                              src={image.url}
                              className="h-full w-full object-cover"
                              muted
                              playsInline
                              preload="metadata"
                              onError={(e) => {
                                console.error('Video thumbnail load error:', image.url);
                              }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="bg-black/50 rounded-full p-2">
                                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <img
                            src={image.url}
                            alt={image.alt_text || product.name}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.onerror = null;
                              target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23f0f0f0" width="100" height="100"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="10" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EНет фото%3C/text%3E%3C/svg%3E';
                            }}
                          />
                        )}
                        {image.is_primary && (
                          <div className="absolute top-1 left-1 bg-primary text-primary-foreground p-1 rounded">
                            <Star className="h-3 w-3 fill-current" />
                          </div>
                        )}
                      </div>

                      {/* File Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm truncate">{fileName}</p>
                          {isVideo && (
                            <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                              WebM
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {image.alt_text || 'Без описания'}
                        </p>
                        {image.is_primary && (
                          <p className="text-xs text-primary font-medium mt-1">
                            ⭐ Основное изображение
                          </p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant={image.is_primary ? 'secondary' : 'outline'}
                          onClick={(e) => {
                            e.stopPropagation();
                            setPrimaryImageMutation.mutate(image.id);
                          }}
                          disabled={setPrimaryImageMutation.isPending || image.is_primary}
                          title={image.is_primary ? 'Основное' : 'Сделать основным'}
                        >
                          {image.is_primary ? (
                            <Star className="h-4 w-4 fill-current" />
                          ) : (
                            <StarOff className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteImage(image.id);
                          }}
                          disabled={deleteImageMutation.isPending}
                          title="Удалить"
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
                </div>

                {/* Large Preview - Shown when item is selected */}
                {selectedMediaId && (() => {
                  const selectedMedia = images.find((img: any) => img.id === selectedMediaId);
                  if (!selectedMedia) return null;
                  const isVideo = selectedMedia.url.endsWith('.webm');

                  return (
                    <div className="rounded-lg border-2 border-primary p-4 bg-muted/50">
                      <p className="text-sm font-medium mb-3">Предпросмотр:</p>
                      <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
                        {isVideo ? (
                          <video
                            key={selectedMedia.id}
                            src={selectedMedia.url}
                            className="h-full w-full object-contain"
                            controls
                            autoPlay
                            muted
                            loop
                            playsInline
                            onError={(e) => {
                              console.error('Video preview load error:', selectedMedia.url);
                              const target = e.target as HTMLVideoElement;
                              target.poster = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="600" height="400"%3E%3Crect fill="%23000" width="600" height="400"/%3E%3Ctext fill="%23f00" font-family="sans-serif" font-size="20" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EОшибка загрузки видео%3C/text%3E%3C/svg%3E';
                            }}
                          >
                            <source src={selectedMedia.url} type="video/webm" />
                            Ваш браузер не поддерживает видео
                          </video>
                        ) : (
                          <img
                            src={selectedMedia.url}
                            alt={selectedMedia.alt_text || product.name}
                            className="h-full w-full object-contain"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.onerror = null;
                              target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="600" height="400"%3E%3Crect fill="%23000" width="600" height="400"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="20" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EИзображение не найдено%3C/text%3E%3C/svg%3E';
                            }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <ImageIcon className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-2">Нет медиафайлов</p>
                <p className="text-sm text-muted-foreground">
                  Загрузите изображения или видео товара
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
