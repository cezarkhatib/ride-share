namespace RideSharingApi.Models;

public enum UserRole
{
    Passenger,
    Driver,
    VehicleOwner,
    Renter,
    Admin
}

public enum RideStatus
{
    Active,
    Cancelled,
    Completed
}

public enum BookingType
{
    Ride,
    Rental
}

public enum BookingStatus
{
    Pending,
    Approved,
    Rejected,
    Cancelled,
    Completed
}

public enum PaymentMethod
{
    Cash,
    Card,
    OnlineDemo
}

public enum PaymentStatus
{
    Pending,
    Paid,
    Failed,
    Refunded
}

public enum ComplaintStatus
{
    Open,
    InProgress,
    Resolved,
    Rejected
}
