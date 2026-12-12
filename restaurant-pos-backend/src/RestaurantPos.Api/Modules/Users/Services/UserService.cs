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
        var user = await userRepository.GetByIdWithRolesAsync(id);

        if (user == null)
        {
            throw new AppException(UserErrorCodes.USER_NOT_FOUND);
        }

        return MapToUserResponse(user);
    }

    public async Task<UserResponse> CreateUserAsync(CreateUserRequest request)
    {
        var roleIds = request.RoleIds.Distinct().ToList();
        var roles = await roleRepository.GetByIdsAsync(roleIds);

        if (roles.Count != roleIds.Count)
        {
            throw new AppException(RoleErrorCodes.ROLE_NOT_FOUND);
        }

        var isCustomerOnly =
            roles.Count > 0
            && roles.All(r => r.Code.Equals("CUSTOMER", StringComparison.OrdinalIgnoreCase));

        string? normalizedEmail = null;
        string passwordHash = string.Empty;

        if (!isCustomerOnly)
        {
            if (string.IsNullOrWhiteSpace(request.Email))
            {
                throw new ArgumentException("Email is required for staff or admin accounts.");
            }

            if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 6)
            {
                throw new ArgumentException("Password must be at least 6 characters.");
            }

            normalizedEmail = request.Email.Trim().ToLowerInvariant();

            if (await userRepository.ExistsByEmailAsync(normalizedEmail))
            {
                throw new AppException(UserErrorCodes.EMAIL_ALREADY_EXISTS);
            }

            passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password, workFactor: 12);
        }
        else if (!string.IsNullOrWhiteSpace(request.Email))
        {
            normalizedEmail = request.Email.Trim().ToLowerInvariant();

            if (await userRepository.ExistsByEmailAsync(normalizedEmail))
            {
                throw new AppException(UserErrorCodes.EMAIL_ALREADY_EXISTS);
            }
        }

        var now = DateTime.UtcNow;

        var user = new User
        {
            Email = normalizedEmail,
            PasswordHash = passwordHash,
            FullName = request.FullName.Trim(),
            Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim(),
            Status = isCustomerOnly ? StaffStatus.INACTIVE : StaffStatus.ACTIVE,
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

        var isCustomerOnly =
            roles.Count > 0
            && roles.All(r => r.Code.Equals("CUSTOMER", StringComparison.OrdinalIgnoreCase));

        var now = DateTime.UtcNow;

        user.FullName = request.FullName.Trim();
        user.Phone = string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim();
        user.UpdatedAt = now;

        if (isCustomerOnly)
        {
            user.Status = StaffStatus.INACTIVE;
            user.KitchenStation = null;
        }
        else
        {
            user.KitchenStation = request.KitchenStation;
            if (request.Status.HasValue)
            {
                user.Status = request.Status.Value;
            }
        }

        user.UserRoles.Clear();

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

    public async Task<UserStatsResponse> GetUserStatsAsync()
    {
        return await userRepository.GetStatsAsync();
    }

    public async Task<UserResponse> DeleteUserAsync(long id)
    {
        var user = await userRepository.GetByIdWithRolesAsync(id);

        if (user is null)
        {
            throw new AppException(UserErrorCodes.USER_NOT_FOUND);
        }

        user.IsDeleted = true;
        user.UpdatedAt = DateTime.UtcNow;

        await userRepository.SaveChangesAsync();

        return MapToUserResponse(user);
    }

    public async Task<UserResponse> UpdateUserStatusAsync(long id, StaffStatus status)
    {
        var user = await userRepository.GetByIdWithRolesAsync(id);

        if (user is null)
        {
            throw new AppException(UserErrorCodes.USER_NOT_FOUND);
        }

        var isCustomerOnly =
            user.UserRoles.Count > 0
            && user.UserRoles.All(ur =>
                ur.Role.Code.Equals("CUSTOMER", StringComparison.OrdinalIgnoreCase)
            );

        if (isCustomerOnly)
        {
            throw new AppException(UserErrorCodes.USER_UPDATED_INVALID);
        }

        user.Status = status;
        user.UpdatedAt = DateTime.UtcNow;

        await userRepository.SaveChangesAsync();

        return MapToUserResponse(user);
    }
}
