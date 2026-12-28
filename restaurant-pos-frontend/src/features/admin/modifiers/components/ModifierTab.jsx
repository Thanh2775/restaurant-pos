import { useEffect, useState } from 'react';
import { Search, Plus, Pencil, Trash2, X, Info, Utensils, RotateCcw } from 'lucide-react';
import ConfirmModal from '../../../../components/ConfirmModal';
import Pagination from '../../../../components/Pagination';
import { useMenuItems } from '../../items/hooks/useMenuItems';
import {
  useModifierGroups,
  useCreateModifierGroup,
  useUpdateModifierGroup,
  useDeleteModifierGroup,
  useCreateModifierOption,
  useUpdateModifierOption,
  useUpdateModifierOptionStatus,
  useDeleteModifierOption,
} from '../hooks/useModifiers';
import ModifierGroupFormModal from './ModifierGroupFormModal';
import ModifierOptionFormModal from './ModifierOptionFormModal';

const PAGE_SIZE = 5;

const formatAdditionalPrice = (amount) => {
  const value = Number(amount ?? 0);
  if (value <= 0) return 'Miễn phí';
  return `+${new Intl.NumberFormat('vi-VN').format(value)}đ`;
};

const formatDelta = (delta) => {
  if (delta === null || delta === undefined) return '—';
  const num = Number(delta);
  return `${num > 0 ? '+' : ''}${num}`;
};

