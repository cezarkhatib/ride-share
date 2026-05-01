using System.ComponentModel.DataAnnotations;

namespace RideSharingApi.DTOs;

public class CreateReviewRequest
{
    [Required] public int ReviewedUserId { get; set; }
    public int? RideId { get; set; }
    public int? VehicleId { get; set; }
    [Range(1, 5)] public int Rating { get; set; }
    [Required] public string Comment { get; set; } = string.Empty;
}

public class ReviewDto
{
    public int Id { get; set; }
    public int ReviewerId { get; set; }
    public string ReviewerName { get; set; } = string.Empty;
    public int ReviewedUserId { get; set; }
    public int? RideId { get; set; }
    public int? VehicleId { get; set; }
    public int Rating { get; set; }
    public string Comment { get; set; } = string.Empty;
    public DateTime Date { get; set; }
}
