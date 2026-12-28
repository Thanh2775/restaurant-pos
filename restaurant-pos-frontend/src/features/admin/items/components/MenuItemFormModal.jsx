import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Upload, Image as ImageIcon, Loader2, Trash2 } from 'lucide-react';
import { uploadImageToCloudinary } from '../../../../lib/cloudinary';

const menuItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên món')
    .min(2, 'Tên món phải có ít nhất 2 ký tự')
    .max(150, 'Tên món không được vượt quá 150 ký tự'),
  categoryId: z.coerce
    .number({ message: 'Vui lòng chọn danh mục' })
    .min(1, 'Vui lòng chọn danh mục'),
  kitchenStation: z.string().min(1, 'Vui lòng chọn trạm chế biến'),
  basePrice: z.coerce
    .number({ message: 'Giá bán phải là số' })
    .min(0.01, 'Giá bán phải lớn hơn 0')
    .max(999999999, 'Giá bán không hợp lệ'),
  displayOrder: z.coerce
    .number({ message: 'Thứ tự hiển thị phải là số' })
    .int('Thứ tự hiển thị phải là số nguyên')
    .min(0, 'Thứ tự hiển thị không được nhỏ hơn 0'),
  imageUrl: z
    .string()
    .trim()
    .url('Đường dẫn ảnh không hợp lệ')
    .max(1000)
    .optional()
    .or(z.literal('')),
  description: z
    .string()
    .trim()
    .max(500, 'Mô tả không được vượt quá 500 ký tự')
    .optional()
    .or(z.literal('')),
});

const KITCHEN_STATIONS = [
  { value: 'HOT_KITCHEN', label: 'Bếp nóng (HOT_KITCHEN)' },
  { value: 'COLD_KITCHEN', label: 'Bếp lạnh (COLD_KITCHEN)' },
  { value: 'BAR', label: 'Quầy pha chế (BAR)' },
];

