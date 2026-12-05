using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Inventory.Entities;
using RestaurantPos.Api.Modules.Orders.Entities;

namespace RestaurantPos.Api.Modules.Menu.Entities;

[Table("modifier_options")]
public class ModifierOption
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public long ModifierGroupId { get; set; }

    [Required]
    [MaxLength(120)]
    public string Name { get; set; } = string.Empty;

    [Column(TypeName = "numeric(12,2)")]
    public decimal AdditionalPrice { get; set; }

    public bool IsAvailable { get; set; } = true;

    public int DisplayOrder { get; set; }

    public long? IngredientId { get; set; }

    [Column(TypeName = "numeric(14,3)")]
    public decimal? IngredientQuantityDelta { get; set; }

    [ForeignKey(nameof(ModifierGroupId))]
    public MenuItemModifierGroup ModifierGroup { get; set; } = null!;

    [ForeignKey(nameof(IngredientId))]
    public Ingredient? Ingredient { get; set; }

    public ICollection<OrderItemModifier> OrderItemModifiers { get; set; } =
        new List<OrderItemModifier>();
}
