namespace RideSharingApi.DTOs;

public class AdminStatsDto
{
    public int TotalUsers { get; set; }
    public int TotalRides { get; set; }
    public int TotalVehicles { get; set; }
    public int TotalBookings { get; set; }
    public int TotalPayments { get; set; }
    public int TotalComplaints { get; set; }
    public int PendingBookings { get; set; }
    public int CompletedBookings { get; set; }
    public decimal TotalRevenue { get; set; }
}

public class RecentActivityDto
{
    public List<AdminUserDto> LatestUsers { get; set; } = new();
    public List<BookingDto> LatestBookings { get; set; } = new();
    public List<ComplaintDto> LatestComplaints { get; set; } = new();
    public List<PaymentDto> LatestPayments { get; set; } = new();
}
