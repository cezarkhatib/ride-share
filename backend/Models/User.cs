namespace RideSharingApi.Models;

/// <summary>Application user with a single role selected at registration.</summary>
public class User
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public UserRole Role { get; set; }
    /// <summary>Average rating (1–5), updated when reviews are added.</summary>
    public decimal Rating { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool IsSuspended { get; set; }
    /// <summary>Soft-delete for admin removal.</summary>
    public bool IsDeleted { get; set; }

    public ICollection<Ride> Rides { get; set; } = new List<Ride>();
    public ICollection<Vehicle> Vehicles { get; set; } = new List<Vehicle>();
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
