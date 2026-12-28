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
    public static readonly ErrorCode MENU_ITEM_NOT_FOUND = new(
        1304,
        "Tên mon an khong tim thay.",
        HttpStatusCode.NotFound
    );

    public static readonly ErrorCode MENU_ITEM_NAME_ALREADY_EXISTS = new(
        1305,
        "ten mon an da ton tai",
        HttpStatusCode.BadRequest
    );

    public static readonly ErrorCode MENU_ITEM_IN_USE = new(
        1306,
        "ten mon an dang duoc dung",
        HttpStatusCode.BadRequest
    );

    public static readonly ErrorCode MODIFIER_GROUP_NOT_FOUND = new(
        1307,
        "Không tìm thấy nhóm tùy chọn.",
        HttpStatusCode.NotFound
    );

    public static readonly ErrorCode MODIFIER_GROUP_NAME_ALREADY_EXISTS = new(
        1308,
        "Tên nhóm tùy chọn đã tồn tại trong món ăn này.",
        HttpStatusCode.Conflict
    );

    public static readonly ErrorCode MODIFIER_GROUP_INVALID_SELECTION = new(
        1309,
        "Cấu hình số lượng chọn tối thiểu/tối đa không hợp lệ.",
        HttpStatusCode.BadRequest
    );

    public static readonly ErrorCode MODIFIER_GROUP_IN_USE = new(
        1310,
        "Nhóm tùy chọn đã phát sinh trong đơn hàng, không thể xóa.",
        HttpStatusCode.Conflict
    );

    public static readonly ErrorCode MODIFIER_OPTION_NOT_FOUND = new(
        1311,
        "Không tìm thấy tùy chọn/topping.",
        HttpStatusCode.NotFound
    );

    public static readonly ErrorCode MODIFIER_OPTION_NAME_ALREADY_EXISTS = new(
        1312,
        "Tên tùy chọn đã tồn tại trong nhóm này.",
        HttpStatusCode.Conflict
    );

    public static readonly ErrorCode MODIFIER_OPTION_IN_USE = new(
        1313,
        "Tùy chọn đã phát sinh trong đơn hàng, không thể xóa.",
        HttpStatusCode.Conflict
    );

    public static readonly ErrorCode INGREDIENT_NOT_FOUND = new(
        1314,
        "Không tìm thấy nguyên liệu.",
        HttpStatusCode.NotFound
    );

    public static readonly ErrorCode MODIFIER_OPTION_INVALID_INGREDIENT_DELTA = new(
        1315,
        "Nguyên liệu và định lượng thay đổi phải đi cùng nhau (khác 0).",
        HttpStatusCode.BadRequest
    );

    public static readonly ErrorCode MENU_ITEM_HAS_MODIFIER_GROUPS = new(
        1316,
        "Món ăn đang chứa nhóm tùy chọn/topping, không thể xóa. Vui lòng tắt trạng thái bán thay thế.",
        HttpStatusCode.Conflict
    );

    public static readonly ErrorCode MODIFIER_GROUP_HAS_OPTIONS = new(
        1317,
        "Nhóm tùy chọn đang chứa tùy chọn/topping con, không thể xóa. Vui lòng xóa hết tùy chọn bên trong hoặc tắt trạng thái bán thay thế.",
        HttpStatusCode.Conflict
    );
}
