namespace RestaurantPos.Api.Modules.Menu.DTOs.Modifiers;

public class ModifierGroupResponse
{
    public long Id { get; set; }
    public long MenuItemId { get; set; }
    public string MenuItemName { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsRequired { get; set; }
    public int MinSelect { get; set; }
    public int MaxSelect { get; set; }
    public List<ModifierOptionResponse> Options { get; set; } = [];
}
