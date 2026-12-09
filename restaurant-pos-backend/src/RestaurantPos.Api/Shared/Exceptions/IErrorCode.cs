using System.Net;

namespace RestaurantPos.Api.Shared.Exceptions;

public interface IErrorCode
{
    int Code { get; }

    string Message { get; }

    HttpStatusCode StatusCode { get; }
}
