# U6 v2 review (độc lập; không numpy, soi bằng mắt + đối chiếu log)
Điểm: 1 Hợp đồng 2,0 | 2 Lối đi 1,5 | 3 Sống 1,5 (cap: ảnh tĩnh + strip, không xem ảnh động) | 4 Chất liệu 2,0 | 5 Hiệu năng 1,0  => 8,0 / 10. ĐẠT (> 7,5), không tiêu chí < 1, TC2 = 1,5.
Lưu ý: TC5 đang ở mức tối thiểu; nếu coi C7 FAIL là "dưới ngân sách" thì TC5 = 0,5 và tổng 7,5 = CHƯA ĐẠT. Tôi chấm 1,0 vì khung chậm là 1/13 điểm, 34-55 ms, đổi chỗ giữa các lượt, 12 điểm còn lại <= 7,8 ms, Electron 13 điểm 144 fps (tin log).
Lỗi 1 (thác): ĐÃ SỬA. m2d_u6_fall_on thấy thác trắng-xanh rõ chảy dọc, bọt ở chân thác, nối liền suối qua cầu. frames4: 4 khung khác nhau, vệt dài đi xuống, tự nhiên, hợp tranh. Răng cưa mép phải (exposure): không lộ ở ảnh thường.
Lỗi 2 (hiệu năng): log khớp báo cáo: full_run_1/2 đều C7 FAIL (worst 34,4 ms ở lượt 2); mọi bước khác PASS; Electron C8 PASS, 13 điểm 144 fps, worst 8,0 ms, C3 PASS. Vẫn là FAIL của cổng C7.
Lỗi 3 (tán): ĐÃ SỬA. edge_top_left: cả đội thấy rõ. edge_under_crowns (chỗ cũ) đội mờ nhẹ dưới tán nhưng đọc được. p2_behind và các ảnh khác: cây không biến mất, không sai lớp thấy được (chưa xem p3/p4/dense một-một, chỉ p2).
Lỗi 4 (bờ): rim_fall_band / rim_pond_band: viền hồng (khác biệt) chỉ rải rác vài px trong nước, bờ/đá/cỏ không trượt. Chưa xem shore_off.
Soát lại: 8 edge không vệt kéo dãn (xem edge_top_left; các ảnh khác chỉ xem v1). edge_wide_right: dải tối chuyển mềm, thác chảy thấy rõ.
Lỗi còn lại, nặng -> nhẹ:
1. C7 trình duyệt FAIL mỗi lượt vì một khung chậm 34-55 ms (GC); lượt sau chạy máy yên, bắt khung bằng profiler.
2. edge_wide_right: nhãn nổi "Hạ kẻ canh khu để mở cổ..." bị cắt bởi dải tối ngoài tranh ở mép phải; nên kẹp nhãn vào trong tranh.
3. Răng cưa nhỏ mép phải thác chỉ ở ảnh phơi sáng; theo dõi.
Không kiểm được: ảnh động thực tế (TC3 cap 1,5), shore_off, lobe_*, p3/p4/dense chi tiết, 7 trong 8 ảnh edge của v2, số đo bằng máy.
