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
[Authorize(Roles = $"{nameof(UserRole.Passenger)},{nameof(UserRole.Driver)},{nameof(UserRole.Renter)},{nameof(UserRole.VehicleOwner)}")]
public class ReviewsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IJwtService _jwt;

    public ReviewsController(AppDbContext db, IJwtService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    [HttpPost]
    public async Task<ActionResult<ReviewDto>> Create([FromBody] CreateReviewRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var reviewerId = _jwt.GetUserId(User);
        if (reviewerId == req.ReviewedUserId)
            return BadRequest(new { message = "You cannot review yourself." });

        var reviewed = await _db.Users.FirstOrDefaultAsync(u => u.Id == req.ReviewedUserId && !u.IsDeleted);
        if (reviewed == null) return NotFound(new { message = "Reviewed user not found." });

        if (!await HasCompletedBookingBetweenAsync(reviewerId, req.ReviewedUserId, req.RideId, req.VehicleId))
            return BadRequest(new { message = "You must have a completed booking with this user before reviewing." });

        var review = new Review
        {
            ReviewerId = reviewerId,
            ReviewedUserId = req.ReviewedUserId,
            RideId = req.RideId,
            VehicleId = req.VehicleId,
            Rating = req.Rating,
            Comment = req.Comment.Trim(),
            Date = DateTime.UtcNow
        };
        _db.Reviews.Add(review);
        await _db.SaveChangesAsync();

        await RecalculateRatingAsync(req.ReviewedUserId);
        await _db.SaveChangesAsync();

        return Ok(await MapReview(review.Id));
    }

    [HttpGet("user/{userId:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<List<ReviewDto>>> ForUser(int userId)
    {
        var list = await _db.Reviews
            .Include(r => r.Reviewer)
            .Where(r => r.ReviewedUserId == userId)
            .OrderByDescending(r => r.Date)
            .ToListAsync();
        return Ok(list.Select(MapReviewSync).ToList());
    }

    [HttpGet("vehicle/{vehicleId:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<List<ReviewDto>>> ForVehicle(int vehicleId)
    {
        var list = await _db.Reviews
            .Include(r => r.Reviewer)
            .Where(r => r.VehicleId == vehicleId)
            .OrderByDescending(r => r.Date)
            .ToListAsync();
        return Ok(list.Select(MapReviewSync).ToList());
    }

    private async Task<bool> HasCompletedBookingBetweenAsync(int reviewerId, int reviewedUserId, int? rideId, int? vehicleId)
    {
        var q = _db.Bookings
            .Include(b => b.Ride)
            .Include(b => b.Vehicle)
            .Where(b => b.Status == BookingStatus.Completed);

        if (rideId.HasValue)
            q = q.Where(b => b.RideId == rideId.Value);
        if (vehicleId.HasValue)
            q = q.Where(b => b.VehicleId == vehicleId.Value);

        var bookings = await q.ToListAsync();

        foreach (var b in bookings)
        {
            var reviewerIsPassenger = b.UserId == reviewerId;
            var reviewedIsPassenger = b.UserId == reviewedUserId;

            if (b.BookingType == BookingType.Ride && b.Ride != null)
            {
                var driverId = b.Ride.DriverId;
                if (reviewerIsPassenger && driverId == reviewedUserId) return true;
                if (reviewedIsPassenger && driverId == reviewerId) return true;
            }

            if (b.BookingType == BookingType.Rental && b.Vehicle != null)
            {
                var ownerId = b.Vehicle.OwnerId;
                if (reviewerIsPassenger && ownerId == reviewedUserId) return true;
                if (reviewedIsPassenger && ownerId == reviewerId) return true;
            }
        }

        return false;
    }

    private async Task RecalculateRatingAsync(int userId)
    {
        var avg = await _db.Reviews
            .Where(r => r.ReviewedUserId == userId)
            .AverageAsync(r => (decimal?)r.Rating) ?? 0;
        var user = await _db.Users.FirstAsync(u => u.Id == userId);
        user.Rating = Math.Round(avg, 2);
    }

    private async Task<ReviewDto> MapReview(int id)
    {
        var r = await _db.Reviews.Include(x => x.Reviewer).FirstAsync(x => x.Id == id);
        return MapReviewSync(r);
    }

    private static ReviewDto MapReviewSync(Review r) => new()
    {
        Id = r.Id,
        ReviewerId = r.ReviewerId,
        ReviewerName = $"{r.Reviewer.FirstName} {r.Reviewer.LastName}",
        ReviewedUserId = r.ReviewedUserId,
        RideId = r.RideId,
        VehicleId = r.VehicleId,
        Rating = r.Rating,
        Comment = r.Comment,
        Date = r.Date
    };
}
