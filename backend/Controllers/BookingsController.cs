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
public class BookingsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IJwtService _jwt;

    public BookingsController(AppDbContext db, IJwtService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    [HttpPost("ride")]
    [Authorize(Roles = nameof(UserRole.Passenger))]
    public async Task<ActionResult<BookingDto>> BookRide([FromBody] BookRideRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var ride = await _db.Rides.FirstOrDefaultAsync(r => r.Id == req.RideId);
        if (ride == null) return NotFound(new { message = "Ride not found." });
        if (ride.Status != RideStatus.Active)
            return BadRequest(new { message = "Ride is not active." });
        if (ride.AvailableSeats < req.NumberOfSeats)
            return BadRequest(new { message = "Not enough available seats." });

        var userId = _jwt.GetUserId(User);
        var total = ride.Price * req.NumberOfSeats;
        var booking = new Booking
        {
            UserId = userId,
            RideId = ride.Id,
            BookingType = BookingType.Ride,
            NumberOfSeats = req.NumberOfSeats,
            Status = BookingStatus.Pending,
            TotalPrice = total,
            CreatedAt = DateTime.UtcNow
        };
        _db.Bookings.Add(booking);
        await _db.SaveChangesAsync();
        return StatusCode(StatusCodes.Status201Created, await MapBooking(booking.Id));
    }

    [HttpPost("rental")]
    [Authorize(Roles = nameof(UserRole.Renter))]
    public async Task<ActionResult<BookingDto>> BookRental([FromBody] RentVehicleRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var vehicle = await _db.Vehicles.FirstOrDefaultAsync(v => v.Id == req.VehicleId);
        if (vehicle == null) return NotFound(new { message = "Vehicle not found." });
        if (!vehicle.Available)
            return BadRequest(new { message = "Vehicle is unavailable." });

        var start = req.StartDate.Date;
        var end = req.EndDate.Date;
        if (end <= start)
            return BadRequest(new { message = "End date must be after start date." });

        var days = (end - start).Days;
        if (days < 1) days = 1;
        var total = vehicle.PricePerDay * days;

        var userId = _jwt.GetUserId(User);
        var booking = new Booking
        {
            UserId = userId,
            VehicleId = vehicle.Id,
            BookingType = BookingType.Rental,
            StartDate = start.ToUniversalTime(),
            EndDate = end.ToUniversalTime(),
            Status = BookingStatus.Pending,
            TotalPrice = total,
            CreatedAt = DateTime.UtcNow
        };
        _db.Bookings.Add(booking);
        await _db.SaveChangesAsync();
        return StatusCode(StatusCodes.Status201Created, await MapBooking(booking.Id));
    }

    [HttpGet("my-bookings")]
    [Authorize(Roles = $"{nameof(UserRole.Passenger)},{nameof(UserRole.Renter)}")]
    public async Task<ActionResult<List<BookingDto>>> MyBookings()
    {
        var userId = _jwt.GetUserId(User);
        var ids = await _db.Bookings.Where(b => b.UserId == userId).Select(b => b.Id).ToListAsync();
        var list = new List<BookingDto>();
        foreach (var id in ids.OrderByDescending(x => x))
            list.Add(await MapBooking(id));
        return Ok(list);
    }

    [HttpGet("driver-requests")]
    [Authorize(Roles = nameof(UserRole.Driver))]
    public async Task<ActionResult<List<BookingDto>>> DriverRequests()
    {
        var driverId = _jwt.GetUserId(User);
        var ids = await _db.Bookings
            .Include(b => b.Ride)
            .Where(b => b.BookingType == BookingType.Ride && b.Ride != null && b.Ride.DriverId == driverId)
            .Select(b => b.Id)
            .ToListAsync();
        var list = new List<BookingDto>();
        foreach (var id in ids.OrderByDescending(x => x))
            list.Add(await MapBooking(id));
        return Ok(list);
    }

    [HttpGet("owner-requests")]
    [Authorize(Roles = nameof(UserRole.VehicleOwner))]
    public async Task<ActionResult<List<BookingDto>>> OwnerRequests()
    {
        var ownerId = _jwt.GetUserId(User);
        var ids = await _db.Bookings
            .Include(b => b.Vehicle)
            .Where(b => b.BookingType == BookingType.Rental && b.Vehicle != null && b.Vehicle.OwnerId == ownerId)
            .Select(b => b.Id)
            .ToListAsync();
        var list = new List<BookingDto>();
        foreach (var id in ids.OrderByDescending(x => x))
            list.Add(await MapBooking(id));
        return Ok(list);
    }

    [HttpPut("{id:int}/approve")]
    [Authorize(Roles = $"{nameof(UserRole.Driver)},{nameof(UserRole.VehicleOwner)}")]
    public async Task<IActionResult> Approve(int id)
    {
        var userId = _jwt.GetUserId(User);
        var booking = await _db.Bookings
            .Include(b => b.Ride)
            .Include(b => b.Vehicle)
            .FirstOrDefaultAsync(b => b.Id == id);
        if (booking == null) return NotFound(new { message = "Booking not found." });
        if (booking.Status != BookingStatus.Pending)
            return BadRequest(new { message = "Only pending bookings can be approved." });

        if (booking.BookingType == BookingType.Ride)
        {
            if (!User.IsInRole(nameof(UserRole.Driver))) return Forbid();
            if (booking.Ride == null || booking.Ride.DriverId != userId)
                return Forbid();
            var seats = booking.NumberOfSeats ?? 0;
            if (booking.Ride.AvailableSeats < seats)
                return BadRequest(new { message = "Not enough seats available to approve." });
            booking.Ride.AvailableSeats -= seats;
            booking.Status = BookingStatus.Approved;
        }
        else if (booking.BookingType == BookingType.Rental)
        {
            if (!User.IsInRole(nameof(UserRole.VehicleOwner))) return Forbid();
            if (booking.Vehicle == null || booking.Vehicle.OwnerId != userId)
                return Forbid();
            if (!booking.Vehicle.Available)
                return BadRequest(new { message = "Vehicle is unavailable." });
            booking.Vehicle.Available = false;
            booking.Status = BookingStatus.Approved;
        }

        await _db.SaveChangesAsync();
        return Ok(new { message = "Booking approved." });
    }

    [HttpPut("{id:int}/reject")]
    [Authorize(Roles = $"{nameof(UserRole.Driver)},{nameof(UserRole.VehicleOwner)}")]
    public async Task<IActionResult> Reject(int id)
    {
        var userId = _jwt.GetUserId(User);
        var booking = await _db.Bookings
            .Include(b => b.Ride)
            .Include(b => b.Vehicle)
            .FirstOrDefaultAsync(b => b.Id == id);
        if (booking == null) return NotFound(new { message = "Booking not found." });
        if (booking.Status != BookingStatus.Pending)
            return BadRequest(new { message = "Only pending bookings can be rejected." });

        if (booking.BookingType == BookingType.Ride)
        {
            if (!User.IsInRole(nameof(UserRole.Driver))) return Forbid();
            if (booking.Ride == null || booking.Ride.DriverId != userId) return Forbid();
        }
        else
        {
            if (!User.IsInRole(nameof(UserRole.VehicleOwner))) return Forbid();
            if (booking.Vehicle == null || booking.Vehicle.OwnerId != userId) return Forbid();
        }

        booking.Status = BookingStatus.Rejected;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Booking rejected." });
    }

    [HttpPut("{id:int}/cancel")]
    [Authorize(Roles = $"{nameof(UserRole.Passenger)},{nameof(UserRole.Renter)},{nameof(UserRole.Driver)},{nameof(UserRole.VehicleOwner)},{nameof(UserRole.Admin)}")]
    public async Task<IActionResult> Cancel(int id)
    {
        var userId = _jwt.GetUserId(User);
        var isAdmin = User.IsInRole(nameof(UserRole.Admin));
        var booking = await _db.Bookings
            .Include(b => b.Ride)
            .Include(b => b.Vehicle)
            .Include(b => b.Payment)
            .FirstOrDefaultAsync(b => b.Id == id);
        if (booking == null) return NotFound(new { message = "Booking not found." });

        if (!isAdmin)
        {
            var allowed = false;
            if (booking.UserId == userId && (User.IsInRole(nameof(UserRole.Passenger)) || User.IsInRole(nameof(UserRole.Renter))))
                allowed = true;
            else if (booking.BookingType == BookingType.Ride && booking.Ride != null && booking.Ride.DriverId == userId && User.IsInRole(nameof(UserRole.Driver)))
                allowed = true;
            else if (booking.BookingType == BookingType.Rental && booking.Vehicle != null && booking.Vehicle.OwnerId == userId && User.IsInRole(nameof(UserRole.VehicleOwner)))
                allowed = true;
            if (!allowed) return Forbid();
        }

        if (booking.Status == BookingStatus.Cancelled || booking.Status == BookingStatus.Completed)
            return BadRequest(new { message = "Booking cannot be cancelled." });

        var wasApprovedRide = booking.BookingType == BookingType.Ride && booking.Status == BookingStatus.Approved;
        if (wasApprovedRide && booking.Ride != null && booking.NumberOfSeats.HasValue)
            booking.Ride.AvailableSeats += booking.NumberOfSeats.Value;

        if (booking.BookingType == BookingType.Rental && booking.Status == BookingStatus.Approved && booking.Vehicle != null)
            booking.Vehicle.Available = true;

        booking.Status = BookingStatus.Cancelled;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Booking cancelled." });
    }

    [HttpPut("{id:int}/complete")]
    [Authorize(Roles = $"{nameof(UserRole.Driver)},{nameof(UserRole.VehicleOwner)},{nameof(UserRole.Admin)}")]
    public async Task<IActionResult> Complete(int id)
    {
        var userId = _jwt.GetUserId(User);
        var isAdmin = User.IsInRole(nameof(UserRole.Admin));
        var booking = await _db.Bookings
            .Include(b => b.Ride)
            .Include(b => b.Vehicle)
            .FirstOrDefaultAsync(b => b.Id == id);
        if (booking == null) return NotFound(new { message = "Booking not found." });

        if (!isAdmin)
        {
            if (booking.BookingType == BookingType.Ride)
            {
                if (!User.IsInRole(nameof(UserRole.Driver))) return Forbid();
                if (booking.Ride == null || booking.Ride.DriverId != userId) return Forbid();
            }
            else
            {
                if (!User.IsInRole(nameof(UserRole.VehicleOwner))) return Forbid();
                if (booking.Vehicle == null || booking.Vehicle.OwnerId != userId) return Forbid();
            }
        }

        if (booking.Status != BookingStatus.Approved)
            return BadRequest(new { message = "Only approved bookings can be completed." });

        booking.Status = BookingStatus.Completed;
        if (booking.BookingType == BookingType.Rental && booking.Vehicle != null)
            booking.Vehicle.Available = true;

        await _db.SaveChangesAsync();
        return Ok(new { message = "Booking completed." });
    }

    private async Task<BookingDto> MapBooking(int id)
    {
        var b = await _db.Bookings
            .Include(x => x.User)
            .Include(x => x.Ride)
            .Include(x => x.Vehicle)
            .Include(x => x.Payment)
            .FirstAsync(x => x.Id == id);

        string? routeOrVehicle = null;
        if (b.Ride != null)
            routeOrVehicle = $"{b.Ride.Departure} → {b.Ride.Destination}";
        else if (b.Vehicle != null)
            routeOrVehicle = $"{b.Vehicle.Model} ({b.Vehicle.PlateNumber})";

        return new BookingDto
        {
            Id = b.Id,
            UserId = b.UserId,
            UserName = $"{b.User.FirstName} {b.User.LastName}",
            RideId = b.RideId,
            VehicleId = b.VehicleId,
            BookingType = b.BookingType.ToString(),
            StartDate = b.StartDate,
            EndDate = b.EndDate,
            NumberOfSeats = b.NumberOfSeats,
            Status = b.Status.ToString(),
            TotalPrice = b.TotalPrice,
            CreatedAt = b.CreatedAt,
            RouteOrVehicle = routeOrVehicle,
            HasPaid = b.Payment != null && b.Payment.Status == PaymentStatus.Paid
        };
    }
}
