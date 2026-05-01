using RideSharingApi.Models;
using System.Security.Claims;

namespace RideSharingApi.Services;

public interface IJwtService
{
    string GenerateToken(User user);
    int GetUserId(ClaimsPrincipal principal);
}
