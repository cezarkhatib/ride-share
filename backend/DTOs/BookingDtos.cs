using System.ComponentModel.DataAnnotations;

namespace RideSharingApi.DTOs;

public class BookRideRequest
{
    [Required] public int RideId { get; set; }
    [Range(1, int.MaxValue)] public int NumberOfSeats { get; set; }
}

public class RentVehicleRequest
{
    [Required] public int VehicleId { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
}

public class BookingDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public int? RideId { get; set; }
    public int? VehicleId { get; set; }
    public string BookingType { get; set; } = string.Empty;
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public int? NumberOfSeats { get; set; }
    public string Status { get; set; } = string.Empty;
    public decimal TotalPrice { get; set; }
    public DateTime CreatedAt { get; set; }
    /// <summary>Ride/vehicle summary for UI.</summary>
    public string? RouteOrVehicle { get; set; }
    public bool HasPaid { get; set; }
}
