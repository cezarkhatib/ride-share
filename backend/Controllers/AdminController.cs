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
[Authorize(Roles = nameof(UserRole.Admin))]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _db;

    public AdminController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("stats")]
    public async Task<ActionResult<AdminStatsDto>> Stats()
    {
        var totalRevenue = await _db.Payments
            .Where(p => p.Status == PaymentStatus.Paid)
            .SumAsync(p => (decimal?)p.Amount) ?? 0;

        return Ok(new AdminStatsDto
        {
            TotalUsers = await _db.Users.CountAsync(u => !u.IsDeleted),
            TotalRides = await _db.Rides.CountAsync(),
            TotalVehicles = await _db.Vehicles.CountAsync(),
            TotalBookings = await _db.Bookings.CountAsync(),
            TotalPayments = await _db.Payments.CountAsync(),
            TotalComplaints = await _db.Complaints.CountAsync(),
            PendingBookings = await _db.Bookings.CountAsync(b => b.Status == BookingStatus.Pending),
            CompletedBookings = await _db.Bookings.CountAsync(b => b.Status == BookingStatus.Completed),
            TotalRevenue = totalRevenue
        });
    }

    [HttpGet("recent-activity")]
    public async Task<ActionResult<RecentActivityDto>> RecentActivity()
    {
        var latestUsers = await _db.Users
            .Where(u => !u.IsDeleted)
            .OrderByDescending(u => u.CreatedAt)
            .Take(10)
            .ToListAsync();

        var latestBookings = await _db.Bookings
            .AsNoTracking()
            .Include(b => b.User)
            .Include(b => b.Ride)
            .Include(b => b.Vehicle)
            .Include(b => b.Payment)
            .OrderByDescending(b => b.CreatedAt)
            .Take(10)
            .ToListAsync();

        var latestComplaints = await _db.Complaints
            .Include(c => c.User)
            .OrderByDescending(c => c.Date)
            .Take(10)
            .ToListAsync();

        var latestPayments = await _db.Payments
            .OrderByDescending(p => p.TransactionDate)
            .Take(10)
            .ToListAsync();

        return Ok(new RecentActivityDto
        {
            LatestUsers = latestUsers.Select(u => new AdminUserDto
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
            }).ToList(),
            LatestBookings = latestBookings.Select(MapBookingRow).ToList(),
            LatestComplaints = latestComplaints.Select(c => new ComplaintDto
            {
                Id = c.Id,
                UserId = c.UserId,
                UserName = $"{c.User.FirstName} {c.User.LastName}",
                BookingId = c.BookingId,
                Description = c.Description,
                Status = c.Status.ToString(),
                Date = c.Date
            }).ToList(),
            LatestPayments = latestPayments.Select(p => new PaymentDto
            {
                Id = p.Id,
                BookingId = p.BookingId,
                Amount = p.Amount,
                Method = p.Method.ToString(),
                Status = p.Status.ToString(),
                TransactionDate = p.TransactionDate
            }).ToList()
        });
    }

    /// <summary>All rides for admin tables.</summary>
    [HttpGet("rides")]
    public async Task<ActionResult<List<RideDto>>> AllRides()
    {
        var list = await _db.Rides.Include(r => r.Driver).OrderByDescending(r => r.DateTime).ToListAsync();
        return Ok(list.Select(r => new RideDto
        {
            Id = r.Id,
            DriverId = r.DriverId,
            DriverName = $"{r.Driver.FirstName} {r.Driver.LastName}",
            Departure = r.Departure,
            Destination = r.Destination,
            DateTime = r.DateTime,
            AvailableSeats = r.AvailableSeats,
            Price = r.Price,
            Status = r.Status.ToString()
        }).ToList());
    }

    /// <summary>All vehicles for admin tables.</summary>
    [HttpGet("vehicles")]
    public async Task<ActionResult<List<VehicleDto>>> AllVehicles()
    {
        var list = await _db.Vehicles.Include(v => v.Owner).OrderByDescending(v => v.CreatedAt).ToListAsync();
        return Ok(list.Select(v => new VehicleDto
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
        }).ToList());
    }

    /// <summary>All bookings for admin tables.</summary>
    [HttpGet("bookings")]
    public async Task<ActionResult<List<BookingDto>>> AllBookings()
    {
        var list = await _db.Bookings
            .Include(b => b.User)
            .Include(b => b.Ride)
            .Include(b => b.Vehicle)
            .Include(b => b.Payment)
            .OrderByDescending(b => b.CreatedAt)
            .ToListAsync();
        return Ok(list.Select(MapBookingRow).ToList());
    }

    private static BookingDto MapBookingRow(Booking b)
    {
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
