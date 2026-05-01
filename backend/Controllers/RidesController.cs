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
public class RidesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IJwtService _jwt;

    public RidesController(AppDbContext db, IJwtService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    [HttpPost]
    [Authorize(Roles = nameof(UserRole.Driver))]
    public async Task<ActionResult<RideDto>> Create([FromBody] CreateRideRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        if (string.IsNullOrWhiteSpace(req.Departure)) return BadRequest(new { message = "Departure is required." });
        if (string.IsNullOrWhiteSpace(req.Destination)) return BadRequest(new { message = "Destination is required." });
        if (req.DateTime <= DateTime.UtcNow) return BadRequest(new { message = "DateTime must be in the future." });
        if (req.AvailableSeats <= 0) return BadRequest(new { message = "Available seats must be greater than 0." });
        if (req.Price < 0) return BadRequest(new { message = "Price must be 0 or greater." });

        var driverId = _jwt.GetUserId(User);
        var ride = new Ride
        {
            DriverId = driverId,
            Departure = req.Departure.Trim(),
            Destination = req.Destination.Trim(),
            DateTime = req.DateTime.ToUniversalTime(),
            AvailableSeats = req.AvailableSeats,
            Price = req.Price,
            Status = RideStatus.Active
        };
        _db.Rides.Add(ride);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = ride.Id }, await MapRide(ride.Id));
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<List<RideDto>>> Search(
        [FromQuery] string? departure,
        [FromQuery] string? destination,
        [FromQuery] DateTime? date,
        [FromQuery] decimal? maxPrice)
    {
        var q = _db.Rides
            .Include(r => r.Driver)
            .Where(r => r.Status == RideStatus.Active);

        if (!string.IsNullOrWhiteSpace(departure))
            q = q.Where(r => r.Departure.ToLower().Contains(departure.Trim().ToLower()));
        if (!string.IsNullOrWhiteSpace(destination))
            q = q.Where(r => r.Destination.ToLower().Contains(destination.Trim().ToLower()));
        if (date.HasValue)
        {
            var d = date.Value.Date;
            q = q.Where(r => r.DateTime.Date == d);
        }
        if (maxPrice.HasValue)
            q = q.Where(r => r.Price <= maxPrice.Value);

        var list = await q.OrderBy(r => r.DateTime).ToListAsync();
        return Ok(list.Select(MapRideSync).ToList());
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<RideDto>> GetById(int id)
    {
        var ride = await _db.Rides.Include(r => r.Driver).FirstOrDefaultAsync(r => r.Id == id);
        if (ride == null) return NotFound();
        return Ok(MapRideSync(ride));
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = nameof(UserRole.Driver))]
    public async Task<ActionResult<RideDto>> Update(int id, [FromBody] UpdateRideRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var driverId = _jwt.GetUserId(User);
        var ride = await _db.Rides.FirstOrDefaultAsync(r => r.Id == id && r.DriverId == driverId);
        if (ride == null) return NotFound(new { message = "Ride not found." });
        if (ride.Status != RideStatus.Active)
            return BadRequest(new { message = "Only active rides can be edited." });

        if (req.DateTime <= DateTime.UtcNow) return BadRequest(new { message = "DateTime must be in the future." });
        if (req.AvailableSeats <= 0) return BadRequest(new { message = "Available seats must be greater than 0." });

        ride.Departure = req.Departure.Trim();
        ride.Destination = req.Destination.Trim();
        ride.DateTime = req.DateTime.ToUniversalTime();
        ride.Price = req.Price;
        ride.AvailableSeats = req.AvailableSeats;
        await _db.SaveChangesAsync();
        return Ok(await MapRide(ride.Id));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = $"{nameof(UserRole.Driver)},{nameof(UserRole.Admin)}")]
    public async Task<IActionResult> Cancel(int id)
    {
        var userId = _jwt.GetUserId(User);
        var isAdmin = User.IsInRole(nameof(UserRole.Admin));
        var ride = await _db.Rides.FirstOrDefaultAsync(r => r.Id == id);
        if (ride == null) return NotFound();
        if (!isAdmin && ride.DriverId != userId)
            return Forbid();

        ride.Status = RideStatus.Cancelled;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Ride cancelled." });
    }

    [HttpGet("my-rides")]
    [Authorize(Roles = nameof(UserRole.Driver))]
    public async Task<ActionResult<List<RideDto>>> MyRides()
    {
        var driverId = _jwt.GetUserId(User);
        var list = await _db.Rides.Include(r => r.Driver)
            .Where(r => r.DriverId == driverId)
            .OrderByDescending(r => r.DateTime)
            .ToListAsync();
        return Ok(list.Select(MapRideSync).ToList());
    }

    private async Task<RideDto> MapRide(int id)
    {
        var ride = await _db.Rides.Include(r => r.Driver).FirstAsync(r => r.Id == id);
        return MapRideSync(ride);
    }

    private static RideDto MapRideSync(Ride ride) => new()
    {
        Id = ride.Id,
        DriverId = ride.DriverId,
        DriverName = $"{ride.Driver.FirstName} {ride.Driver.LastName}",
        Departure = ride.Departure,
        Destination = ride.Destination,
        DateTime = ride.DateTime,
        AvailableSeats = ride.AvailableSeats,
        Price = ride.Price,
        Status = ride.Status.ToString()
    };
}
