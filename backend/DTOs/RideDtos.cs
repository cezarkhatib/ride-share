using System.ComponentModel.DataAnnotations;

namespace RideSharingApi.DTOs;

public class CreateRideRequest
{
    [Required] public string Departure { get; set; } = string.Empty;
    [Required] public string Destination { get; set; } = string.Empty;
    public DateTime DateTime { get; set; }
    [Range(1, int.MaxValue)] public int AvailableSeats { get; set; }
    [Range(0, double.MaxValue)] public decimal Price { get; set; }
}

public class UpdateRideRequest
{
    [Required] public string Departure { get; set; } = string.Empty;
    [Required] public string Destination { get; set; } = string.Empty;
    public DateTime DateTime { get; set; }
    [Range(1, int.MaxValue)] public int AvailableSeats { get; set; }
    [Range(0, double.MaxValue)] public decimal Price { get; set; }
}

public class RideDto
{
    public int Id { get; set; }
    public int DriverId { get; set; }
    public string DriverName { get; set; } = string.Empty;
    public string Departure { get; set; } = string.Empty;
    public string Destination { get; set; } = string.Empty;
    public DateTime DateTime { get; set; }
    public int AvailableSeats { get; set; }
    public decimal Price { get; set; }
    public string Status { get; set; } = string.Empty;
}
