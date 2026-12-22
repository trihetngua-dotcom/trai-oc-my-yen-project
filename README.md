# Trại Ốc Mỹ Yên

App quản lý khách hàng, chăm sóc, đơn hàng online/offline và báo cáo cho Samsung S8+ (Android).
Dữ liệu lưu ngay trong điện thoại, không cần mạng, không cần tài khoản.

## Cấu trúc
- `www/index.html`, `www/css/style.css`, `www/js/app.js`: giao diện và chức năng
- `www/icons/`: logo (`logo.svg`) và icon
- `assets/`: logo và màn hình khởi động để tạo icon app Android
- `capacitor.config.json`, `package.json`: cấu hình đóng gói thành app Android
- `.github/workflows/build-apk.yml`: quy trình để GitHub tự build file APK

## Lấy file APK (miễn phí, không cần cài gì lên máy tính)
1. Tạo tài khoản ở github.com, bấm New repository, đặt tên bất kỳ, chọn Private.
2. Bấm "uploading an existing file", kéo TOÀN BỘ nội dung thư mục này vào, bấm Commit changes.
3. Vào repo, kiểm tra có file `.github/workflows/build-apk.yml`. Nếu không có (thư mục ẩn hay bị bỏ sót):
   bấm Add file > Create new file, gõ tên `.github/workflows/build-apk.yml`, dán nội dung file `build-apk.yml.txt` vào, Commit.
4. Vào tab Actions > Build APK > Run workflow. Chờ khoảng 5 đến 10 phút đến khi có dấu tích xanh.
5. Bấm vào lần chạy đó, kéo xuống mục Artifacts, tải `trai-oc-my-yen-apk`. Giải nén được `app-debug.apk`.
6. Chép file sang điện thoại, mở lên cài. Nếu máy hỏi, cho phép "Cài ứng dụng không rõ nguồn" cho trình duyệt hoặc trình quản lý file.

## Dữ liệu
- Dữ liệu chỉ nằm trên điện thoại. Gỡ app là mất hết.
- Vào Cấu hình > Sao lưu / Khôi phục để lưu file sao lưu và gửi qua Drive hoặc Zalo. Nên làm mỗi tuần.
- File sao lưu của bản chạy trong Claude khôi phục được vào app này.

## Sửa và build lại
Sửa file trong `www/`, đưa lên GitHub, workflow tự build lại APK mới. Cài đè lên bản cũ thì dữ liệu giữ nguyên.
