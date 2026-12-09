using RestaurantPos.Api.Modules.Roles.Entities;
using RestaurantPos.Api.Modules.Roles.Exceptions;
using RestaurantPos.Api.Modules.Roles.Repositories;
using RestaurantPos.Api.Modules.Users.DTOs;
using RestaurantPos.Api.Modules.Users.Entities;
using RestaurantPos.Api.Modules.Users.Enum;
using RestaurantPos.Api.Modules.Users.Exceptions;
using RestaurantPos.Api.Modules.Users.Repositories;
using RestaurantPos.Api.Shared.DTOs;
using RestaurantPos.Api.Shared.Exceptions;

namespace RestaurantPos.Api.Modules.Users.Services;

public class UserService(UserRepository userRepository, RoleRepository roleRepository)
{
    // Lấy danh sách User có phân trang, tìm kiếm và lọc
    public async Task<PaginatedResponse<UserResponse>> GetUsersAsync(UserRequest request)
    {
        // Validate phân trang
        if (request.Page < 1)
        {
            throw new ArgumentException("Page must be greater than 0.");
        }

        if (request.Size < 1 || request.Size > 100)
        {
            throw new ArgumentException("Size must be between 1 and 100.");
        }

        var (users, totalItems) = await userRepository.GetPagedAsync(request);

        // Map Entity -> Response DTO
        var userResponses = users.Select(MapToUserResponse).ToList();

        return new PaginatedResponse<UserResponse>
        {
            Data = userResponses,
            Page = request.Page,
            Size = request.Size,
            TotalItems = totalItems,
            TotalPages = (int)Math.Ceiling((double)totalItems / request.Size),
        };
    }

    // Lấy chi tiết User theo ID
    public async Task<UserResponse> GetUserByIdAsync(long id)
    {
        var user = await userRepository.GetByIdAsync(id);

        if (user == null)
        {
            throw new KeyNotFoundException("User not found.");
        }

        return MapToUserResponse(user);
    }

    public async Task<UserResponse> CreateUserAsync(CreateUserRequest request)
    {
        var email = request.Email.Trim().ToLowerInvariant();

        if (await userRepository.ExistsByEmailAsync(email))
        {
            throw new AppException(UserErrorCodes.EMAIL_ALREADY_EXISTS);
        }

        var roleIds = request.RoleIds.Distinct().ToList();
        var roles = await roleRepository.GetByIdsAsync(roleIds);

        if (roles.Count != roleIds.Count)
        {
            throw new AppException(RoleErrorCodes.ROLE_NOT_FOUND);
        }

        var now = DateTime.UtcNow;

        var user = new User
        {
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password, workFactor: 12),
            FullName = request.FullName.Trim(),
            Phone = request.Phone?.Trim(),
            Status = StaffStatus.ACTIVE,
            KitchenStation = null,
            CreatedAt = now,
            UpdatedAt = now,
            UserRoles = roles
                .Select(role => new UserRole { Role = role, AssignedAt = now })
                .ToList(),
        };

        userRepository.Add(user);
        await userRepository.SaveChangesAsync();

        return MapToUserResponse(user);
    }

    public async Task<UserResponse> UpdateUserAsync(long id, UpdateUserRequest request)
    {
        var user = await userRepository.GetByIdWithRolesAsync(id);

        if (user is null)
        {
            throw new AppException(UserErrorCodes.USER_NOT_FOUND);
        }

        var roleIds = request.RoleIds.Distinct().ToList();
        var roles = await roleRepository.GetByIdsAsync(roleIds);

        if (roles.Count != roleIds.Count)
        {
            throw new AppException(RoleErrorCodes.ROLE_NOT_FOUND);
        }

        var now = DateTime.UtcNow;

        user.FullName = request.FullName.Trim();
        user.Phone = request.Phone?.Trim();
        user.KitchenStation = request.KitchenStation;
        user.UpdatedAt = now;

        if (request.Status.HasValue)
        {
            user.Status = request.Status.Value;
        }

        // Xóa các quan hệ role cũ
        user.UserRoles.Clear();

        // Gán lại danh sách role mới
        foreach (var role in roles)
        {
            user.UserRoles.Add(
                new UserRole
                {
                    UserId = user.Id,
                    RoleId = role.Id,
                    AssignedAt = now,
                }
            );
        }

        await userRepository.SaveChangesAsync();

        return MapToUserResponse(user);
    }

    // Hàm chuyển Entity thành Response DTO
    private UserResponse MapToUserResponse(User user)
    {
        return new UserResponse
        {
            Id = user.Id,
            Email = user.Email ?? string.Empty,
            FullName = user.FullName,
            Phone = user.Phone,
            Status = user.Status,
            KitchenStation = user.KitchenStation,
            Roles = user.UserRoles.Select(userRole => userRole.Role.Code).ToList(),
            CreatedAt = user.CreatedAt,
            UpdatedAt = user.UpdatedAt,
        };
    }
}
