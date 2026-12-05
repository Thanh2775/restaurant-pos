using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Menu.Entities;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class MenuItemModifierGroupConfiguration : IEntityTypeConfiguration<MenuItemModifierGroup>
{
    public void Configure(EntityTypeBuilder<MenuItemModifierGroup> builder)
    {
        builder.Property(mg => mg.IsRequired).HasDefaultValue(false);

        builder.Property(mg => mg.MinSelect).HasDefaultValue(0);

        builder.Property(mg => mg.MaxSelect).HasDefaultValue(1);

        builder.Property(mg => mg.DisplayOrder).HasDefaultValue(0);
    }
}
