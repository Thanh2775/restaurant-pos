using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Menu.Entities;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class MenuCategoryConfiguration : IEntityTypeConfiguration<MenuCategory>
{
    public void Configure(EntityTypeBuilder<MenuCategory> builder)
    {
        builder.HasIndex(mc => mc.Name).IsUnique();

        builder.Property(mc => mc.DisplayOrder).HasDefaultValue(0);

        builder.Property(mc => mc.IsActive).HasDefaultValue(true);
    }
}
