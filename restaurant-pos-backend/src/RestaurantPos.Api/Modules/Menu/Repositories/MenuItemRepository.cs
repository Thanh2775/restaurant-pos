using Microsoft.EntityFrameworkCore;
using RestaurantPos.Api.Infrastructure.Persistence;
using RestaurantPos.Api.Modules.Menu.Entities;
using RestaurantPos.Api.Shared.Enums;

namespace RestaurantPos.Api.Modules.Menu.Repositories;

public class MenuItemRepository(AppDbContext context)
{
    public async Task<MenuItem?> GetByIdAsync(long id)
    {
        return await context.MenuItems.FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<MenuItem?> GetByIdWithDetailsAsync(long id)
    {
        return await context
            .MenuItems.AsNoTracking()
            .Include(m => m.Category)
            .Include(m => m.ModifierGroups.OrderByDescending(g => g.IsRequired).ThenBy(g => g.Id))
                .ThenInclude(mg => mg.Options.OrderBy(o => o.Id))
                    .ThenInclude(o => o.Ingredient)
            .AsSplitQuery()
            .FirstOrDefaultAsync(m => m.Id == id);
    }

    public async Task<(List<MenuItem> Data, long TotalIems)> GetPagedAsync(
        int page,
        int size,
        string? name,
        bool? isAvailable,
        long? categoryId,
        KitchenStationType? kitchenStation
    )
    {
        var query = context.MenuItems.AsNoTracking().Include(m => m.Category).AsQueryable();

        if (!string.IsNullOrWhiteSpace(name))
        {
            var trimmedName = name.Trim();

            query = query.Where(c => EF.Functions.ILike(c.Name, $"%{trimmedName}%"));
        }

        if (isAvailable.HasValue)
        {
            query = query.Where(m => m.IsAvailable == isAvailable.Value);
        }

        if (categoryId.HasValue)
        {
            query = query.Where(m => m.CategoryId == categoryId.Value);
        }

        if (kitchenStation.HasValue)
        {
            query = query.Where(m => m.KitchenStation == kitchenStation.Value);
        }

        var totalItems = await query.LongCountAsync();

        var data = await query
            .OrderBy(m => m.DisplayOrder)
            .ThenBy(m => m.Name)
            .ThenBy(m => m.Id)
            .Skip((page - 1) * size)
            .Take(size)
            .ToListAsync();

        return (data, totalItems);
    }

    public async Task<MenuItem?> GetByIdWithCategoryAsync(long id)
    {
        return await context
            .MenuItems.Include(m => m.Category)
            .FirstOrDefaultAsync(m => m.Id == id);
    }

    public async Task<bool> ExistsByNameAsync(string name, long? excludeId = null)
    {
        var query = context.MenuItems.Where(m => m.Name.ToLower() == name.ToLower());

        if (excludeId.HasValue)
        {
            query = query.Where(m => m.Id != excludeId.Value);
        }

        return await query.AnyAsync();
    }

    public async Task<bool> IsInUseAsync(long id)
    {
        return await context.MenuItems.AnyAsync(m =>
            m.Id == id && (m.OrderItems.Any() || m.Ingredients.Any())
        );
    }

    public async Task<bool> HasModifierGroupsAsync(long menuItemId)
    {
        return await context.MenuItemModifierGroups.AnyAsync(g => g.MenuItemId == menuItemId);
    }

    public void Remove(MenuItem menuItem)
    {
        context.MenuItems.Remove(menuItem);
    }

    public void Add(MenuItem menuItem)
    {
        context.MenuItems.Add(menuItem);
    }

    public void Update(MenuItem menuItem)
    {
        context.MenuItems.Update(menuItem);
    }

    public async Task SaveChangesAsync()
    {
        await context.SaveChangesAsync();
    }
}
