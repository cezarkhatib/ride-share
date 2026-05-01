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
public class PaymentsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IJwtService _jwt;

    public PaymentsController(AppDbContext db, IJwtService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    [HttpPost]
    [Authorize(Roles = $"{nameof(UserRole.Passenger)},{nameof(UserRole.Renter)}")]
    public async Task<ActionResult<PaymentDto>> Pay([FromBody] CreatePaymentRequest req)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        if (!Enum.TryParse<PaymentMethod>(req.Method, true, out var method))
            return BadRequest(new { message = "Invalid payment method." });

        var userId = _jwt.GetUserId(User);
        var booking = await _db.Bookings
            .Include(b => b.Payment)
            .FirstOrDefaultAsync(b => b.Id == req.BookingId);

        if (booking == null) return NotFound(new { message = "Booking not found." });
        if (booking.UserId != userId)
            return Unauthorized(new { message = "Booking does not belong to you." });
        if (booking.Status != BookingStatus.Approved)
            return BadRequest(new { message = "Booking must be approved before payment." });
        if (booking.Payment != null && booking.Payment.Status == PaymentStatus.Paid)
            return BadRequest(new { message = "This booking is already paid." });

        if (booking.Payment != null)
            _db.Payments.Remove(booking.Payment);

        var payment = new Payment
        {
            BookingId = booking.Id,
            Amount = booking.TotalPrice,
            Method = method,
            Status = PaymentStatus.Paid,
            TransactionDate = DateTime.UtcNow
        };
        _db.Payments.Add(payment);
        await _db.SaveChangesAsync();

        return Ok(new PaymentDto
        {
            Id = payment.Id,
            BookingId = payment.BookingId,
            Amount = payment.Amount,
            Method = payment.Method.ToString(),
            Status = payment.Status.ToString(),
            TransactionDate = payment.TransactionDate
        });
    }

    [HttpGet("my-payments")]
    public async Task<ActionResult<List<PaymentDto>>> MyPayments()
    {
        var userId = _jwt.GetUserId(User);
        var bookings = await _db.Bookings.Where(b => b.UserId == userId).Select(b => b.Id).ToListAsync();
        var payments = await _db.Payments
            .Where(p => bookings.Contains(p.BookingId))
            .OrderByDescending(p => p.TransactionDate)
            .ToListAsync();

        return Ok(payments.Select(p => new PaymentDto
        {
            Id = p.Id,
            BookingId = p.BookingId,
            Amount = p.Amount,
            Method = p.Method.ToString(),
            Status = p.Status.ToString(),
            TransactionDate = p.TransactionDate
        }).ToList());
    }

    [HttpGet]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public async Task<ActionResult<List<PaymentDto>>> All()
    {
        var payments = await _db.Payments.OrderByDescending(p => p.TransactionDate).ToListAsync();
        return Ok(payments.Select(p => new PaymentDto
        {
            Id = p.Id,
            BookingId = p.BookingId,
            Amount = p.Amount,
            Method = p.Method.ToString(),
            Status = p.Status.ToString(),
            TransactionDate = p.TransactionDate
        }).ToList());
    }
}
