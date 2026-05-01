namespace RideSharingApi.Models;

public class Review
{
    public int Id { get; set; }
    public int ReviewerId { get; set; }
    public User Reviewer { get; set; } = null!;
    public int ReviewedUserId { get; set; }
    public User ReviewedUser { get; set; } = null!;
    public int? RideId { get; set; }
    public Ride? Ride { get; set; }
    public int? VehicleId { get; set; }
    public Vehicle? Vehicle { get; set; }
    public int Rating { get; set; }
    public string Comment { get; set; } = string.Empty;
    public DateTime Date { get; set; }
}
