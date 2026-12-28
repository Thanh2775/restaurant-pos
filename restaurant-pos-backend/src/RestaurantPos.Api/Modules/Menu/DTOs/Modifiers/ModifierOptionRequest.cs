using System.ComponentModel.DataAnnotations;

namespace RestaurantPos.Api.Modules.Menu.DTOs.Modifiers;

public class ModifierOptionRequest
{
    [Required]
    [StringLength(120, MinimumLength = 1)]
    public string Name { get; set; } = string.Empty;

    [Range(typeof(decimal), "0", "999999999")]
    public decimal AdditionalPrice { get; set; }

    // Để null nếu chưa gắn với module Kho
    public long? IngredientId { get; set; }
    public decimal? IngredientQuantityDelta { get; set; }
}
