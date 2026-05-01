namespace RideSharingApi.Models;

public class Ride
{
    public int Id { get; set; }
    public int DriverId { get; set; }
    public User Driver { get; set; } = null!;
    public string Departure { get; set; } = string.Empty;
    public string Destination { get; set; } = string.Empty;
    public DateTime DateTime { get; set; }
    public int AvailableSeats { get; set; }
    public decimal Price { get; set; }
    public RideStatus Status { get; set; }

    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
