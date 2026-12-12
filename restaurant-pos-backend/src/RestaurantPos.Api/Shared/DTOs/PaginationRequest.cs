using System.ComponentModel.DataAnnotations;

namespace RestaurantPos.Api.Shared.DTOs;

public abstract class PaginationRequest
{
    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int Size { get; set; } = 10;
}
