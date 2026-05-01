using System.ComponentModel.DataAnnotations;

namespace RideSharingApi.DTOs;

public class CreateVehicleRequest
{
    [Required] public string Model { get; set; } = string.Empty;
    [Required] public string PlateNumber { get; set; } = string.Empty;
    [Required] public string Location { get; set; } = string.Empty;
    public decimal PricePerDay { get; set; }
    public bool Available { get; set; } = true;
    public string? ImageUrl { get; set; }
}

public class UpdateVehicleRequest
{
    [Required] public string Model { get; set; } = string.Empty;
    [Required] public string PlateNumber { get; set; } = string.Empty;
    [Required] public string Location { get; set; } = string.Empty;
    public decimal PricePerDay { get; set; }
    public bool Available { get; set; }
    public string? ImageUrl { get; set; }
}

public class VehicleDto
{
    public int Id { get; set; }
    public int OwnerId { get; set; }
    public string OwnerName { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string PlateNumber { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public decimal PricePerDay { get; set; }
    public bool Available { get; set; }
    public string? ImageUrl { get; set; }
    public DateTime CreatedAt { get; set; }
}
