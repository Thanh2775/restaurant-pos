using RestaurantPos.Api.Modules.Users.DTOs;
using RestaurantPos.Api.Modules.Users.Entities;
using RestaurantPos.Api.Modules.Users.Repositories;
using RestaurantPos.Api.Shared.DTOs;

namespace RestaurantPos.Api.Modules.Users.Services;

public class UserService
{
    private readonly UserRepository _userRepository;

    public UserService(UserRepository userRepository)
    {
        _userRepository = userRepository;
    }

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

        var (users, totalItems) = await _userRepository.GetPagedAsync(request);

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
        var user = await _userRepository.GetByIdAsync(id);

        if (user == null)
        {
            throw new KeyNotFoundException("User not found.");
        }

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
            CreatedAt = user.CreatedAt,
            UpdatedAt = user.UpdatedAt,
        };
    }
}
