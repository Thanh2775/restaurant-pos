using RestaurantPos.Api.Modules.Roles.DTOs;
using RestaurantPos.Api.Modules.Roles.Entities;
using RestaurantPos.Api.Modules.Roles.Exceptions;
using RestaurantPos.Api.Modules.Roles.Repositories;
using RestaurantPos.Api.Shared.DTOs;
using RestaurantPos.Api.Shared.Exceptions;

namespace RestaurantPos.Api.Modules.Roles.Services;

public class RoleService(RoleRepository repository)
{
    public async Task<RoleResponse> CreateAsync(RoleRequest request)
    {
        var code = await ValidateCodeAsync(request.Code);

        var role = new Role
        {
            Code = code,
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
        };

        repository.Add(role);
        await repository.SaveChangesAsync();

        return MapToResponse(role);
    }

    public async Task<RoleResponse> UpdateAsync(long id, RoleRequest request)
    {
        var role = await repository.GetByIdAsync(id);

        if (role is null)
        {
            throw new AppException(RoleErrorCodes.ROLE_NOT_FOUND);
        }

        var code = await ValidateCodeAsync(request.Code, id);

        role.Code = code;
        role.Name = request.Name.Trim();
        role.Description = request.Description?.Trim();

        await repository.SaveChangesAsync();

        return MapToResponse(role);
    }

    public async Task<PaginatedResponse<RoleResponse>> GetPagedAsync(RoleSearchRequest request)
    {
        var (data, totalItems) = await repository.GetPagedAsync(
            request.Page,
            request.Size,
            request.Code
        );

        return new PaginatedResponse<RoleResponse>
        {
            Data = data.Select(MapToResponse).ToList(),
            Page = request.Page,
            Size = request.Size,
            TotalItems = totalItems,
            TotalPages = (int)Math.Ceiling((double)totalItems / request.Size),
        };
    }

    private static RoleResponse MapToResponse(Role role)
    {
        return new RoleResponse
        {
            Id = role.Id,
            Code = role.Code,
            Name = role.Name,
            Description = role.Description,
        };
    }

    private async Task<string> ValidateCodeAsync(string code, long? excludeId = null)
    {
        var normalizedCode = code.Trim().ToUpperInvariant();

        if (await repository.ExistsByCodeAsync(normalizedCode, excludeId))
        {
            throw new AppException(RoleErrorCodes.CODE_ALREADY_EXISTS);
        }

        return normalizedCode;
    }
}
