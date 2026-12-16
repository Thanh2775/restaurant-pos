using Microsoft.EntityFrameworkCore;
using RestaurantPos.Api.Infrastructure.Persistence;
using RestaurantPos.Api.Modules.Menu.Entities;

namespace RestaurantPos.Api.Modules.Menu.Repositories;

public class CategoryRepository(AppDbContext context)
{
    public async Task<MenuCategory?> GetByIdAsync(long id)
    {
        return await context.MenuCategories.FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<bool> ExistsByNameAsync(string name, long? excludeId = null)
    {
        var query = context.MenuCategories.AsQueryable();

        query = query.Where(c => c.Name.ToLower() == name.ToLower());

        if (excludeId.HasValue)
        {
            query = query.Where(c => c.Id != excludeId.Value);
        }

        return await query.AnyAsync();
    }

    public async Task<(List<MenuCategory> Data, long TotalItems)> GetPagedAsync(
        int page,
        int size,
        string? name,
        bool? isActive
    )
    {
        var query = context.MenuCategories.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(name))
        {
            var trimmedName = name.Trim();

            query = query.Where(c => EF.Functions.ILike(c.Name, $"%{trimmedName}%"));
        }

        if (isActive.HasValue)
        {
            query = query.Where(c => c.IsActive == isActive.Value);
        }

        var totalItems = await query.LongCountAsync();

        var data = await query
            .OrderBy(c => c.DisplayOrder)
            .ThenBy(c => c.Id)
            .Skip((page - 1) * size)
            .Take(size)
            .ToListAsync();

        return (data, totalItems);
    }

    public async Task<bool> HasMenuItemsAsync(long categoryId)
    {
        return await context.MenuItems.AnyAsync(m => m.CategoryId == categoryId);
    }

    public void Remove(MenuCategory category)
    {
        context.MenuCategories.Remove(category);
    }

    public void Add(MenuCategory category)
    {
        context.MenuCategories.Add(category);
    }

    public void Update(MenuCategory category)
    {
        context.MenuCategories.Update(category);
    }

    public async Task SaveChangesAsync()
    {
        await context.SaveChangesAsync();
    }
}
