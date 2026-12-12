using Microsoft.EntityFrameworkCore;
using RestaurantPos.Api.Infrastructure.Persistence;
using RestaurantPos.Api.Modules.Users.DTOs;
using RestaurantPos.Api.Modules.Users.Entities;
using RestaurantPos.Api.Modules.Users.Enum;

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
        return await _context.Users.FirstOrDefaultAsync(u => u.Id == id && !u.IsDeleted);
    }

    public async Task<User?> GetByIdWithRolesAsync(long id)
    {
        return await _context
            .Users.Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.Id == id && !u.IsDeleted);
    }

    // Dùng cho login: chỉ lấy tài khoản chưa bị xóa và đang ACTIVE
    public async Task<User?> GetByEmailWithRolesStatusAsync(string email)
    {
        return await _context
            .Users.Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u =>
                u.Email == email && !u.IsDeleted && u.Status == StaffStatus.ACTIVE
            );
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
        var query = _context.Users.AsNoTracking().Where(u => !u.IsDeleted);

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

        if (!string.IsNullOrWhiteSpace(request.RoleCode))
        {
            var roleCode = request.RoleCode.Trim().ToUpper();
            query = query.Where(u => u.UserRoles.Any(ur => ur.Role.Code == roleCode));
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

    // thong ke user stat
    // Thống kê số lượng người dùng
    public async Task<UserStatsResponse> GetStatsAsync()
    {
        var stats = await _context
            .Users.AsNoTracking()
            .Select(u => new
            {
                u.IsDeleted,
                // Có ít nhất 1 role khác CUSTOMER => nhân viên / tài khoản nội bộ hệ thống
                IsSystemStaff = u.UserRoles.Any(ur => ur.Role.Code != "CUSTOMER"),
                // Chỉ mang role CUSTOMER => khách hàng
                IsCustomerOnly = u.UserRoles.Any(ur => ur.Role.Code == "CUSTOMER")
                    && !u.UserRoles.Any(ur => ur.Role.Code != "CUSTOMER"),
            })
            .GroupBy(_ => 1)
            .Select(g => new UserStatsResponse
            {
                TotalUsers = g.LongCount(x => !x.IsDeleted),
                DeletedUsers = g.LongCount(x => x.IsDeleted),
                CustomerUsers = g.LongCount(x => !x.IsDeleted && x.IsCustomerOnly),
                StaffUsers = g.LongCount(x => !x.IsDeleted && x.IsSystemStaff),
            })
            .FirstOrDefaultAsync();

        return stats ?? new UserStatsResponse();
    }
}
