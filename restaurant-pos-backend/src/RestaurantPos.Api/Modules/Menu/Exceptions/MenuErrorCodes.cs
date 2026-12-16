using System.Net;
using RestaurantPos.Api.Shared.Exceptions;

namespace RestaurantPos.Api.Modules.Menu.Exceptions;

public static class MenuErrorCodes
{
    public static readonly ErrorCode CATEGORY_NOT_FOUND = new(
        1301,
        "MENU_CATEGORY_NOT_FOUND",
        HttpStatusCode.NotFound
    );

    public static readonly ErrorCode CATEGORY_NAME_ALREADY_EXISTS = new(
        1302,
        "Tên danh mục món ăn đã tồn tại.",
        HttpStatusCode.Conflict
    );

    public static readonly ErrorCode CATEGORY_HAS_MENU_ITEMS = new(
        1303,
        "Danh mục đang chứa món ăn, không thể xóa. Vui lòng tắt trạng thái hoạt động thay thế.",
        HttpStatusCode.BadRequest
    );
}
