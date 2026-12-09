namespace RestaurantPos.Api.Shared.Exceptions;

public class AppException : Exception
{
    public IErrorCode ErrorCode { get; }

    public AppException(IErrorCode errorCode)
        : base(errorCode.Message)
    {
        ErrorCode = errorCode;
    }
}
