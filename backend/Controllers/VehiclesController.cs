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
public class VehiclesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IJwtService _jwt;

    public VehiclesController(AppDbContext db, IJwtService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    [HttpPost]
    [Authorize(Roles = nameof(UserRole.VehicleOwner))]
    public async Task<ActionResult<VehicleDto>> Create([FromBody] CreateVehicleRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        if (string.IsNullOrWhiteSpace(req.Model)) return BadRequest(new { message = "Model is required." });
        if (string.IsNullOrWhiteSpace(req.PlateNumber)) return BadRequest(new { message = "Plate number is required." });
        if (string.IsNullOrWhiteSpace(req.Location)) return BadRequest(new { message = "Location is required." });
        if (req.PricePerDay <= 0) return BadRequest(new { message = "Price per day must be greater than 0." });

        var plate = req.PlateNumber.Trim();
        if (await _db.Vehicles.AnyAsync(v => v.PlateNumber.ToLower() == plate.ToLower()))
            return BadRequest(new { message = "Plate number must be unique." });

        var ownerId = _jwt.GetUserId(User);
        var v = new Vehicle
        {
            OwnerId = ownerId,
            Model = req.Model.Trim(),
            PlateNumber = plate,
            Location = req.Location.Trim(),
            PricePerDay = req.PricePerDay,
            Available = req.Available,
            ImageUrl = string.IsNullOrWhiteSpace(req.ImageUrl) ? null : req.ImageUrl.Trim(),
            CreatedAt = DateTime.UtcNow
        };
        _db.Vehicles.Add(v);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = v.Id }, await MapVehicle(v.Id));
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<List<VehicleDto>>> Search(
        [FromQuery] string? location,
        [FromQuery] string? model,
        [FromQuery] decimal? maxPrice,
        [FromQuery] bool? available)
    {
        var q = _db.Vehicles.Include(v => v.Owner).AsQueryable();
        if (!string.IsNullOrWhiteSpace(location))
            q = q.Where(v => v.Location.ToLower().Contains(location.Trim().ToLower()));
        if (!string.IsNullOrWhiteSpace(model))
            q = q.Where(v => v.Model.ToLower().Contains(model.Trim().ToLower()));
        if (maxPrice.HasValue)
            q = q.Where(v => v.PricePerDay <= maxPrice.Value);
        if (available.HasValue)
            q = q.Where(v => v.Available == available.Value);

        var list = await q.OrderByDescending(v => v.CreatedAt).ToListAsync();
        return Ok(list.Select(MapVehicleSync).ToList());
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<VehicleDto>> GetById(int id)
    {
        var v = await _db.Vehicles.Include(x => x.Owner).FirstOrDefaultAsync(x => x.Id == id);
        if (v == null) return NotFound();
        return Ok(MapVehicleSync(v));
    }

    [HttpGet("my-vehicles")]
    [Authorize(Roles = nameof(UserRole.VehicleOwner))]
    public async Task<ActionResult<List<VehicleDto>>> MyVehicles()
    {
        var ownerId = _jwt.GetUserId(User);
        var list = await _db.Vehicles.Include(v => v.Owner)
            .Where(v => v.OwnerId == ownerId)
            .OrderByDescending(v => v.CreatedAt)
            .ToListAsync();
        return Ok(list.Select(MapVehicleSync).ToList());
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = nameof(UserRole.VehicleOwner))]
    public async Task<ActionResult<VehicleDto>> Update(int id, [FromBody] UpdateVehicleRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        if (req.PricePerDay <= 0) return BadRequest(new { message = "Price per day must be greater than 0." });

        var ownerId = _jwt.GetUserId(User);
        var v = await _db.Vehicles.FirstOrDefaultAsync(x => x.Id == id && x.OwnerId == ownerId);
        if (v == null) return NotFound(new { message = "Vehicle not found." });

        var plate = req.PlateNumber.Trim();
        if (await _db.Vehicles.AnyAsync(x => x.Id != id && x.PlateNumber.ToLower() == plate.ToLower()))
            return BadRequest(new { message = "Plate number must be unique." });

        v.Model = req.Model.Trim();
        v.PlateNumber = plate;
        v.Location = req.Location.Trim();
        v.PricePerDay = req.PricePerDay;
        v.Available = req.Available;
        v.ImageUrl = string.IsNullOrWhiteSpace(req.ImageUrl) ? null : req.ImageUrl.Trim();
        await _db.SaveChangesAsync();
        return Ok(await MapVehicle(v.Id));
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = $"{nameof(UserRole.VehicleOwner)},{nameof(UserRole.Admin)}")]
    public async Task<IActionResult> Delete(int id)
    {
        var userId = _jwt.GetUserId(User);
        var isAdmin = User.IsInRole(nameof(UserRole.Admin));
        var v = await _db.Vehicles.FirstOrDefaultAsync(x => x.Id == id);
        if (v == null) return NotFound();
        if (!isAdmin && v.OwnerId != userId) return Forbid();

        v.Available = false;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Listing removed (marked unavailable)." });
    }

    private async Task<VehicleDto> MapVehicle(int id)
    {
        var v = await _db.Vehicles.Include(x => x.Owner).FirstAsync(x => x.Id == id);
        return MapVehicleSync(v);
    }

    private static VehicleDto MapVehicleSync(Vehicle v) => new()
    {
        Id = v.Id,
        OwnerId = v.OwnerId,
        OwnerName = $"{v.Owner.FirstName} {v.Owner.LastName}",
        Model = v.Model,
        PlateNumber = v.PlateNumber,
        Location = v.Location,
        PricePerDay = v.PricePerDay,
        Available = v.Available,
        ImageUrl = v.ImageUrl,
        CreatedAt = v.CreatedAt
    };
}
