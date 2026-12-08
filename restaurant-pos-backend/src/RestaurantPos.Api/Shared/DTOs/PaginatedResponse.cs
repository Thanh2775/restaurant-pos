namespace RestaurantPos.Api.Shared.DTOs;

public class PaginatedResponse<T>
{
    public List<T> Data { get; set; } = [];

    public int Page { get; set; }

    public int Size { get; set; }

    public long TotalItems { get; set; }

    public int TotalPages { get; set; }
}
