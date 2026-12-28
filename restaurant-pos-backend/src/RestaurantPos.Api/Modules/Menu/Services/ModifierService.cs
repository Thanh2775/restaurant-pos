using RestaurantPos.Api.Modules.Menu.DTOs.Modifiers;
using RestaurantPos.Api.Modules.Menu.Entities;
using RestaurantPos.Api.Modules.Menu.Exceptions;
using RestaurantPos.Api.Modules.Menu.Repositories;
using RestaurantPos.Api.Shared.DTOs;
using RestaurantPos.Api.Shared.Exceptions;

namespace RestaurantPos.Api.Modules.Menu.Services;

public class ModifierService(
    ModifierRepository modifierRepository,
    MenuItemRepository menuItemRepository
)
{
    public async Task<PaginatedResponse<ModifierGroupResponse>> GetPagedGroupsAsync(
        ModifierGroupSearchRequest request
    )
    {
        var (data, totalItems) = await modifierRepository.GetPagedGroupsAsync(
            request.Page,
            request.Size,
            request.Name,
            request.MenuItemId,
            request.IsRequired
        );

        return new PaginatedResponse<ModifierGroupResponse>
        {
            Data = data.Select(MapGroupToResponse).ToList(),
            Page = request.Page,
            Size = request.Size,
            TotalItems = totalItems,
            TotalPages = (int)Math.Ceiling((double)totalItems / request.Size),
        };
    }

    public async Task<List<ModifierGroupResponse>> GetGroupsByMenuItemIdAsync(long menuItemId)
    {
        _ = await menuItemRepository.GetByIdAsync(menuItemId)
            ?? throw new AppException(MenuErrorCodes.MENU_ITEM_NOT_FOUND);

        var groups = await modifierRepository.GetGroupsByMenuItemIdAsync(menuItemId);
        return groups.Select(MapGroupToResponse).ToList();
    }

    public async Task<ModifierGroupResponse> GetGroupByIdAsync(long id)
    {
        var group = await modifierRepository.GetGroupByIdWithDetailsAsync(id)
            ?? throw new AppException(MenuErrorCodes.MODIFIER_GROUP_NOT_FOUND);

        return MapGroupToResponse(group);
    }

    public async Task<ModifierGroupResponse> CreateGroupAsync(CreateModifierGroupRequest request)
    {
        var menuItem = await menuItemRepository.GetByIdAsync(request.MenuItemId)
            ?? throw new AppException(MenuErrorCodes.MENU_ITEM_NOT_FOUND);

        var normalizedName = request.Name.Trim();

        ValidateSelectionRules(request.IsRequired, request.MinSelect, request.MaxSelect);

        if (await modifierRepository.ExistsGroupNameAsync(menuItem.Id, normalizedName))
        {
            throw new AppException(MenuErrorCodes.MODIFIER_GROUP_NAME_ALREADY_EXISTS);
        }

        var group = new MenuItemModifierGroup()
        {
            MenuItemId = menuItem.Id,
            MenuItem = menuItem,
            Name = normalizedName,
            IsRequired = request.IsRequired,
            MinSelect = request.MinSelect,
            MaxSelect = request.MaxSelect,
        };

        modifierRepository.AddGroup(group);
        await modifierRepository.SaveChangesAsync();

        return MapGroupToResponse(group);
    }

    public async Task<ModifierGroupResponse> UpdateGroupAsync(
        long id,
        UpdateModifierGroupRequest request
    )
    {
        var group = await modifierRepository.GetGroupByIdWithDetailsAsync(id, asNoTracking: false)
            ?? throw new AppException(MenuErrorCodes.MODIFIER_GROUP_NOT_FOUND);

        var normalizedName = request.Name.Trim();

        ValidateSelectionRules(request.IsRequired, request.MinSelect, request.MaxSelect);

        if (
            await modifierRepository.ExistsGroupNameAsync(
                group.MenuItemId,
                normalizedName,
                excludeId: id
            )
        )
        {
            throw new AppException(MenuErrorCodes.MODIFIER_GROUP_NAME_ALREADY_EXISTS);
        }

        group.Name = normalizedName;
        group.IsRequired = request.IsRequired;
        group.MinSelect = request.MinSelect;
        group.MaxSelect = request.MaxSelect;

        modifierRepository.UpdateGroup(group);
        await modifierRepository.SaveChangesAsync();

        return MapGroupToResponse(group);
    }

    public async Task DeleteGroupAsync(long id)
    {
        var group = await modifierRepository.GetGroupByIdWithDetailsAsync(id, asNoTracking: false)
            ?? throw new AppException(MenuErrorCodes.MODIFIER_GROUP_NOT_FOUND);

        if (await modifierRepository.HasOrdersInGroupAsync(id))
        {
            throw new AppException(MenuErrorCodes.MODIFIER_GROUP_IN_USE);
        }

        if (group.Options.Count > 0)
        {
            throw new AppException(MenuErrorCodes.MODIFIER_GROUP_HAS_OPTIONS);
        }

        modifierRepository.RemoveGroup(group);
        await modifierRepository.SaveChangesAsync();
    }

    // --- ModifierOption ---

    public async Task<ModifierOptionResponse> CreateOptionAsync(
        long groupId,
        ModifierOptionRequest request
    )
    {
        _ = await modifierRepository.GetGroupByIdAsync(groupId)
            ?? throw new AppException(MenuErrorCodes.MODIFIER_GROUP_NOT_FOUND);

        var normalizedName = request.Name.Trim();

        if (await modifierRepository.ExistsOptionNameAsync(groupId, normalizedName))
        {
            throw new AppException(MenuErrorCodes.MODIFIER_OPTION_NAME_ALREADY_EXISTS);
        }

        await ValidateIngredientAsync(request.IngredientId, request.IngredientQuantityDelta);

        var option = new ModifierOption
        {
            ModifierGroupId = groupId,
            Name = normalizedName,
            AdditionalPrice = request.AdditionalPrice,
            IsAvailable = true,
            IngredientId = request.IngredientId,
            IngredientQuantityDelta = request.IngredientQuantityDelta,
        };

        modifierRepository.AddOption(option);
        await modifierRepository.SaveChangesAsync();

        var saved = await modifierRepository.GetOptionByIdWithDetailsAsync(option.Id) ?? option;
        return MapOptionToResponse(saved);
    }

    public async Task<ModifierOptionResponse> UpdateOptionAsync(
        long optionId,
        ModifierOptionRequest request
    )
    {
        var option = await modifierRepository.GetOptionByIdAsync(optionId)
            ?? throw new AppException(MenuErrorCodes.MODIFIER_OPTION_NOT_FOUND);

        var normalizedName = request.Name.Trim();

        if (
            await modifierRepository.ExistsOptionNameAsync(
                option.ModifierGroupId,
                normalizedName,
                excludeId: optionId
            )
        )
        {
            throw new AppException(MenuErrorCodes.MODIFIER_OPTION_NAME_ALREADY_EXISTS);
        }

        await ValidateIngredientAsync(request.IngredientId, request.IngredientQuantityDelta);

        option.Name = normalizedName;
        option.AdditionalPrice = request.AdditionalPrice;
        option.IngredientId = request.IngredientId;
        option.IngredientQuantityDelta = request.IngredientQuantityDelta;

        modifierRepository.UpdateOption(option);
        await modifierRepository.SaveChangesAsync();

        var saved = await modifierRepository.GetOptionByIdWithDetailsAsync(option.Id) ?? option;
        return MapOptionToResponse(saved);
    }

    public async Task<ModifierOptionResponse> UpdateOptionStatusAsync(
        long optionId,
        bool isAvailable
    )
    {
        var option = await modifierRepository.GetOptionByIdAsync(optionId)
            ?? throw new AppException(MenuErrorCodes.MODIFIER_OPTION_NOT_FOUND);

        option.IsAvailable = isAvailable;

        modifierRepository.UpdateOption(option);
        await modifierRepository.SaveChangesAsync();

        var saved = await modifierRepository.GetOptionByIdWithDetailsAsync(option.Id) ?? option;
        return MapOptionToResponse(saved);
    }

    public async Task DeleteOptionAsync(long optionId)
    {
        var option = await modifierRepository.GetOptionByIdAsync(optionId)
            ?? throw new AppException(MenuErrorCodes.MODIFIER_OPTION_NOT_FOUND);

        if (await modifierRepository.IsOptionInUseAsync(optionId))
        {
            throw new AppException(MenuErrorCodes.MODIFIER_OPTION_IN_USE);
        }

        modifierRepository.RemoveOption(option);
        await modifierRepository.SaveChangesAsync();
    }

    // --- Helpers ---

    private static void ValidateSelectionRules(bool isRequired, int minSelect, int maxSelect)
    {
        if (minSelect < 0 || maxSelect < 1 || minSelect > maxSelect)
        {
            throw new AppException(MenuErrorCodes.MODIFIER_GROUP_INVALID_SELECTION);
        }

        if (isRequired && minSelect < 1)
        {
            throw new AppException(MenuErrorCodes.MODIFIER_GROUP_INVALID_SELECTION);
        }

        if (!isRequired && minSelect > 0)
        {
            throw new AppException(MenuErrorCodes.MODIFIER_GROUP_INVALID_SELECTION);
        }
    }

    private async Task ValidateIngredientAsync(long? ingredientId, decimal? delta)
    {
        if (ingredientId.HasValue != delta.HasValue)
        {
            throw new AppException(MenuErrorCodes.MODIFIER_OPTION_INVALID_INGREDIENT_DELTA);
        }

        if (ingredientId.HasValue)
        {
            if (delta == 0)
            {
                throw new AppException(MenuErrorCodes.MODIFIER_OPTION_INVALID_INGREDIENT_DELTA);
            }

            if (!await modifierRepository.IngredientExistsAsync(ingredientId.Value))
            {
                throw new AppException(MenuErrorCodes.INGREDIENT_NOT_FOUND);
            }
        }
    }

    private static ModifierGroupResponse MapGroupToResponse(MenuItemModifierGroup group)
    {
        return new ModifierGroupResponse
        {
            Id = group.Id,
            MenuItemId = group.MenuItemId,
            MenuItemName = group.MenuItem?.Name ?? string.Empty,
            Name = group.Name,
            IsRequired = group.IsRequired,
            MinSelect = group.MinSelect,
            MaxSelect = group.MaxSelect,
            Options = group.Options.Select(MapOptionToResponse).ToList(),
        };
    }

    private static ModifierOptionResponse MapOptionToResponse(ModifierOption option)
    {
        return new ModifierOptionResponse
        {
            Id = option.Id,
            ModifierGroupId = option.ModifierGroupId,
            Name = option.Name,
            AdditionalPrice = option.AdditionalPrice,
            IsAvailable = option.IsAvailable,
            IngredientId = option.IngredientId,
            IngredientName = option.Ingredient?.Name,
            IngredientQuantityDelta = option.IngredientQuantityDelta,
        };
    }
}
