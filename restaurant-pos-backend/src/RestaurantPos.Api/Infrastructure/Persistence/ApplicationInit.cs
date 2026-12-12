using Microsoft.Extensions.Options;
using RestaurantPos.Api.Modules.Users.Entities;
using RestaurantPos.Api.Modules.Users.Enum;
using RestaurantPos.Api.Modules.Users.Repositories;
using RestaurantPos.Api.Shared.Settings;

namespace RestaurantPos.Api.Infrastructure.Persistence;

public class ApplicationInit
{
    private readonly UserRepository _userRepository;
    private readonly AdminSettings _adminSettings;

    public ApplicationInit(UserRepository userRepository, IOptions<AdminSettings> adminSettings)
    {
        _userRepository = userRepository;
        _adminSettings = adminSettings.Value;
    }

    public async Task SeedAdminAsync()
    {
        var existingAdmin = await _userRepository.GetByEmailWithRolesStatusAsync(
            _adminSettings.Email
        );

        if (existingAdmin != null)
        {
            return;
        }

        var admin = new User
        {
            Email = _adminSettings.Email,
            FullName = "System Administrator",
            Status = StaffStatus.ACTIVE,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
        };

        admin.PasswordHash = BCrypt.Net.BCrypt.HashPassword(
            _adminSettings.Password,
            workFactor: 12
        );

        _userRepository.Add(admin);
        await _userRepository.SaveChangesAsync();
    }
}
