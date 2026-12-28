using Microsoft.EntityFrameworkCore;
using RestaurantPos.Api.Infrastructure.Persistence;
using RestaurantPos.Api.Modules.Menu.Entities;

namespace RestaurantPos.Api.Modules.Menu.Repositories;

public class ModifierRepository(AppDbContext context)
{
    // --- ModifierGroup ---

    public async Task<MenuItemModifierGroup?> GetGroupByIdAsync(long id)
    {
        return await context.MenuItemModifierGroups.FirstOrDefaultAsync(g => g.Id == id);
    }

    public async Task<MenuItemModifierGroup?> GetGroupByIdWithDetailsAsync(
        long id,
        bool asNoTracking = true
    )
    {
        var query = context
            .MenuItemModifierGroups.Include(g => g.MenuItem)
            .Include(g => g.Options.OrderBy(o => o.Id))
                .ThenInclude(o => o.Ingredient)
            .AsSplitQuery();

        if (asNoTracking)
        {
            query = query.AsNoTracking();
        }

        return await query.FirstOrDefaultAsync(g => g.Id == id);
    }

    public async Task<List<MenuItemModifierGroup>> GetGroupsByMenuItemIdAsync(long menuItemId)
    {
        return await context
            .MenuItemModifierGroups.AsNoTracking()
            .Where(g => g.MenuItemId == menuItemId)
            .Include(g => g.MenuItem)
            .Include(g => g.Options.OrderBy(o => o.Id))
                .ThenInclude(o => o.Ingredient)
            .AsSplitQuery()
            .OrderByDescending(g => g.IsRequired)
            .ThenBy(g => g.Id)
            .ToListAsync();
    }

    public async Task<(List<MenuItemModifierGroup> Data, long TotalItems)> GetPagedGroupsAsync(
        int page,
        int size,
        string? name,
        long? menuItemId,
        bool? isRequired
    )
    {
        var query = context
            .MenuItemModifierGroups.AsNoTracking()
            .Include(g => g.MenuItem)
            .Include(g => g.Options.OrderBy(o => o.Id))
                .ThenInclude(o => o.Ingredient)
            .AsSplitQuery()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(name))
        {
            var trimmedName = name.Trim();
            query = query.Where(g => EF.Functions.ILike(g.Name, $"%{trimmedName}%"));
        }

        if (menuItemId.HasValue)
        {
            query = query.Where(g => g.MenuItemId == menuItemId.Value);
        }

        if (isRequired.HasValue)
        {
            query = query.Where(g => g.IsRequired == isRequired.Value);
        }

        var totalItems = await query.LongCountAsync();

        var data = await query
            .OrderBy(g => g.MenuItemId)
            .ThenByDescending(g => g.IsRequired)
            .ThenBy(g => g.Id)
            .Skip((page - 1) * size)
            .Take(size)
            .ToListAsync();

        return (data, totalItems);
    }

    public async Task<bool> ExistsGroupNameAsync(
        long menuItemId,
        string name,
        long? excludeId = null
    )
    {
        var query = context.MenuItemModifierGroups.Where(g =>
            g.MenuItemId == menuItemId && g.Name.ToLower() == name.ToLower()
        );

        if (excludeId.HasValue)
        {
            query = query.Where(g => g.Id != excludeId.Value);
        }

        return await query.AnyAsync();
    }

    public async Task<bool> HasOrdersInGroupAsync(long groupId)
    {
        return await context.ModifierOptions.AnyAsync(o =>
            o.ModifierGroupId == groupId && o.OrderItemModifiers.Any()
        );
    }

    public void AddGroup(MenuItemModifierGroup group)
    {
        context.MenuItemModifierGroups.Add(group);
    }

    public void UpdateGroup(MenuItemModifierGroup group)
    {
        context.MenuItemModifierGroups.Update(group);
    }

    public void RemoveGroup(MenuItemModifierGroup group)
    {
        context.MenuItemModifierGroups.Remove(group);
    }

    // --- ModifierOption ---

    public async Task<ModifierOption?> GetOptionByIdAsync(long id)
    {
        return await context.ModifierOptions.FirstOrDefaultAsync(o => o.Id == id);
    }

    public async Task<ModifierOption?> GetOptionByIdWithDetailsAsync(long id)
    {
        return await context
            .ModifierOptions.AsNoTracking()
            .Include(o => o.Ingredient)
            .FirstOrDefaultAsync(o => o.Id == id);
    }

    public async Task<bool> ExistsOptionNameAsync(
        long modifierGroupId,
        string name,
        long? excludeId = null
    )
    {
        var query = context.ModifierOptions.Where(o =>
            o.ModifierGroupId == modifierGroupId && o.Name.ToLower() == name.ToLower()
        );

        if (excludeId.HasValue)
        {
            query = query.Where(o => o.Id != excludeId.Value);
        }

        return await query.AnyAsync();
    }

    public async Task<bool> IsOptionInUseAsync(long optionId)
    {
        return await context.ModifierOptions.AnyAsync(o =>
            o.Id == optionId && o.OrderItemModifiers.Any()
        );
    }

    public async Task<bool> IngredientExistsAsync(long ingredientId)
    {
        return await context.Ingredients.AnyAsync(i => i.Id == ingredientId);
    }

    public void AddOption(ModifierOption option)
    {
        context.ModifierOptions.Add(option);
    }

    public void UpdateOption(ModifierOption option)
    {
        context.ModifierOptions.Update(option);
    }

    public void RemoveOption(ModifierOption option)
    {
        context.ModifierOptions.Remove(option);
    }

    public async Task SaveChangesAsync()
    {
        await context.SaveChangesAsync();
    }
}
