using Microsoft.EntityFrameworkCore;
using RestaurantPos.Api.Infrastructure.Persistence;
using RestaurantPos.Api.Modules.Roles.Entities;

namespace RestaurantPos.Api.Modules.Roles.Repositories;

public class RoleRepository(AppDbContext dbContext)
{
    public Task<bool> ExistsByCodeAsync(string code, long? excludeId = null)
    {
        var query = dbContext.Roles.Where(role => role.Code == code);

        if (excludeId.HasValue)
        {
            query = query.Where(role => role.Id != excludeId.Value);
        }

        return query.AnyAsync();
    }

    public Task<Role?> GetByCodeAsync(string code)
    {
        return dbContext.Roles.FirstOrDefaultAsync(role => role.Code == code);
    }

    public Task<Role?> GetByIdAsync(long id)
    {
        return dbContext.Roles.FirstOrDefaultAsync(role => role.Id == id);
    }

    public Task<List<Role>> GetByIdsAsync(List<long> ids)
    {
        return dbContext.Roles.Where(role => ids.Contains(role.Id)).ToListAsync();
    }

    public void Add(Role role)
    {
        dbContext.Roles.Add(role);
    }

    public Task SaveChangesAsync()
    {
        return dbContext.SaveChangesAsync();
    }

    public async Task<(List<Role> Data, int TotalItems)> GetPagedAsync(
        int page,
        int size,
        string? code
    )
    {
        var query = dbContext.Roles.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(code))
        {
            query = query.Where(role => EF.Functions.ILike(role.Code, $"%{code.Trim()}%"));
        }

        var totalItems = await query.CountAsync();

        var data = await query
            .OrderByDescending(role => role.Id)
            .Skip((page - 1) * size)
            .Take(size)
            .ToListAsync();

        return (data, totalItems);
    }
}
