using System.ComponentModel.DataAnnotations;

namespace RideSharingApi.DTOs;

public class UserProfileDto
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public decimal Rating { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool IsSuspended { get; set; }
}

public class UpdateProfileRequest
{
    [Required] public string FirstName { get; set; } = string.Empty;
    [Required] public string LastName { get; set; } = string.Empty;
    [Required] public string Phone { get; set; } = string.Empty;
}

public class AdminUserDto : UserProfileDto
{
    public bool IsDeleted { get; set; }
}
