using Microsoft.EntityFrameworkCore;
using RestaurantPos.Api.Infrastructure.Persistence;
using RestaurantPos.Api.Modules.Users.DTOs;
using RestaurantPos.Api.Modules.Users.Entities;

namespace RestaurantPos.Api.Modules.Users.Repositories;

public class UserRepository
{
    private readonly AppDbContext _context;

    public UserRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<User?> GetByIdAsync(long id)
    {
        return await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
    }

    public async Task<User?> GetByIdWithRolesAsync(long id)
    {
        return await _context
            .Users.Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Id == id);
    }

    public async Task<User?> GetByEmailAsync(string email)
    {
        return await _context.Users.FirstOrDefaultAsync(u => u.Email == email);
    }

    public async Task<User?> GetByEmailWithRolesAsync(string email)
    {
        return await _context
            .Users.Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Email == email);
    }

    public async Task<bool> ExistsByEmailAsync(string email)
    {
        return await _context.Users.AnyAsync(u => u.Email == email);
    }

    public void Add(User user)
    {
        _context.Users.Add(user);
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }

    public async Task<(List<User> Data, long TotalItems)> GetPagedAsync(UserRequest request)
    {
        var query = _context.Users.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(request.FullName))
        {
            var fullName = request.FullName.Trim();

            query = query.Where(u => EF.Functions.ILike(u.FullName, $"%{fullName}%"));
        }

        if (!string.IsNullOrWhiteSpace(request.Phone))
        {
            var phone = request.Phone.Trim();

            query = query.Where(u => u.Phone != null && EF.Functions.ILike(u.Phone, $"%{phone}%"));
        }

        if (request.Status.HasValue)
        {
            query = query.Where(u => u.Status == request.Status.Value);
        }

        var totalItems = await query.LongCountAsync();

        var data = await query
            .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
            .OrderBy(u => u.Id)
            .Skip((request.Page - 1) * request.Size)
            .Take(request.Size)
            .ToListAsync();

        return (data, totalItems);
    }
}
