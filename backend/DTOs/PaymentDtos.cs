using System.ComponentModel.DataAnnotations;

namespace RideSharingApi.DTOs;

public class CreatePaymentRequest
{
    [Required] public int BookingId { get; set; }
    [Required] public string Method { get; set; } = string.Empty;
}

public class PaymentDto
{
    public int Id { get; set; }
    public int BookingId { get; set; }
    public decimal Amount { get; set; }
    public string Method { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime TransactionDate { get; set; }
}
