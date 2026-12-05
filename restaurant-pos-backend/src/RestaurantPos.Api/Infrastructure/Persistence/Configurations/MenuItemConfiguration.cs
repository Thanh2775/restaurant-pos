using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Menu.Entities;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class MenuItemConfiguration : IEntityTypeConfiguration<MenuItem>
{
    public void Configure(EntityTypeBuilder<MenuItem> builder)
    {
        builder.HasIndex(mi => mi.ItemCode).IsUnique();

        builder.Property(mi => mi.IsAvailable).HasDefaultValue(true);

        builder.Property(mi => mi.DisplayOrder).HasDefaultValue(0);

        builder.Property(mi => mi.KitchenStation).HasConversion<string>().HasMaxLength(30);

        builder.Property(mi => mi.CreatedAt).HasDefaultValueSql("NOW()");

        builder.Property(mi => mi.UpdatedAt).HasDefaultValueSql("NOW()");
    }
}
