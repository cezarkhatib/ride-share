using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RideSharingApi.Data;
using RideSharingApi.DTOs;
using RideSharingApi.Models;
using RideSharingApi.Services;

namespace RideSharingApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IJwtService _jwt;

    public UsersController(AppDbContext db, IJwtService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    private async Task<User?> CurrentUserAsync()
    {
        var id = _jwt.GetUserId(User);
        return await _db.Users.FirstOrDefaultAsync(u => u.Id == id && !u.IsDeleted);
    }

    [HttpGet("me")]
    public async Task<ActionResult<UserProfileDto>> Me()
    {
        var u = await CurrentUserAsync();
        if (u == null) return Unauthorized();
        return Ok(ToProfile(u));
    }

    [HttpPut("me")]
    public async Task<ActionResult<UserProfileDto>> UpdateMe([FromBody] UpdateProfileRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var u = await CurrentUserAsync();
        if (u == null) return Unauthorized();
        u.FirstName = req.FirstName.Trim();
        u.LastName = req.LastName.Trim();
        u.Phone = req.Phone.Trim();
        await _db.SaveChangesAsync();
        return Ok(ToProfile(u));
    }

    [HttpGet]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<List<AdminUserDto>>> GetAll()
    {
        var list = await _db.Users
            .Where(u => !u.IsDeleted)
            .OrderBy(u => u.Id)
            .ToListAsync();
        return Ok(list.Select(ToAdminDto).ToList());
    }

    [HttpPut("{id:int}/suspend")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Suspend(int id)
    {
        var u = await _db.Users.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
        if (u == null) return NotFound(new { message = "User not found." });
        u.IsSuspended = true;
        await _db.SaveChangesAsync();
        return Ok(new { message = "User suspended." });
    }

    /// <summary>Soft-delete user (prototype).</summary>
    [HttpDelete("{id:int}")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<IActionResult> Delete(int id)
    {
        var u = await _db.Users.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted);
        if (u == null) return NotFound(new { message = "User not found." });
        if (u.Role == UserRole.Admin)
            return BadRequest(new { message = "Cannot delete admin account." });
        u.IsDeleted = true;
        await _db.SaveChangesAsync();
        return Ok(new { message = "User removed." });
    }

    private static UserProfileDto ToProfile(User u) => new()
    {
        Id = u.Id,
        FirstName = u.FirstName,
        LastName = u.LastName,
        Email = u.Email,
        Phone = u.Phone,
        Role = u.Role.ToString(),
        Rating = u.Rating,
        CreatedAt = u.CreatedAt,
        IsSuspended = u.IsSuspended
    };

    private static AdminUserDto ToAdminDto(User u) => new()
    {
        Id = u.Id,
        FirstName = u.FirstName,
        LastName = u.LastName,
        Email = u.Email,
        Phone = u.Phone,
        Role = u.Role.ToString(),
        Rating = u.Rating,
        CreatedAt = u.CreatedAt,
        IsSuspended = u.IsSuspended,
        IsDeleted = u.IsDeleted
    };
}