export default function ModifierTab({ onNotify }) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedName, setDebouncedName] = useState('');
  const [menuItemId, setMenuItemId] = useState('');
  const [requiredFilter, setRequiredFilter] = useState('all'); // 'all' | 'required' | 'optional'
  const [selectedGroupId, setSelectedGroupId] = useState(null);

  // Modal nhóm tùy chọn
  const [groupFormOpen, setGroupFormOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [groupModalError, setGroupModalError] = useState('');
  const [deletingGroup, setDeletingGroup] = useState(null);

  // Modal tùy chọn con
  const [optionFormOpen, setOptionFormOpen] = useState(false);
  const [editingOption, setEditingOption] = useState(null);
  const [optionModalError, setOptionModalError] = useState('');
  const [deletingOption, setDeletingOption] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedName(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const isRequiredParam =
    requiredFilter === 'required' ? true : requiredFilter === 'optional' ? false : undefined;

  const {
    data: pagedData,
    isLoading,
    isError,
    error,
  } = useModifierGroups({
    page,
    pageSize: PAGE_SIZE,
    name: debouncedName,
    menuItemId: menuItemId ? Number(menuItemId) : undefined,
    isRequired: isRequiredParam,
  });

  const { data: menuItemPaged } = useMenuItems({ page: 1, pageSize: 100 });
  const menuItems = menuItemPaged?.items ?? [];

  const createGroupMutation = useCreateModifierGroup();
  const updateGroupMutation = useUpdateModifierGroup();
  const deleteGroupMutation = useDeleteModifierGroup();

  const createOptionMutation = useCreateModifierOption();
  const updateOptionMutation = useUpdateModifierOption();
  const toggleOptionStatusMutation = useUpdateModifierOptionStatus();
  const deleteOptionMutation = useDeleteModifierOption();

  const groups = pagedData?.items ?? [];
  const totalGroups = pagedData?.meta?.total ?? 0;

  const selectedGroup = groups.find((g) => g.id === selectedGroupId) ?? groups[0] ?? null;
  const selectedOptions = selectedGroup?.options ?? [];

  const hasActiveFilters =
    Boolean(debouncedName) || Boolean(menuItemId) || requiredFilter !== 'all';

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedName('');
    setMenuItemId('');
    setRequiredFilter('all');
    setPage(1);
  };

  const extractApiError = (err, fallback) =>
    err?.response?.data?.message || err?.response?.data?.detail || fallback;

  // --- Handlers nhóm tùy chọn ---

  const handleOpenCreateGroup = () => {
    setGroupModalError('');
    setEditingGroup(null);
    setGroupFormOpen(true);
  };

  const handleOpenEditGroup = (group) => {
    setGroupModalError('');
    setEditingGroup(group);
    setGroupFormOpen(true);
  };

  const handleGroupFormSubmit = async (payload) => {
    setGroupModalError('');
    try {
      if (editingGroup) {
        const updated = await updateGroupMutation.mutateAsync({
          id: editingGroup.id,
          payload,
        });
        setSelectedGroupId(updated?.id ?? editingGroup.id);
        onNotify?.({ type: 'success', message: 'Cập nhật nhóm tùy chọn thành công.' });
      } else {
        const created = await createGroupMutation.mutateAsync(payload);
        if (created?.id) setSelectedGroupId(created.id);
        onNotify?.({ type: 'success', message: 'Thêm nhóm tùy chọn thành công.' });
      }
      setGroupFormOpen(false);
    } catch (err) {
      setGroupModalError(extractApiError(err, 'Không thể lưu nhóm tùy chọn. Vui lòng thử lại.'));
    }
  };

  const handleConfirmDeleteGroup = async () => {
    if (!deletingGroup) return;
    try {
      await deleteGroupMutation.mutateAsync(deletingGroup.id);
      onNotify?.({
        type: 'success',
        message: `Đã xóa nhóm "${deletingGroup.name}".`,
      });
      if (selectedGroupId === deletingGroup.id) {
        setSelectedGroupId(null);
      }
      setDeletingGroup(null);
      if (groups.length === 1 && page > 1) {
        setPage((p) => p - 1);
      }
    } catch (err) {
      setDeletingGroup(null);
      onNotify?.({
        type: 'error',
        message: extractApiError(err, 'Nhóm tùy chọn đã phát sinh trong đơn hàng, không thể xóa.'),
      });
    }
  };

  // --- Handlers tùy chọn con ---

  const handleOpenCreateOption = () => {
    if (!selectedGroup) return;
    setOptionModalError('');
    setEditingOption(null);
    setOptionFormOpen(true);
  };

  const handleOpenEditOption = (option) => {
    setOptionModalError('');
    setEditingOption(option);
    setOptionFormOpen(true);
  };

  const handleOptionFormSubmit = async (payload) => {
    if (!selectedGroup) return;
    setOptionModalError('');
    try {
      if (editingOption) {
        await updateOptionMutation.mutateAsync({
          optionId: editingOption.id,
          payload,
        });
        onNotify?.({ type: 'success', message: 'Cập nhật tùy chọn thành công.' });
      } else {
        await createOptionMutation.mutateAsync({
          groupId: selectedGroup.id,
          payload,
        });
        onNotify?.({ type: 'success', message: 'Thêm tùy chọn mới thành công.' });
      }
      setOptionFormOpen(false);
    } catch (err) {
      setOptionModalError(extractApiError(err, 'Không thể lưu tùy chọn. Vui lòng thử lại.'));
    }
  };

  const handleToggleOptionStatus = async (option) => {
    const nextStatus = !option.isAvailable;
    try {
      await toggleOptionStatusMutation.mutateAsync({
        optionId: option.id,
        isAvailable: nextStatus,
      });
      onNotify?.({
        type: 'success',
        message: nextStatus
          ? `Đã mở lại tùy chọn "${option.name}".`
          : `Đã tạm ngưng tùy chọn "${option.name}".`,
      });
    } catch (err) {
      onNotify?.({
        type: 'error',
        message: extractApiError(err, 'Không thể cập nhật trạng thái tùy chọn.'),
      });
    }
  };

  const handleConfirmDeleteOption = async () => {
    if (!deletingOption) return;
    try {
      await deleteOptionMutation.mutateAsync(deletingOption.id);
      onNotify?.({
        type: 'success',
        message: `Đã xóa tùy chọn "${deletingOption.name}".`,
      });
      setDeletingOption(null);
    } catch (err) {
      setDeletingOption(null);
      onNotify?.({
        type: 'error',
        message: extractApiError(err, 'Tùy chọn đã phát sinh trong đơn hàng, không thể xóa.'),
      });
    }
  };

  const filterPills = [
    { key: 'all', label: 'Tất cả' },
    { key: 'required', label: 'Bắt buộc' },
    { key: 'optional', label: 'Không bắt buộc' },
  ];

  return (
    <div className="space-y-4">
      {/* Thanh công cụ lọc & thêm nhóm */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          {/* Tìm kiếm theo tên nhóm */}
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm tên nhóm tùy chọn..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-8 text-xs text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-500/15"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Xóa từ khóa"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Lọc theo món ăn */}
          <select
            value={menuItemId}
            onChange={(e) => {
              setMenuItemId(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 cursor-pointer"
          >
            <option value="">Món ăn: Tất cả</option>
            {menuItems.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          {/* Lọc Tất cả / Bắt buộc / Không bắt buộc */}
          <div className="inline-flex h-9 items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1">
            {filterPills.map((pill) => {
              const active = requiredFilter === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => {
                    setRequiredFilter(pill.key);
                    setPage(1);
                  }}
                  className={`h-7 rounded-lg px-2.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* Đếm tổng số nhóm đang khớp bộ lọc */}
          <span className="inline-flex h-7 items-center rounded-full bg-slate-100 px-3 text-[11px] font-semibold text-slate-600">
            {totalGroups} nhóm tùy chọn
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Đặt lại</span>
            </button>
          )}
        </div>

        {/* Nút tạo nhóm mới */}
        <button
          type="button"
          onClick={handleOpenCreateGroup}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-orange-600 active:scale-[0.98] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm nhóm tùy chọn</span>
        </button>
      </div>

      {/* Báo lỗi API */}
      {isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-600">
          {error?.response?.data?.message ||
            error?.message ||
            'Không thể tải danh sách nhóm tùy chọn.'}
        </div>
      )}

      {/* Bố cục Master - Detail */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Cột trái: Danh sách nhóm tùy chọn (5 nhóm / trang) */}
        <div className="flex flex-col gap-3 lg:col-span-5 xl:col-span-4">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {isLoading ? (
              <div className="space-y-2 p-3">
                {Array.from({ length: PAGE_SIZE }).map((_, idx) => (
                  <div key={idx} className="h-20 animate-pulse rounded-xl bg-slate-100" />
                ))}
              </div>
            ) : groups.length === 0 ? (
              <div className="px-5 py-12 text-center text-xs text-slate-400">
                Chưa có nhóm tùy chọn nào phù hợp.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {groups.map((group) => {
                  const isSelected = selectedGroup?.id === group.id;
                  const optionList = group.options ?? [];
                  const unavailableCount = optionList.filter((o) => !o.isAvailable).length;

                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => setSelectedGroupId(group.id)}
                      className={`w-full px-4 py-3.5 text-left transition cursor-pointer ${
                        isSelected
                          ? 'bg-orange-50/80 ring-1 ring-inset ring-orange-200'
                          : 'bg-white hover:bg-slate-50/80'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-bold text-slate-900">{group.name}</p>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            group.isRequired
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {group.isRequired ? 'Bắt buộc' : 'Không bắt buộc'}
                        </span>
                      </div>

                      <p className="mt-1 truncate text-xs text-slate-500">
                        {group.menuItemName} · {optionList.length} tùy chọn
                      </p>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-slate-600">
                          Chọn {group.minSelect}–{group.maxSelect}
                        </span>

                        {unavailableCount > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-orange-100/80 px-2 py-0.5 text-[10px] font-semibold text-orange-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                            {unavailableCount} tạm ngưng
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Phân trang dùng chung */}
            {pagedData?.meta?.last_page > 1 && (
              <div className="border-t border-slate-100 px-3 pb-3 pt-1">
                <Pagination meta={pagedData?.meta} onPageChange={setPage} />
              </div>
            )}
          </div>
        </div>

        {/* Cột phải: Chi tiết nhóm & danh sách tùy chọn */}
        <div className="space-y-4 lg:col-span-7 xl:col-span-8">
          {!selectedGroup ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center text-xs text-slate-400">
              Chọn một nhóm tùy chọn ở danh sách bên trái hoặc bấm “Thêm nhóm tùy chọn” để bắt đầu
              cấu hình.
            </div>
          ) : (
            <>
              {/* Card 1: Tiêu đề nhóm + Sửa / Xóa */}
              <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3 className="truncate text-lg font-bold text-slate-900">
                    {selectedGroup.name}
                  </h3>
                  <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    <Utensils className="h-3.5 w-3.5 text-slate-400" />
                    Món ăn:{' '}
                    <span className="font-semibold text-slate-800">
                      {selectedGroup.menuItemName}
                    </span>
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenEditGroup(selectedGroup)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Sửa nhóm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingGroup(selectedGroup)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Xóa nhóm</span>
                  </button>
                </div>
              </div>

              {/* Card 2: Cấu hình lựa chọn */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3.5">
                <h4 className="text-sm font-bold text-slate-900">Cấu hình lựa chọn</h4>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <p className="text-[11px] font-medium text-slate-500">Yêu cầu chọn</p>
                    <div className="mt-1.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          selectedGroup.isRequired
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {selectedGroup.isRequired ? 'Bắt buộc' : 'Không bắt buộc'}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <p className="text-[11px] font-medium text-slate-500">Chọn tối thiểu</p>
                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {selectedGroup.minSelect}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <p className="text-[11px] font-medium text-slate-500">Chọn tối đa</p>
                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {selectedGroup.maxSelect}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <span>
                    {selectedGroup.isRequired
                      ? `Khách hàng bắt buộc chọn từ ${selectedGroup.minSelect} đến ${selectedGroup.maxSelect} tùy chọn trong nhóm này.`
                      : `Khách hàng có thể chọn tối đa ${selectedGroup.maxSelect} tùy chọn. Vì không bắt buộc nên số lượng tối thiểu là 0.`}
                  </span>
                </div>
              </div>

              {/* Card 3: Danh sách tùy chọn / topping */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                  <h4 className="text-sm font-bold text-slate-900">
                    Danh sách tùy chọn ({selectedOptions.length})
                  </h4>
                  <button
                    type="button"
                    onClick={handleOpenCreateOption}
                    className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-orange-500 px-3 text-xs font-semibold text-white transition hover:bg-orange-600 active:scale-[0.98] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Thêm tùy chọn</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <th className="px-4 py-3">Tên tùy chọn</th>
                        <th className="px-3 py-3 whitespace-nowrap">Giá thêm</th>
                        <th className="px-3 py-3 whitespace-nowrap">Nguyên liệu</th>
                        <th className="px-3 py-3 whitespace-nowrap">Định lượng</th>
                        <th className="px-3 py-3 whitespace-nowrap">Trạng thái</th>
                        <th className="px-4 py-3 text-right whitespace-nowrap">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {selectedOptions.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-10 text-center text-xs text-slate-400">
                            Chưa có tùy chọn nào trong nhóm này. Bấm “Thêm tùy chọn” để tạo mới.
                          </td>
                        </tr>
                      ) : (
                        selectedOptions.map((option) => (
                          <tr
                            key={option.id}
                            className={`transition-colors hover:bg-slate-50/70 ${
                              option.isAvailable ? 'text-slate-800' : 'text-slate-400'
                            }`}
                          >
                            <td className="px-4 py-3 font-semibold">{option.name}</td>

                            <td className="px-3 py-3 whitespace-nowrap font-medium">
                              {formatAdditionalPrice(option.additionalPrice)}
                            </td>

                            <td className="px-3 py-3 whitespace-nowrap">
                              {option.ingredientName ||
                                (option.ingredientId ? `#${option.ingredientId}` : 'Không gắn')}
                            </td>

                            <td className="px-3 py-3 whitespace-nowrap">
                              {formatDelta(option.ingredientQuantityDelta)}
                            </td>

                            <td className="px-3 py-3 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={option.isAvailable}
                                  disabled={toggleOptionStatusMutation.isPending}
                                  onClick={() => handleToggleOptionStatus(option)}
                                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-60 ${
                                    option.isAvailable ? 'bg-orange-500' : 'bg-slate-200'
                                  }`}
                                >
                                  <span
                                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                      option.isAvailable ? 'translate-x-4.5' : 'translate-x-1'
                                    }`}
                                  />
                                </button>
                                <span
                                  className={`font-semibold ${
                                    option.isAvailable ? 'text-slate-700' : 'text-slate-400'
                                  }`}
                                >
                                  {option.isAvailable ? 'Còn bán' : 'Tạm ngưng'}
                                </span>
                              </div>
                            </td>

                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  title="Chỉnh sửa"
                                  onClick={() => handleOpenEditOption(option)}
                                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-orange-600 cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  title="Xóa tùy chọn"
                                  onClick={() => setDeletingOption(option)}
                                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal thêm/sửa nhóm tùy chọn */}
      <ModifierGroupFormModal
        open={groupFormOpen}
        initialData={editingGroup}
        menuItems={menuItems}
        defaultMenuItemId={menuItemId}
        isSubmitting={createGroupMutation.isPending || updateGroupMutation.isPending}
        errorMessage={groupModalError}
        onClose={() => setGroupFormOpen(false)}
        onSubmit={handleGroupFormSubmit}
      />

      {/* Modal thêm/sửa tùy chọn */}
      <ModifierOptionFormModal
        open={optionFormOpen}
        groupName={selectedGroup?.name || ''}
        initialData={editingOption}
        isSubmitting={createOptionMutation.isPending || updateOptionMutation.isPending}
        errorMessage={optionModalError}
        onClose={() => setOptionFormOpen(false)}
        onSubmit={handleOptionFormSubmit}
      />

      {/* Xác nhận xóa nhóm tùy chọn */}
      {deletingGroup && (
        <ConfirmModal
          title="Xóa nhóm tùy chọn"
          message={`Bạn có chắc chắn muốn xóa nhóm "${deletingGroup.name}" cùng các tùy chọn bên trong không? Hành động này không thể hoàn tác.`}
          confirmLabel="Xóa nhóm"
          loading={deleteGroupMutation.isPending}
          onClose={() => setDeletingGroup(null)}
          onConfirm={handleConfirmDeleteGroup}
        />
      )}

      {/* Xác nhận xóa tùy chọn */}
      {deletingOption && (
        <ConfirmModal
          title="Xóa tùy chọn"
          message={`Bạn có chắc chắn muốn xóa tùy chọn "${deletingOption.name}" không? Hành động này không thể hoàn tác.`}
          confirmLabel="Xóa tùy chọn"
          loading={deleteOptionMutation.isPending}
          onClose={() => setDeletingOption(null)}
          onConfirm={handleConfirmDeleteOption}
        />
      )}
    </div>
  );
}
