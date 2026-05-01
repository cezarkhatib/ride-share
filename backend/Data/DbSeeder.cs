using Microsoft.EntityFrameworkCore;
using RideSharingApi.Models;

namespace RideSharingApi.Data;

/// <summary>Seed demo accounts and sample data for presentations.</summary>
public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        if (await db.Users.AnyAsync())
            return;

        string H(string p) => BCrypt.Net.BCrypt.HashPassword(p);

        var admin = new User
        {
            FirstName = "Admin",
            LastName = "User",
            Email = "admin@demo.com",
            PasswordHash = H("Admin123!"),
            Phone = "+1-555-0001",
            Role = UserRole.Admin,
            Rating = 5,
            CreatedAt = DateTime.UtcNow.AddMonths(-6),
            IsSuspended = false,
            IsDeleted = false
        };

        var d1 = new User { FirstName = "Alice", LastName = "Driver", Email = "driver1@demo.com", PasswordHash = H("Driver123!"), Phone = "+1-555-0101", Role = UserRole.Driver, Rating = 4.5m, CreatedAt = DateTime.UtcNow.AddMonths(-5), IsSuspended = false, IsDeleted = false };
        var d2 = new User { FirstName = "Bob", LastName = "Driver", Email = "driver2@demo.com", PasswordHash = H("Driver123!"), Phone = "+1-555-0102", Role = UserRole.Driver, Rating = 4.2m, CreatedAt = DateTime.UtcNow.AddMonths(-4), IsSuspended = false, IsDeleted = false };
        var p1 = new User { FirstName = "Chris", LastName = "Passenger", Email = "passenger1@demo.com", PasswordHash = H("Passenger123!"), Phone = "+1-555-0201", Role = UserRole.Passenger, Rating = 4.8m, CreatedAt = DateTime.UtcNow.AddMonths(-5), IsSuspended = false, IsDeleted = false };
        var p2 = new User { FirstName = "Dana", LastName = "Passenger", Email = "passenger2@demo.com", PasswordHash = H("Passenger123!"), Phone = "+1-555-0202", Role = UserRole.Passenger, Rating = 4.9m, CreatedAt = DateTime.UtcNow.AddMonths(-4), IsSuspended = false, IsDeleted = false };
        var o1 = new User { FirstName = "Eve", LastName = "Owner", Email = "owner1@demo.com", PasswordHash = H("Owner123!"), Phone = "+1-555-0301", Role = UserRole.VehicleOwner, Rating = 4.7m, CreatedAt = DateTime.UtcNow.AddMonths(-5), IsSuspended = false, IsDeleted = false };
        var o2 = new User { FirstName = "Frank", LastName = "Owner", Email = "owner2@demo.com", PasswordHash = H("Owner123!"), Phone = "+1-555-0302", Role = UserRole.VehicleOwner, Rating = 4.3m, CreatedAt = DateTime.UtcNow.AddMonths(-4), IsSuspended = false, IsDeleted = false };
        var r1 = new User { FirstName = "Gina", LastName = "Renter", Email = "renter1@demo.com", PasswordHash = H("Renter123!"), Phone = "+1-555-0401", Role = UserRole.Renter, Rating = 4.6m, CreatedAt = DateTime.UtcNow.AddMonths(-5), IsSuspended = false, IsDeleted = false };
        var r2 = new User { FirstName = "Henry", LastName = "Renter", Email = "renter2@demo.com", PasswordHash = H("Renter123!"), Phone = "+1-555-0402", Role = UserRole.Renter, Rating = 4.4m, CreatedAt = DateTime.UtcNow.AddMonths(-4), IsSuspended = false, IsDeleted = false };

        db.Users.AddRange(admin, d1, d2, p1, p2, o1, o2, r1, r2);
        await db.SaveChangesAsync();

        var ride1 = new Ride
        {
            DriverId = d1.Id,
            Departure = "New York, NY",
            Destination = "Boston, MA",
            DateTime = DateTime.UtcNow.AddDays(7).Date.AddHours(9),
            AvailableSeats = 3,
            Price = 45,
            Status = RideStatus.Active
        };
        var ride2 = new Ride
        {
            DriverId = d2.Id,
            Departure = "Los Angeles, CA",
            Destination = "San Diego, CA",
            DateTime = DateTime.UtcNow.AddDays(10).Date.AddHours(8),
            AvailableSeats = 4,
            Price = 35,
            Status = RideStatus.Active
        };
        var ridePast = new Ride
        {
            DriverId = d2.Id,
            Departure = "Chicago, IL",
            Destination = "Milwaukee, WI",
            DateTime = DateTime.UtcNow.AddDays(-14),
            AvailableSeats = 2,
            Price = 25,
            Status = RideStatus.Completed
        };

        db.Rides.AddRange(ride1, ride2, ridePast);
        await db.SaveChangesAsync();

        var v1 = new Vehicle { OwnerId = o1.Id, Model = "Toyota Camry 2022", PlateNumber = "DEMO-1001", Location = "New York, NY", PricePerDay = 52, Available = true, ImageUrl = null, CreatedAt = DateTime.UtcNow.AddMonths(-2) };
        var v2 = new Vehicle { OwnerId = o2.Id, Model = "Honda Civic 2021", PlateNumber = "DEMO-2002", Location = "Los Angeles, CA", PricePerDay = 48, Available = true, ImageUrl = null, CreatedAt = DateTime.UtcNow.AddMonths(-1) };
        var vRented = new Vehicle { OwnerId = o1.Id, Model = "Ford Escape 2020", PlateNumber = "DEMO-3003", Location = "Boston, MA", PricePerDay = 60, Available = false, ImageUrl = null, CreatedAt = DateTime.UtcNow.AddMonths(-3) };

        db.Vehicles.AddRange(v1, v2, vRented);
        await db.SaveChangesAsync();

        // Completed ride booking (for reviews demo): Dana traveled with Bob's completed ride — uses synthetic linkage via ridePast
        var ridePastBooking = new Booking
        {
            UserId = p2.Id,
            RideId = ridePast.Id,
            BookingType = BookingType.Ride,
            NumberOfSeats = 2,
            Status = BookingStatus.Completed,
            TotalPrice = ridePast.Price * 2,
            CreatedAt = DateTime.UtcNow.AddDays(-20)
        };

        // Pending passenger booking on Alice's ride
        var pendingRideBooking = new Booking
        {
            UserId = p1.Id,
            RideId = ride1.Id,
            BookingType = BookingType.Ride,
            NumberOfSeats = 1,
            Status = BookingStatus.Pending,
            TotalPrice = ride1.Price,
            CreatedAt = DateTime.UtcNow.AddDays(-1)
        };

        // Approved ride booking with payment (demo payment history)
        var approvedRide = new Booking
        {
            UserId = p2.Id,
            RideId = ride2.Id,
            BookingType = BookingType.Ride,
            NumberOfSeats = 1,
            Status = BookingStatus.Approved,
            TotalPrice = ride2.Price,
            CreatedAt = DateTime.UtcNow.AddDays(-2)
        };

        // Pending rental on available vehicle v1
        var pendingRental = new Booking
        {
            UserId = r1.Id,
            VehicleId = v1.Id,
            BookingType = BookingType.Rental,
            StartDate = DateTime.UtcNow.AddDays(14).Date,
            EndDate = DateTime.UtcNow.AddDays(17).Date,
            Status = BookingStatus.Pending,
            TotalPrice = v1.PricePerDay * 3,
            CreatedAt = DateTime.UtcNow.AddDays(-1)
        };

        // Completed rental with Henry / Owner2 vehicle v2 — paid
        var completedRental = new Booking
        {
            UserId = r2.Id,
            VehicleId = v2.Id,
            BookingType = BookingType.Rental,
            StartDate = DateTime.UtcNow.AddDays(-30).Date,
            EndDate = DateTime.UtcNow.AddDays(-27).Date,
            Status = BookingStatus.Completed,
            TotalPrice = v2.PricePerDay * 3,
            CreatedAt = DateTime.UtcNow.AddDays(-32)
        };

        db.Bookings.AddRange(ridePastBooking, pendingRideBooking, approvedRide, pendingRental, completedRental);
        await db.SaveChangesAsync();

        ride2.AvailableSeats -= 1;

        db.Payments.Add(new Payment
        {
            BookingId = approvedRide.Id,
            Amount = approvedRide.TotalPrice,
            Method = PaymentMethod.Card,
            Status = PaymentStatus.Paid,
            TransactionDate = DateTime.UtcNow.AddDays(-1)
        });

        db.Payments.Add(new Payment
        {
            BookingId = completedRental.Id,
            Amount = completedRental.TotalPrice,
            Method = PaymentMethod.OnlineDemo,
            Status = PaymentStatus.Paid,
            TransactionDate = DateTime.UtcNow.AddDays(-26)
        });

        db.Reviews.Add(new Review
        {
            ReviewerId = p2.Id,
            ReviewedUserId = d2.Id,
            RideId = ridePast.Id,
            Rating = 5,
            Comment = "Great ride — punctual and comfortable!",
            Date = DateTime.UtcNow.AddDays(-12)
        });

        db.Complaints.Add(new Complaint
        {
            UserId = p1.Id,
            BookingId = pendingRideBooking.Id,
            Description = "Reporting unclear pickup instructions for my booking.",
            Status = ComplaintStatus.Open,
            Date = DateTime.UtcNow.AddHours(-3)
        });

        db.Complaints.Add(new Complaint
        {
            UserId = r1.Id,
            Description = "Website typo on rental confirmation screen.",
            Status = ComplaintStatus.InProgress,
            Date = DateTime.UtcNow.AddDays(-5)
        });

        await db.SaveChangesAsync();

        foreach (var uid in await db.Reviews.Select(r => r.ReviewedUserId).Distinct().ToListAsync())
        {
            var u = await db.Users.FirstAsync(x => x.Id == uid);
            u.Rating = Math.Round(await db.Reviews.Where(r => r.ReviewedUserId == uid).AverageAsync(r => (decimal)r.Rating), 2);
        }

        await db.SaveChangesAsync();
    }
}
