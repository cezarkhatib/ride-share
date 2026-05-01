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
public class ComplaintsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IJwtService _jwt;

    public ComplaintsController(AppDbContext db, IJwtService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    [HttpPost]
    public async Task<ActionResult<ComplaintDto>> Create([FromBody] CreateComplaintRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var userId = _jwt.GetUserId(User);
        if (req.BookingId.HasValue)
        {
            var owns = await _db.Bookings.AnyAsync(b => b.Id == req.BookingId.Value && b.UserId == userId);
            if (!owns)
                return BadRequest(new { message = "Booking not found or does not belong to you." });
        }

        var c = new Complaint
        {
            UserId = userId,
            BookingId = req.BookingId,
            Description = req.Description.Trim(),
            Status = ComplaintStatus.Open,
            Date = DateTime.UtcNow
        };
        _db.Complaints.Add(c);
        await _db.SaveChangesAsync();
        return Ok(await MapComplaint(c.Id));
    }

    [HttpGet("my-complaints")]
    public async Task<ActionResult<List<ComplaintDto>>> MyComplaints()
    {
        var userId = _jwt.GetUserId(User);
        var ids = await _db.Complaints.Where(c => c.UserId == userId).OrderByDescending(c => c.Date).Select(c => c.Id).ToListAsync();
        var list = new List<ComplaintDto>();
        foreach (var id in ids)
            list.Add(await MapComplaint(id));
        return Ok(list);
    }

    [HttpGet]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<List<ComplaintDto>>> All()
    {
        var ids = await _db.Complaints.OrderByDescending(c => c.Date).Select(c => c.Id).ToListAsync();
        var list = new List<ComplaintDto>();
        foreach (var id in ids)
            list.Add(await MapComplaint(id));
        return Ok(list);
    }

    [HttpPut("{id:int}/status")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<ComplaintDto>> UpdateStatus(int id, [FromBody] UpdateComplaintStatusRequest req)
    {
        if (!Enum.TryParse<ComplaintStatus>(req.Status, true, out var status))
            return BadRequest(new { message = "Invalid status." });

        var c = await _db.Complaints.FirstOrDefaultAsync(x => x.Id == id);
        if (c == null) return NotFound();
        c.Status = status;
        await _db.SaveChangesAsync();
        return Ok(await MapComplaint(id));
    }

    private async Task<ComplaintDto> MapComplaint(int id)
    {
        var c = await _db.Complaints.Include(x => x.User).FirstAsync(x => x.Id == id);
        return new ComplaintDto
        {
            Id = c.Id,
            UserId = c.UserId,
            UserName = $"{c.User.FirstName} {c.User.LastName}",
            BookingId = c.BookingId,
            Description = c.Description,
            Status = c.Status.ToString(),
            Date = c.Date
        };
    }
}
