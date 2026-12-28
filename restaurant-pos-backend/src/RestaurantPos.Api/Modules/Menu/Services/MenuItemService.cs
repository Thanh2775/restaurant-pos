using RestaurantPos.Api.Modules.Menu.DTOs.MenuItems;
using RestaurantPos.Api.Modules.Menu.DTOs.Modifiers;
using RestaurantPos.Api.Modules.Menu.Entities;
using RestaurantPos.Api.Modules.Menu.Exceptions;
using RestaurantPos.Api.Modules.Menu.Repositories;
using RestaurantPos.Api.Shared.DTOs;
using RestaurantPos.Api.Shared.Exceptions;

namespace RestaurantPos.Api.Modules.Menu.Services;

public class MenuItemService(
    MenuItemRepository menuItemRepository,
    CategoryRepository categoryRepository
)
{
    public async Task<PaginatedResponse<MenuItemResponse>> GetPagedAsync(
        MenuItemSearchRequest request
    )
    {
        var (data, totalItems) = await menuItemRepository.GetPagedAsync(
            request.Page,
            request.Size,
            request.Name,
            request.IsAvailable,
            request.CategoryId,
            request.KitchenStation
        );

        return new PaginatedResponse<MenuItemResponse>
        {
            Data = data.Select(MapToResponse).ToList(),
            Page = request.Page,
            Size = request.Size,
            TotalItems = totalItems,
            TotalPages = (int)Math.Ceiling((double)totalItems / request.Size),
        };
    }

    public async Task<MenuItemResponse> GetByIdAsync(long id)
    {
        var menuItem = await menuItemRepository.GetByIdWithDetailsAsync(id)
            ?? throw new AppException(MenuErrorCodes.MENU_ITEM_NOT_FOUND);

        return MapToResponse(menuItem);
    }

    public async Task<MenuItemResponse> CreateAsync(CreateMenuItemRequest request)
    {
        var normalizedName = request.Name.Trim();

        if (await menuItemRepository.ExistsByNameAsync(normalizedName))
        {
            throw new AppException(MenuErrorCodes.MENU_ITEM_NAME_ALREADY_EXISTS);
        }

        var category = await categoryRepository.GetByIdAsync(request.CategoryId)
            ?? throw new AppException(MenuErrorCodes.CATEGORY_NOT_FOUND);

        var now = DateTime.UtcNow;

        var menuItem = new MenuItem()
        {
            Name = normalizedName,
            Description = request.Description?.Trim(),
            BasePrice = request.BasePrice,
            CategoryId = category.Id,
            Category = category,
            KitchenStation = request.KitchenStation,
            ImageUrl = request.ImageUrl?.Trim(),
            DisplayOrder = request.DisplayOrder,
            IsAvailable = true,
            CreatedAt = now,
            UpdatedAt = now,
        };

        menuItemRepository.Add(menuItem);
        await menuItemRepository.SaveChangesAsync();

        return MapToResponse(menuItem);
    }

    public async Task<MenuItemResponse> UpdateAsync(long id, CreateMenuItemRequest request)
    {
        var menuItem = await menuItemRepository.GetByIdWithCategoryAsync(id)
            ?? throw new AppException(MenuErrorCodes.MENU_ITEM_NOT_FOUND);

        var normalizedName = request.Name.Trim();

        if (await menuItemRepository.ExistsByNameAsync(normalizedName, excludeId: id))
        {
            throw new AppException(MenuErrorCodes.MENU_ITEM_NAME_ALREADY_EXISTS);
        }

        if (menuItem.CategoryId != request.CategoryId)
        {
            var category = await categoryRepository.GetByIdAsync(request.CategoryId)
                ?? throw new AppException(MenuErrorCodes.CATEGORY_NOT_FOUND);

            menuItem.CategoryId = category.Id;
            menuItem.Category = category;
        }

        menuItem.Name = normalizedName;
        menuItem.Description = request.Description?.Trim();
        menuItem.BasePrice = request.BasePrice;
        menuItem.KitchenStation = request.KitchenStation;
        menuItem.ImageUrl = request.ImageUrl?.Trim();
        menuItem.DisplayOrder = request.DisplayOrder;
        menuItem.UpdatedAt = DateTime.UtcNow;

        menuItemRepository.Update(menuItem);
        await menuItemRepository.SaveChangesAsync();

        return MapToResponse(menuItem);
    }

    public async Task<MenuItemResponse> UpdateStatusAsync(long id, bool isAvailable)
    {
        var menuItem = await menuItemRepository.GetByIdWithCategoryAsync(id)
            ?? throw new AppException(MenuErrorCodes.MENU_ITEM_NOT_FOUND);

        menuItem.IsAvailable = isAvailable;
        menuItem.UpdatedAt = DateTime.UtcNow;

        menuItemRepository.Update(menuItem);
        await menuItemRepository.SaveChangesAsync();

        return MapToResponse(menuItem);
    }

    public async Task DeleteAsync(long id)
    {
        var menuItem = await menuItemRepository.GetByIdAsync(id)
            ?? throw new AppException(MenuErrorCodes.MENU_ITEM_NOT_FOUND);

        if (await menuItemRepository.IsInUseAsync(id))
        {
            throw new AppException(MenuErrorCodes.MENU_ITEM_IN_USE);
        }

        if (await menuItemRepository.HasModifierGroupsAsync(id))
        {
            throw new AppException(MenuErrorCodes.MENU_ITEM_HAS_MODIFIER_GROUPS);
        }

        menuItemRepository.Remove(menuItem);
        await menuItemRepository.SaveChangesAsync();
    }

    private static MenuItemResponse MapToResponse(MenuItem item)
    {
        return new MenuItemResponse
        {
            Id = item.Id,
            Name = item.Name,
            Description = item.Description,
            BasePrice = item.BasePrice,
            ImageUrl = item.ImageUrl,
            CategoryId = item.CategoryId,
            CategoryName = item.Category?.Name ?? string.Empty,
            KitchenStation = item.KitchenStation,
            DisplayOrder = item.DisplayOrder,
            IsAvailable = item.IsAvailable,
            ModifierGroups = item
                .ModifierGroups.OrderByDescending(g => g.IsRequired)
                .ThenBy(g => g.Id)
                .Select(g => new ModifierGroupResponse()
                {
                    Id = g.Id,
                    MenuItemId = g.MenuItemId,
                    MenuItemName = item.Name,
                    Name = g.Name,
                    IsRequired = g.IsRequired,
                    MinSelect = g.MinSelect,
                    MaxSelect = g.MaxSelect,
                    Options = g
                        .Options.OrderBy(o => o.Id)
                        .Select(o => new ModifierOptionResponse
                        {
                            Id = o.Id,
                            ModifierGroupId = o.ModifierGroupId,
                            Name = o.Name,
                            AdditionalPrice = o.AdditionalPrice,
                            IsAvailable = o.IsAvailable,
                            IngredientId = o.IngredientId,
                            IngredientName = o.Ingredient?.Name,
                            IngredientQuantityDelta = o.IngredientQuantityDelta,
                        })
                        .ToList(),
                })
                .ToList(),
            CreatedAt = item.CreatedAt,
            UpdatedAt = item.UpdatedAt,
        };
    }
}
