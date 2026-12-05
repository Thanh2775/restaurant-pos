using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace RestaurantPos.Api.Modules.Menu.Entities;

[Table("menu_item_modifier_groups")]
public class MenuItemModifierGroup
{
    [Key]
    [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
    public long Id { get; set; }

    public long MenuItemId { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    public bool IsRequired { get; set; }

    public int MinSelect { get; set; }

    public int MaxSelect { get; set; } = 1;

    public int DisplayOrder { get; set; }

    [ForeignKey(nameof(MenuItemId))]
    public MenuItem MenuItem { get; set; } = null!;

    public ICollection<ModifierOption> Options { get; set; } = new List<ModifierOption>();
}
