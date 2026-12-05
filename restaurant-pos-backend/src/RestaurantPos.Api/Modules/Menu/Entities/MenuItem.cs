using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using RestaurantPos.Api.Modules.Inventory.Entities;
using RestaurantPos.Api.Modules.Orders.Entities;
using RestaurantPos.Api.Shared.Enums;

namespace RestaurantPos.Api.Modules.Menu.Entities;

[Table("menu_items")]
public class MenuItem
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public long CategoryId { get; set; }

    public KitchenStationType KitchenStation { get; set; }

    [Required]
    [MaxLength(50)]
    public string ItemCode { get; set; } = string.Empty;

    [Required]
    [MaxLength(180)]
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    [MaxLength(500)]
    public string? ImageUrl { get; set; }

    [Column(TypeName = "numeric(12,2)")]
    public decimal BasePrice { get; set; }

    public bool IsAvailable { get; set; } = true;

    public int DisplayOrder { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    [ForeignKey(nameof(CategoryId))]
    public MenuCategory Category { get; set; } = null!;

    public ICollection<MenuItemModifierGroup> ModifierGroups { get; set; } =
        new List<MenuItemModifierGroup>();

    public ICollection<MenuItemIngredient> Ingredients { get; set; } =
        new List<MenuItemIngredient>();

    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}