export default function MenuItemFormModal({
  open,
  initialData,
  categories = [],
  isSubmitting = false,
  errorMessage = '',
  onClose,
  onSubmit,
}) {
  const isEdit = Boolean(initialData);
  const fileInputRef = useRef(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(menuItemSchema),
    defaultValues: {
      name: '',
      categoryId: '',
      kitchenStation: 'HOT_KITCHEN',
      basePrice: '',
      displayOrder: 0,
      imageUrl: '',
      description: '',
    },
  });

  const imageUrlValue = useWatch({ control, name: 'imageUrl' }) || '';

  const descriptionValue = useWatch({ control, name: 'description' }) || '';

  useEffect(() => {
    if (!open) return;

    if (initialData) {
      reset({
        name: initialData.name ?? '',
        categoryId: initialData.categoryId ?? '',
        kitchenStation: String(initialData.kitchenStation ?? 'HOT_KITCHEN'),
        basePrice: initialData.basePrice ?? '',
        displayOrder: initialData.displayOrder ?? 0,
        imageUrl: initialData.imageUrl ?? '',
        description: initialData.description ?? '',
      });
    } else {
      reset({
        name: '',
        categoryId: categories[0]?.id ?? '',
        kitchenStation: 'HOT_KITCHEN',
        basePrice: '',
        displayOrder: 0,
        imageUrl: '',
        description: '',
      });
    }
  }, [open, initialData, categories, reset]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting && !isUploadingImage) onClose?.();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, isSubmitting, isUploadingImage, onClose]);

  if (!open) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');

    if (!file.type.startsWith('image/')) {
      setUploadError('Vui lòng chỉ chọn tệp hình ảnh (JPG, PNG, WEBP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Kích thước ảnh tối đa là 5MB.');
      return;
    }

    setUploadError('');
    setIsUploadingImage(true);
    try {
      const url = await uploadImageToCloudinary(file, 'restaurant-pos');
      setValue('imageUrl', url, { shouldValidate: true });
    } catch (err) {
      setUploadError(err.message || 'Không thể tải ảnh lên Cloudinary.');
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFormSubmit = (values) => {
    onSubmit({
      name: values.name,
      categoryId: values.categoryId,
      kitchenStation: values.kitchenStation,
      basePrice: values.basePrice,
      displayOrder: values.displayOrder,
      imageUrl: values.imageUrl ? values.imageUrl : null,
      description: values.description ? values.description : null,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isSubmitting && !isUploadingImage) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-surface shadow-xl"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-6 py-4">
          <h3 className="text-base font-bold text-text-primary">
            {isEdit ? 'Cập nhật món ăn' : 'Thêm món ăn mới'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting || isUploadingImage}
            aria-label="Đóng"
            className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary disabled:opacity-60 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-4 p-6">
          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-error-bg px-3.5 py-2.5 text-xs font-medium text-error-text">
              {errorMessage}
            </div>
          )}

          {/* Upload ảnh Cloudinary */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-primary">
              Hình ảnh món ăn
            </label>
            <div className="flex items-center gap-4 rounded-xl border border-dashed border-border bg-surface-muted/40 p-3.5">
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface">
                {imageUrlValue ? (
                  <img src={imageUrlValue} alt="Preview" className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon size={24} className="text-text-muted" />
                )}
                {isUploadingImage && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                    <Loader2 size={20} className="animate-spin text-white" />
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isUploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-primary transition hover:bg-surface-muted disabled:opacity-60 cursor-pointer"
                  >
                    <Upload size={14} />
                    <span>{isUploadingImage ? 'Đang tải ảnh...' : 'Chọn ảnh tải lên'}</span>
                  </button>

                  {imageUrlValue && !isUploadingImage && (
                    <button
                      type="button"
                      onClick={() => setValue('imageUrl', '')}
                      className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-error-text hover:bg-error-bg cursor-pointer"
                    >
                      <Trash2 size={13} />
                      <span>Gỡ ảnh</span>
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-text-muted">
                  Ảnh sẽ lưu vào thư mục <code className="font-semibold">restaurant-pos</code> trên
                  Cloudinary (JPG, PNG, WEBP, tối đa 5MB).
                </p>
                {uploadError && <p className="text-xs text-error-text">{uploadError}</p>}
              </div>
            </div>
          </div>

          {/* Tên món */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-primary">
              Tên món ăn <span className="text-error-text">*</span>
            </label>
            <input
              type="text"
              {...register('name')}
              placeholder="Ví dụ: Phở bò đặc biệt, Trà đào cam sả..."
              className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none transition ${
                errors.name
                  ? 'border-error-text focus:ring-2 focus:ring-red-500/15'
                  : 'border-border focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-error-text">{errors.name.message}</p>}
          </div>

          {/* Danh mục & Trạm bếp */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-primary">
                Danh mục <span className="text-error-text">*</span>
              </label>
              <select
                {...register('categoryId')}
                className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none transition ${
                  errors.categoryId
                    ? 'border-error-text focus:ring-2 focus:ring-red-500/15'
                    : 'border-border focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
                }`}
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="mt-1 text-xs text-error-text">{errors.categoryId.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-primary">
                Trạm chế biến <span className="text-error-text">*</span>
              </label>
              <select
                {...register('kitchenStation')}
                className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none transition ${
                  errors.kitchenStation
                    ? 'border-error-text focus:ring-2 focus:ring-red-500/15'
                    : 'border-border focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
                }`}
              >
                {KITCHEN_STATIONS.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
              {errors.kitchenStation && (
                <p className="mt-1 text-xs text-error-text">{errors.kitchenStation.message}</p>
              )}
            </div>
          </div>

          {/* Giá bán & Thứ tự hiển thị */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-primary">
                Giá bán (VNĐ) <span className="text-error-text">*</span>
              </label>
              <input
                type="number"
                min={0}
                step="1000"
                {...register('basePrice')}
                placeholder="35000"
                className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none transition ${
                  errors.basePrice
                    ? 'border-error-text focus:ring-2 focus:ring-red-500/15'
                    : 'border-border focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
                }`}
              />
              {errors.basePrice && (
                <p className="mt-1 text-xs text-error-text">{errors.basePrice.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-text-primary">
                Thứ tự hiển thị
              </label>
              <input
                type="number"
                min={0}
                step={1}
                {...register('displayOrder')}
                className={`w-full rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none transition ${
                  errors.displayOrder
                    ? 'border-error-text focus:ring-2 focus:ring-red-500/15'
                    : 'border-border focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
                }`}
              />
              {errors.displayOrder && (
                <p className="mt-1 text-xs text-error-text">{errors.displayOrder.message}</p>
              )}
            </div>
          </div>

          {/* Mô tả */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs font-semibold text-text-primary">Mô tả món ăn</label>
              <span className="text-[11px] text-text-muted">{descriptionValue.length}/500</span>
            </div>
            <textarea
              rows={3}
              {...register('description')}
              placeholder="Mô tả thành phần, hương vị nổi bật..."
              className={`w-full resize-none rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-text-primary outline-none transition ${
                errors.description
                  ? 'border-error-text focus:ring-2 focus:ring-red-500/15'
                  : 'border-border focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-error-text">{errors.description.message}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting || isUploadingImage}
              className="rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text-secondary transition-all hover:bg-surface-muted disabled:opacity-60 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUploadingImage}
              className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-orange-600 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Tạo món ăn'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
