using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Inventory.Entities;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class IngredientConfiguration : IEntityTypeConfiguration<Ingredient>
{
    public void Configure(EntityTypeBuilder<Ingredient> builder)
    {
        builder.HasIndex(i => i.IngredientCode).IsUnique();

        builder.Property(i => i.IsActive).HasDefaultValue(true);

        builder.Property(i => i.CreatedAt).HasDefaultValueSql("NOW()");
    }
}
