using System.Net;

namespace RestaurantPos.Api.Shared.Exceptions;

public record ErrorCode(int Code, string Message, HttpStatusCode StatusCode) : IErrorCode;
