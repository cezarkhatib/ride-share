using System.ComponentModel.DataAnnotations;

namespace RideSharingApi.DTOs;

public class CreateComplaintRequest
{
    public int? BookingId { get; set; }
    [Required] public string Description { get; set; } = string.Empty;
}

public class UpdateComplaintStatusRequest
{
    [Required] public string Status { get; set; } = string.Empty;
}

public class ComplaintDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public int? BookingId { get; set; }
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime Date { get; set; }
}
