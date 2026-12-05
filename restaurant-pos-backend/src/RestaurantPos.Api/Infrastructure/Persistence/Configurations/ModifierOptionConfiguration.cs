using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RestaurantPos.Api.Modules.Menu.Entities;

namespace RestaurantPos.Api.Infrastructure.Persistence.Configurations;

public class ModifierOptionConfiguration : IEntityTypeConfiguration<ModifierOption>
{
    public void Configure(EntityTypeBuilder<ModifierOption> builder)
    {
        builder.Property(mo => mo.AdditionalPrice).HasDefaultValue(0m);

        builder.Property(mo => mo.IsAvailable).HasDefaultValue(true);

        builder.Property(mo => mo.DisplayOrder).HasDefaultValue(0);
    }
}
