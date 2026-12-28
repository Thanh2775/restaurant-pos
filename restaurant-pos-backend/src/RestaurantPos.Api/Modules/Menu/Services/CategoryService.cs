using RestaurantPos.Api.Modules.Menu.DTOs.Categories;
using RestaurantPos.Api.Modules.Menu.Entities;
using RestaurantPos.Api.Modules.Menu.Exceptions;
using RestaurantPos.Api.Modules.Menu.Repositories;
using RestaurantPos.Api.Shared.DTOs;
using RestaurantPos.Api.Shared.Exceptions;

namespace RestaurantPos.Api.Modules.Menu.Services;

public class CategoryService(CategoryRepository categoryRepository)
{
    public async Task<PaginatedResponse<CategoryResponse>> GetPagedAsync(
        CategorySearchRequest request
    )
    {
        var (data, totalItems) = await categoryRepository.GetPagedAsync(
            request.Page,
            request.Size,
            request.Name,
            request.IsActive
        );

        return new PaginatedResponse<CategoryResponse>
        {
            Data = data.Select(MapToResponse).ToList(),
            Page = request.Page,
            Size = request.Size,
            TotalItems = totalItems,
            TotalPages = (int)Math.Ceiling((double)totalItems / request.Size),
        };
    }

    public async Task<CategoryResponse> GetByIdAsync(long id)
    {
        var category = await categoryRepository.GetByIdAsync(id)
            ?? throw new AppException(MenuErrorCodes.CATEGORY_NOT_FOUND);

        return MapToResponse(category);
    }

    public async Task<CategoryResponse> CreateAsync(CategoryRequest request)
    {
        var normalizedName = request.Name.Trim();

        if (await categoryRepository.ExistsByNameAsync(normalizedName))
        {
            throw new AppException(MenuErrorCodes.CATEGORY_NAME_ALREADY_EXISTS);
        }

        var category = new MenuCategory
        {
            Name = normalizedName,
            Description = request.Description?.Trim(),
            DisplayOrder = request.DisplayOrder,
            IsActive = true,
        };

        categoryRepository.Add(category);
        await categoryRepository.SaveChangesAsync();

        return MapToResponse(category);
    }

    public async Task<CategoryResponse> UpdateAsync(long id, CategoryRequest request)
    {
        var category = await categoryRepository.GetByIdAsync(id)
            ?? throw new AppException(MenuErrorCodes.CATEGORY_NOT_FOUND);

        var normalizedName = request.Name.Trim();

        if (await categoryRepository.ExistsByNameAsync(normalizedName, excludeId: id))
        {
            throw new AppException(MenuErrorCodes.CATEGORY_NAME_ALREADY_EXISTS);
        }

        category.Name = normalizedName;
        category.Description = request.Description?.Trim();
        category.DisplayOrder = request.DisplayOrder;

        categoryRepository.Update(category);
        await categoryRepository.SaveChangesAsync();

        return MapToResponse(category);
    }

    public async Task<CategoryResponse> UpdateStatusAsync(
        long id,
        UpdateCategoryStatusRequest request
    )
    {
        var category = await categoryRepository.GetByIdAsync(id)
            ?? throw new AppException(MenuErrorCodes.CATEGORY_NOT_FOUND);

        category.IsActive = request.IsActive;

        categoryRepository.Update(category);
        await categoryRepository.SaveChangesAsync();

        return MapToResponse(category);
    }

    public async Task DeleteAsync(long id)
    {
        var category = await categoryRepository.GetByIdAsync(id)
            ?? throw new AppException(MenuErrorCodes.CATEGORY_NOT_FOUND);

        if (await categoryRepository.HasMenuItemsAsync(id))
        {
            throw new AppException(MenuErrorCodes.CATEGORY_HAS_MENU_ITEMS);
        }

        categoryRepository.Remove(category);
        await categoryRepository.SaveChangesAsync();
    }

    private static CategoryResponse MapToResponse(MenuCategory category)
    {
        return new CategoryResponse
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            DisplayOrder = category.DisplayOrder,
            IsActive = category.IsActive,
            // Bổ sung CreatedAt / UpdatedAt nếu MenuCategory có 2 field này
        };
    }
}
