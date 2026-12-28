namespace RestaurantPos.Api.Modules.Menu.DTOs.Modifiers;

public class ModifierOptionResponse
{
    public long Id { get; set; }
    public long ModifierGroupId { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal AdditionalPrice { get; set; }
    public bool IsAvailable { get; set; }
    public long? IngredientId { get; set; }
    public string? IngredientName { get; set; }
    public decimal? IngredientQuantityDelta { get; set; }
}
