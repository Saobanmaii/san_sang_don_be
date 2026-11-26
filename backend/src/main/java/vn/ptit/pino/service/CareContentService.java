package vn.ptit.pino.service;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import vn.ptit.pino.dto.ContentDtos.*;

@Service
public class CareContentService {

    private static final SourceCitation SRC_BYT = new SourceCitation(
            "Bộ Y tế Việt Nam — Hướng dẫn chăm sóc sức khỏe trẻ sơ sinh",
            "https://moh.gov.vn"
    );
    private static final SourceCitation SRC_BVN = new SourceCitation(
            "Bệnh viện Nhi Trung ương — Cẩm nang chăm sóc & sơ cứu trẻ nhỏ",
            "https://benhviennhitrunguong.gov.vn"
    );
    private static final SourceCitation SRC_WHO = new SourceCitation(
            "WHO & UNICEF — Newborn and Infant Care Guidelines",
            "https://www.who.int"
    );
    private static final SourceCitation SRC_AHA = new SourceCitation(
            "Hội Tim mạch & Nhi khoa Hoa Kỳ (AHA / AAP) — Pediatric First Aid & Safe Sleep",
            "https://cpr.heart.org"
    );
    /**
     * Nguồn riêng cho bước ấn ngực 2 ngón (trẻ < 1 tuổi), khớp bài tập VR.
     * Không ghi AHA ở bước này: AHA 2025 khuyến cáo gót 1 bàn tay (xem docs/CAN-CHOT.md).
     */
    private static final String SRC_TWO_FINGER = "Hội Chữ thập đỏ Hoa Kỳ · Bộ Y tế";

    private static final String IMG_HEIMLICH_TODDLER = "/images/app/baloom/emg-heimlich-toddler.png";

    // =========================================================================
    // 1. BÉ KHÓC MÃI, PHẢI LÀM SAO?
    // =========================================================================
    public CryingGuideResponse getCryingGuide(int ageWeeks) {
        String summary = ageWeeks <= 14
                ? "Ở giai đoạn 0–3 tháng, bé khóc nhiều về chiều tối là hiện tượng sinh lý rất thường gặp (khóc dạ đề / quá tải kích thích). Bố mẹ hít sâu và kiểm tra lần lượt 4 điều nhỏ dưới đây nhé."
                : "Bé trên 3 tháng thường khóc do gắt ngủ, mọc răng, khó chịu ở bụng hoặc đang bước vào tuần phát triển kỹ năng mới.";

        List<QuickCheckItem> checks = List.of(
                new QuickCheckItem("hungry", "Bé đói bụng", "Cữ bú gần nhất đã cách 2–3 giờ, bé hay quay đầu tìm ti hoặc mút tay?", "Cho bé bú thử một cữ nhỏ, giữ đầu bé cao hơn thân."),
                new QuickCheckItem("diaper", "Tã ướt hoặc hăm", "Sờ vạch báo đầy hoặc kiểm tra nếp bẹn bé có bị ửng đỏ không?", "Thay tã sạch, thấm khô nhẹ nhàng bằng khăn mềm."),
                new QuickCheckItem("burp", "Đầy hơi, cần vỗ ợ", "Bé khóc ưỡn lưng, co chân lên bụng ngay sau khi bú?", "Bế bé tựa vai hoặc úp cẳng tay vỗ lưng nhẹ 3–5 phút để thoát hơi."),
                new QuickCheckItem("temp", "Nóng / Lạnh hoặc quấn chật", "Sờ sau gáy bé xem có đổ mồ hôi hay lạnh không? Kiểm tra sợi tóc quấn ngón tay/chân.", "Giữ phòng 26–28°C, mặc 1 lớp thoáng mát hơn người lớn cảm thấy một chút.")
        );

        List<SoothingStep> steps = List.of(
                new SoothingStep(1, "Quấn kén vừa tay (Swaddle)", "Quấn khăn mỏng ôm gọn hai tay để bé không giật mình (nhưng giữ phần hông và chân rộng rãi). Bỏ quấn khi bé bắt đầu biết lật.", "cradle_hold", 55),
                new SoothingStep(2, "Bế nghiêng hoặc úp dọc cẳng tay", "Đỡ trọn cổ và đầu bé trên cẳng tay, đặt bé nằm nghiêng áp nhẹ vào ngực bố mẹ để giảm áp lực đầy hơi ở bụng.", "burp_spitup", 60),
                new SoothingStep(3, "Bật tiếng ru 'Shhh' đều nhịp", "Âm thanh trắng giống tiếng mạch máu trong bụng mẹ giúp hệ thần kinh bé dịu lại ngay. Để loa cách đầu bé ít nhất 1,5 m ở âm lượng vừa phải.", "cradle_hold", 65),
                new SoothingStep(4, "Đung đưa chậm & Nhẹ nhàng", "Nhún nhẹ theo nhịp 60 lần/phút, tuyệt đối KHÔNG rung lắc mạnh (phòng hội chứng rung lắc ở trẻ nhỏ). Khi bé thiu thiu ngủ, đặt bé nằm ngửa trong cũi trống.", "safe_sleep_crib", 60)
        );

        List<String> redFlags = List.of(
                "Trẻ dưới 3 tháng sốt từ 38°C trở lên (đo ở nách/hậu môn)",
                "Bé khóc thét khác thường, khóc yếu lả, li bì khó đánh thức",
                "Khóc kèm nôn vọt thành tia, bụng chướng cứng, đi ngoài ra máu",
                "Môi tái, thở nhanh rút lõm lồng ngực hoặc bỏ bú liên tục"
        );

        return new CryingGuideResponse(
                ageWeeks,
                summary,
                checks,
                steps,
                redFlags,
                "Nếu bé đã an toàn mà bạn thấy quá kiệt sức hoặc căng thẳng: hãy đặt bé nằm ngửa trong cũi trống an toàn, bước sang phòng bên cạnh hít thở sâu 5 phút hoặc nhờ vợ/chồng đổi ca. Nghỉ 5 phút giúp cả bố mẹ và bé đều an toàn.",
                "Tổng hợp từ Bộ Y tế Việt Nam, Bệnh viện Nhi Trung ương & AAP"
        );
    }

    // =========================================================================
    // 2. HỎI ĐÁP NỬA ĐÊM (CÓ LỌC CỜ ĐỎ + NGUỒN CHUẨN)
    // =========================================================================
    public List<QaSuggestionDto> getQaSuggestions(String stage, int ageWeeks) {
        if ("PREGNANCY".equalsIgnoreCase(stage)) {
            return List.of(
                    new QaSuggestionDto("p1", "Trước khi sinh nên tập những thao tác tay nào trước?", "Chuẩn bị"),
                    new QaSuggestionDto("p2", "Cũi ngủ của trẻ sơ sinh có nên đặt gối và thú bông không?", "Giấc ngủ"),
                    new QaSuggestionDto("p3", "Cách bế trẻ sơ sinh đỡ cổ đúng để không đau bé?", "Cách bế"),
                    new QaSuggestionDto("p4", "Khi nào bé bị sặc sữa cần vỗ lưng ấn ngực?", "Sơ cứu")
            );
        }
        return List.of(
                new QaSuggestionDto("q1", "Bé bị trớ sữa qua mũi lúc nửa đêm phải xử lý sao?", "Bú & Trớ"),
                new QaSuggestionDto("q2", "Bé 2 tháng mấy ngày chưa đi ngoài có bình thường không?", "Tiêu hóa"),
                new QaSuggestionDto("q3", "Bé sốt bao nhiêu độ thì cần đi bệnh viện ngay?", "Sốt & Co giật"),
                new QaSuggestionDto("q4", "Bé hay vặn mình, giật mình khóc thét lúc ngủ có sao không?", "Giấc ngủ"),
                new QaSuggestionDto("q5", "Bé bị ngã từ giường xuống cần theo dõi dấu hiệu gì?", "Sự cố ngã")
        );
    }

    public QaAskResponse askQuestion(QaAskRequest req) {
        String raw = req.question() == null ? "" : req.question();
        String q = normalize(raw);
        int ageWeeks = req.ageWeeks() != null ? req.ageWeeks() : 6;

        // 1. Bộ lọc Cờ Đỏ ưu tiên số 1
        boolean emergency = containsAny(q,
                "tim tai", "tim moi", "ngung tho", "khong tho", "kho tho", "rut lom",
                "co giat", "giat minh lien tuc mat tron", "bat tinh", "li bi", "kho danh thuc",
                "non vot", "hoc nang", "sac khong khoc", "thop phong", "chay mau nhieu"
        ) || (ageWeeks < 13 && containsAny(q, "sot 38", "sot 39", "sot 40", "sot cao"));

        if (emergency) {
            // Chỉ co giật và sặc/hóc dưới 1 tuổi có tư thế 3D phù hợp. Các cờ đỏ khác (thóp phồng, chảy máu,
            // tím tái chưa rõ nguyên nhân, sốt sơ sinh...) để rỗng: gợi ý nhầm 3D vỗ lưng có thể khiến bố mẹ
            // làm sai. App dẫn sang Tab Cấp cứu để phân nhánh.
            String pose = "";
            if (mentions(q, "co giat")) {
                pose = "fever_recovery";
            } else if (req.ageWeeks() != null && ageWeeks < 52 && mentions(q,
                    "sac sua", "bi sac", "sac tim", "sac khong khoc", "hoc nang", "hoc di vat", "hoc sua", "bi hoc")) {
                pose = "choking_back_blow";
            }
            return new QaAskResponse(
                    true,
                    "CẢNH BÁO CỜ ĐỎ: Câu hỏi có dấu hiệu nguy hiểm cần cấp cứu hoặc đi viện ngay lập tức! Gọi 115 nếu bé khó thở, tím tái, co giật hoặc trẻ dưới 3 tháng sốt ≥ 38°C.",
                    "Cần đưa bé đi khám cấp cứu / Gọi 115 ngay",
                    "Với các dấu hiệu như tím tái, khó thở, co giật, lờ đờ khó đánh thức, nôn vọt hoặc trẻ dưới 3 tháng bị sốt từ 38°C trở lên, bố mẹ không tự theo dõi tại nhà mà cần gọi 115 hoặc đưa bé tới cơ sở y tế gần nhất ngay.",
                    List.of(
                            "Giữ bình tĩnh và gọi 115 hoặc người nhà chuẩn bị xe ngay lập tức",
                            "Nếu bé sặc/hóc không khóc được: đặt úp cẳng tay đầu thấp → 5 vỗ lưng, 5 ấn ngực",
                            "Nếu bé co giật: đặt nằm nghiêng an toàn, bấm giờ cơn giật, không nhét gì vào miệng bé",
                            "Ghi nhớ thời điểm xuất hiện triệu chứng và nhiệt độ đo được để báo bác sĩ"
                    ),
                    List.of("Đi viện ngay lập tức — không chờ tới sáng"),
                    List.of(SRC_BVN, SRC_AHA),
                    pose
            );
        }

        // 2. Đối chiếu kho nội dung chuẩn y khoa
        if (containsAny(q, "tro", "oc sua", "sac", "mui")) {
            return new QaAskResponse(
                    false, null,
                    "Xử lý khi bé trớ sữa hoặc sữa trào lên mũi",
                    "Trẻ dưới 6 tháng có van dạ dày còn non nên rất dễ trớ sữa. Điều quan trọng nhất là giúp sữa chảy ra ngoài theo trọng lực, tránh để bé hít ngược vào đường thở.",
                    List.of(
                            "Lập tức nghiêng đầu bé sang một bên (hoặc úp nhẹ bé lên cẳng tay đầu thấp hơn thân)",
                            "Dùng khăn xô mềm lau sạch miệng rồi hút nhẹ mũi bằng bóng hút mềm nếu sữa tràn mũi",
                            "Bình tĩnh chờ 10–15 phút cho bé ổn định, không ép bú lại ngay lập tức",
                            "Các cữ sau chia nhỏ lượng sữa và vỗ ợ hơi sau mỗi 5–10 phút bú"
                    ),
                    List.of("Bé tím môi, ho sặc dữ dội không dứt hoặc thở khò khè kéo dài", "Trớ vọt thành tia liên tục, chất trớ có màu xanh vàng hoặc lẫn máu"),
                    List.of(SRC_BVN, SRC_BYT),
                    "burp_spitup"
            );
        }

        if (containsAny(q, "sot", "nhiet do", "nong dau", "co giat")) {
            return new QaAskResponse(
                    false, null,
                    "Theo dõi thân nhiệt và hạ sốt an toàn cho bé",
                    "Nhiệt độ đo nách từ 38°C trở lên được coi là sốt. Với trẻ dưới 3 tháng tuổi, MỌI cơn sốt ≥ 38°C đều cần đi khám bác sĩ ngay, không tự ý dùng thuốc hạ sốt tại nhà.",
                    List.of(
                            "Nới lỏng quần áo, mặc đồ cotton mỏng thoáng, giữ phòng mát 26–28°C",
                            "Cho bé bú mẹ hoặc uống nước nhiều hơn bình thường (chỉ uống thêm nước nếu bé > 6 tháng)",
                            "Chườm khăn ấm (không dùng nước đá, không cồn) vào trán, nách, bẹn nếu bé khó chịu",
                            "Với trẻ > 3 tháng sốt ≥ 38,5°C: dùng hạ sốt theo đúng liều cân nặng bác sĩ đã kê"
                    ),
                    List.of("Trẻ dưới 3 tháng sốt từ 38°C trở lên", "Sốt cao trên 39°C không hạ, sốt quá 48 giờ, phát ban, bỏ bú hoặc co giật"),
                    List.of(SRC_BVN, SRC_WHO),
                    "fever_recovery"
            );
        }

        if (containsAny(q, "nga", "roi", "dap dau", "giuong")) {
            return new QaAskResponse(
                    false, null,
                    "Theo dõi bé sau khi bị ngã giường hoặc bàn thay tã",
                    "Ngã là sự cố phổ biến nhất ở trẻ nhỏ (31% phụ huynh từng gặp). Hãy quan sát ngay tri giác của bé trước khi bế lên đột ngột.",
                    List.of(
                            "Kiểm tra bé có tỉnh táo, khóc ngay được không và nhìn nhanh xem có vết chảy máu hay sưng bầm lớn không",
                            "Nếu bé tỉnh táo, ôm vỗ về nhẹ nhàng và chườm mát bọc khăn lên vết sưng trong 10–15 phút",
                            "Theo dõi sát bé trong 24–48 giờ tiếp theo (giữ lịch sinh hoạt bình thường, vẫn đánh thức kiểm tra nhẹ nếu bé ngủ sâu)"
                    ),
                    List.of("Bé bất tỉnh dù chỉ vài giây, khóc thét không dứt hoặc lờ đờ bất thường", "Nôn ói từ 2 lần trở lên, chảy dịch/máu ở mũi tai, đồng tử 2 bên không đều hoặc thóp phồng"),
                    List.of(SRC_BVN, SRC_AHA),
                    "cradle_hold"
            );
        }

        if (containsAny(q, "di ngoai", "phan", "tao bon", "ta", "tieu")) {
            return new QaAskResponse(
                    false, null,
                    "Tần suất đi ngoài và màu phân của trẻ sơ sinh",
                    "Bé bú mẹ hoàn toàn từ tuần thứ 6 trở đi có thể đi ngoài 3–5 ngày mới 1 lần nhưng phân vẫn mềm sệt, vàng tươi — đó thường là do bé hấp thu tốt (giãn ruột sinh lý), không phải táo bón.",
                    List.of(
                            "Quan sát độ mềm của phân (mềm sệt là bình thường; khô cứng dạng viên mới là táo bón)",
                            "Xoa bụng nhẹ theo chiều kim đồng hồ và tập động tác đạp xe chân nhẹ nhàng cho bé",
                            "Đếm số tã ướt: trẻ sơ sinh khỏe mạnh có ít nhất 6 tã ướt/ngày, nước tiểu trong hoặc vàng nhạt"
                    ),
                    List.of("Phân có màu trắng bạc như phấn, đen hắc ín (sau tuần đầu) hoặc có vệt máu đỏ", "Bụng bé chướng căng cứng, nôn trớ nhiều hoặc không đi tiểu trên 6–8 tiếng"),
                    List.of(SRC_BYT, SRC_WHO),
                    "cradle_hold"
            );
        }

        if (containsAny(q, "ngu", "cui", "van minh", "giat minh", "goi", "chan")) {
            return new QaAskResponse(
                    false, null,
                    "Bé hay vặn mình & Nguyên tắc giấc ngủ an toàn",
                    "Trẻ dưới 3 tháng vặn mình, rướn người, giật mình nhẹ khi chuyển giấc là phản xạ thần kinh bình thường (phản xạ Moro), không phải do thiếu chất nếu bé vẫn bú và tăng cân tốt.",
                    List.of(
                            "Luôn đặt bé nằm ngửa trên bề mặt đệm phẳng, chắc chắn",
                            "Giữ cũi hoàn toàn trống: KHÔNG gối cao, KHÔNG chăn rời dày, KHÔNG thú bông hay quây cũi mềm",
                            "Có thể dùng túi ngủ vừa cỡ hoặc quấn kén mỏng (ngừng quấn khi bé bắt đầu biết xoay/lật)"
                    ),
                    List.of("Bé vặn mình kèm khóc thét kéo dài, nôn trớ nhiều, chậm tăng cân hoặc có cơn co giật nhắm mắt không dứt khi chạm tay giữ nhẹ"),
                    List.of(SRC_AHA, SRC_BYT),
                    "safe_sleep_crib"
            );
        }

        return new QaAskResponse(
                false, null,
                "Hướng dẫn chung từ nguồn y khoa chuẩn",
                "Mình chỉ trả lời dựa trên kho tài liệu đã kiểm chứng (Bộ Y tế, Bệnh viện Nhi Trung ương, WHO, AHA) để tránh thông tin sai lệch. Với câu hỏi \"" + raw + "\", bạn có thể kiểm tra đối chiếu nhanh theo tuổi bé ở mục 'Có bình thường không?' hoặc xem tư thế thao tác 3D trực quan nhé.",
                List.of(
                        "Kiểm tra nhanh 3 chỉ số cốt lõi: Bé có tỉnh táo không? Bú đủ không? Thân nhiệt dưới 37,5°C không?",
                        "Nếu bé đang quấy khóc, mở ngay mục 'Bé khóc mãi' để đi theo 4 bước kiểm tra & bật tiếng ru Shhh",
                        "Nếu thấy bất kỳ dấu hiệu bất thường nào khiến bố mẹ bất an, hãy liên hệ bác sĩ nhi khoa để được tư vấn trực tiếp"
                ),
                List.of("Bé sốt ≥ 38°C (với trẻ < 3 tháng), bỏ bú, thở mệt hoặc li bì"),
                List.of(SRC_BYT, SRC_BVN),
                "cradle_hold"
        );
    }

    // =========================================================================
    // 3. BÉ THẾ NÀY CÓ BÌNH THƯỜNG KHÔNG?
    // =========================================================================
    public NormalityCheckResponse getNormalityCheck(int ageWeeks) {
        if (ageWeeks <= 4) {
            return new NormalityCheckResponse(ageWeeks, "0 – 4 tuần tuổi (Sơ sinh)", List.of(
                    new NormalityCategoryDto("feeding", "Cữ bú & Lượng sữa",
                            List.of("Bú 8–12 cữ/ngày (cách nhau 2–3 giờ kể cả ban đêm)", "Nuốt đều, có thể ngủ thiếp nhẹ cuối cữ bú", "Sau tuần đầu lấy lại cân nặng lúc sinh và tăng 150–200g/tuần"),
                            List.of("Ngủ li bì quá 4 giờ không chịu dậy bú", "Bỏ bú từ 2 cữ liên tiếp hoặc bú rất yếu, mệt mỏi"),
                            "WHO & Bộ Y tế"),
                    new NormalityCategoryDto("sleep", "Giấc ngủ & Vặn mình",
                            List.of("Ngủ 16–18 giờ/ngày chia thành nhiều giấc ngắn 1–3 tiếng", "Hay vặn mình, rướn người, giật mình nhẹ khi chuyển giấc", "Thở hơi không đều nhẹ rồi tự đều lại (nhịp thở sơ sinh)"),
                            List.of("Ngủ li bì gọi không phản ứng, chân tay mềm nhũn", "Thở nhanh > 60 lần/phút, cánh mũi phập phồng hoặc rút lõm ngực"),
                            "AAP & BV Nhi TW"),
                    new NormalityCategoryDto("diaper", "Tã & Màu phân",
                            List.of("Từ ngày thứ 5 trở đi: ít nhất 6 tã ướt nước tiểu trong/vàng nhạt mỗi ngày", "Phân chuyển từ đen xanh (phân su) sang vàng hoa cải, mềm lợn cợn"),
                            List.of("Tã khô hoàn toàn quá 6 giờ", "Phân màu trắng nhạt như phấn, đỏ có máu hoặc đen sậm sau ngày thứ 5"),
                            "Bộ Y tế Việt Nam"),
                    new NormalityCategoryDto("skin_temp", "Da, Rốn & Thân nhiệt",
                            List.of("Nhiệt độ nách bình thường: 36,5°C – 37,4°C", "Vàng da nhẹ ở mặt/ngực từ ngày 3–10, bé vẫn bú khỏe", "Cuống rốn khô dần và rụng trong 7–14 ngày"),
                            List.of("Sốt ≥ 38°C hoặc hạ thân nhiệt < 36°C (cần đi viện ngay!)", "Vàng da lan xuống lòng bàn tay, bàn chân hoặc kèm lờ đờ", "Chân rốn sưng đỏ, chảy mủ có mùi hôi"),
                            "Bệnh viện Nhi Trung ương")
            ));
        }
        if (ageWeeks <= 14) {
            return new NormalityCheckResponse(ageWeeks, "1 – 3 tháng tuổi", List.of(
                    new NormalityCategoryDto("feeding", "Cữ bú & Trớ sữa",
                            List.of("Bú 7–9 cữ/ngày, lượng sữa mỗi cữ tăng dần (90–120 ml nếu bú bình)", "Hơi trớ một ít sữa sau bú nhưng bé vẫn vui vẻ, tăng cân đều"),
                            List.of("Trớ vọt thành tia mạnh sau hầu hết các cữ", "Khóc ưỡn người từ chối bú kéo dài, không tăng cân"),
                            "WHO & BV Nhi TW"),
                    new NormalityCategoryDto("sleep", "Giấc ngủ & Khóc chiều tối",
                            List.of("Ngủ 14–17 giờ/ngày, bắt đầu có giấc đêm dài hơn (4–5 giờ)", "Có thể quấy khóc nhiều hơn vào khung 17h–21h (đỉnh điểm quanh tuần 6–8 rồi giảm dần)"),
                            List.of("Khóc thét đau đớn không dứt kèm sốt hoặc bỏ bú", "Ngủ ngáy to bất thường, thở gắng sức"),
                            "AAP"),
                    new NormalityCategoryDto("diaper", "Tã & Giãn ruột sinh lý",
                            List.of("Ít nhất 6 tã ướt mỗi ngày", "Bé bú mẹ hoàn toàn có thể 2–5 ngày mới đi ngoài 1 lần nhưng phân vẫn mềm vàng"),
                            List.of("Phân lỏng toàn nước nhiều lần liên tiếp gây khô môi, trũng mắt", "Phân lẫn máu, nhầy mũi hoặc phân trắng bạc"),
                            "Bộ Y tế Việt Nam"),
                    new NormalityCategoryDto("motor_crying", "Vận động & Phản xạ",
                            List.of("Bắt đầu biết cười đáp lại khi bố mẹ nói chuyện (từ tuần 6)", "Nằm sấp lúc thức có thể nhấc nhẹ đầu lên vài giây"),
                            List.of("Không giật mình với tiếng động lớn, không nhìn theo mặt bố mẹ ở mốc 3 tháng", "Chân tay quá cứng đờ hoặc quá mềm nhũn"),
                            "Bộ Y tế & WHO")
            ));
        }
        if (ageWeeks <= 52) {
            return new NormalityCheckResponse(ageWeeks, "4 – 12 tháng tuổi (Lật, Bò & Ăn dặm)", List.of(
                    new NormalityCategoryDto("feeding", "Sữa & Ăn dặm (từ 6 tháng)",
                            List.of("Từ 6 tháng bắt đầu tập ăn dặm 1–2 bữa/ngày, sữa vẫn là nguồn dinh dưỡng chính", "Bé có thể ọe nhẹ (gag reflex) khi tập nhai thức ăn thô — khác với hóc nghẹn"),
                            List.of("Ho sặc im lặng, tím tái khi ăn (Hóc dị vật — sơ cứu ngay!)", "Nổi mề đay, sưng môi, nôn nhiều sau khi thử món mới (dị ứng)"),
                            "WHO & BV Nhi TW"),
                    new NormalityCategoryDto("sleep", "Giấc ngủ & Giai đoạn hay bám mẹ",
                            List.of("Ngủ 12–15 giờ/ngày (2–3 giấc ngày + giấc đêm dài hơn)", "Thường khó ngủ tạm thời quanh tháng 4 và tháng 8 khi tập lật/bò/đứng"),
                            List.of("Ngừng thở khi ngủ, đổ mồ hôi đầm đìa kèm thở nhanh bất thường"),
                            "AAP"),
                    new NormalityCategoryDto("motor_crying", "Vận động & An toàn chống ngã",
                            List.of("4–6 tháng: biết lật; 7–9 tháng: ngồi vững, trườn bò; 10–12 tháng: vịn đứng", "Rất thích cho đồ vật vào miệng khám phá"),
                            List.of("Ngã đập đầu kèm nôn ói, lờ đờ hoặc sưng mềm vùng đầu", "Không biết lật ở 6 tháng hoặc không tự ngồi ở 9 tháng"),
                            "Bộ Y tế Việt Nam")
            ));
        }
        return new NormalityCheckResponse(ageWeeks, "1 – 3 tuổi (Tập đi & Khám phá)", List.of(
                new NormalityCategoryDto("feeding", "Ăn uống & Phòng hóc",
                        List.of("Ăn 3 bữa chính + 2 bữa phụ cùng gia đình, thích tự xúc ăn", "Có giai đoạn biếng ăn sinh lý vài ngày rồi ăn lại bình thường"),
                        List.of("Sụt cân, mệt mỏi kéo dài hoặc hóc thức ăn tròn trơn (hạt, thạch, xúc xích)"),
                        "Bộ Y tế & WHO"),
                new NormalityCategoryDto("skin_temp", "Sốt & Phòng co giật",
                        List.of("Bé đi nhà trẻ hay cảm cúm nhẹ, sốt nhẹ < 38,5°C vẫn chơi đùa được"),
                        List.of("Sốt cao co giật (đặt nằm nghiêng an toàn, bấm giờ, gọi 115 nếu giật > 5 phút)", "Sốt phát ban không mất khi ấn kính, cứng cổ, nôn nhiều"),
                        "Bệnh viện Nhi Trung ương")
        ));
    }

    // =========================================================================
    // 4. LỘ TRÌNH MANG BẦU -> 3 TUỔI + THẺ BỎ TÚI 5 GIÂY
    // =========================================================================
    public List<MilestoneDto> getMilestones(String stage, int ageWeeks) {
        if ("PREGNANCY".equalsIgnoreCase(stage)) {
            return List.of(
                    new MilestoneDto(
                            "preg-t1", "PREGNANCY", "Tuần 4 – 13 · Tam cá nguyệt 1",
                            "Làm quen thai kỳ & Giữ sức khỏe cho Mẹ",
                            "Mẹ thường nghén, mệt và nhạy cảm mùi — đây là lúc Bố đồng hành cùng Mẹ lập kế hoạch chăm sóc.",
                            List.of("Bổ sung axit folic, khám mốc độ mờ da gáy tuần 11–13", "Tìm hiểu trước các kỹ năng cơ bản để không quá tải ở tháng cuối"),
                            List.of("Chia nhỏ bữa ăn cho mẹ bầu, ngủ đủ giấc", "Lưu sẵn danh sách cơ sở y tế gần nhà"),
                            List.of(),
                            "Làm quen phòng 3D & Cách bế đỡ cổ sơ sinh",
                            new PocketTipDto("Mẹ bầu có cần tập bế em bé trước khi sinh không?", "Có! 79% bố mẹ chỉ xem video nhưng khi bế con thật vẫn rất run tay. Tập trước trên mô hình 3D hoặc góc VR giúp cơ tay quen cảm giác đỡ gáy bé.", "cradle_hold"),
                            "/images/app/hero-home.png",
                            "Bộ Y tế — Chăm sóc trước sinh"
                    ),
                    new MilestoneDto(
                            "preg-t2", "PREGNANCY", "Tuần 14 – 27 · Tam cá nguyệt 2",
                            "Giai đoạn khỏe nhất — Cả Bố & Mẹ bắt đầu tập tay!",
                            "Mẹ hết nghén, đi lại nhẹ nhàng — thời điểm vàng để hai vợ chồng ghé góc VR tại cửa hàng Mẹ & Bé hoặc bệnh viện tập thử.",
                            List.of("Bé bắt đầu máy (đạp nhẹ) rõ hơn từ tuần 18–22", "Chuẩn bị góc cũi ngủ an toàn cho bé: phẳng, trống, không gối mềm"),
                            List.of("Tập tư thế bế nâng đầu-cổ và đặt bé vào cũi an toàn", "Xem trước quy tắc ngủ an toàn để tránh mua đồ thừa gây nguy hiểm trong cũi"),
                            List.of(),
                            "Dỗ bé khóc & Đặt bé ngủ an toàn trong cũi",
                            new PocketTipDto("Có nên mua bộ quây cũi và gối chặn bông dày cho trẻ sơ sinh không?", "Không nên! Cũi an toàn nhất chỉ có nệm phẳng bọc ga vừa khít — gối mềm và thú bông làm tăng nguy cơ ngạt đường thở của bé.", "safe_sleep_crib"),
                            "/images/app/lesson-ngu-an-toan.png",
                            "AAP Safe Sleep & Bộ Y tế"
                    ),
                    new MilestoneDto(
                            "preg-t3", "PREGNANCY", "Tuần 28 – 40 · Tam cá nguyệt 3",
                            "Nước rút Sẵn Sàng Đón Bé — Thuần thục Sơ cứu & Vỗ ợ hơi",
                            "Còn vài tuần nữa đón con: hãy để Bố tập kỹ nhất bài sặc sữa và vỗ ợ hơi vì những ngày đầu sau sinh Bố là người trực đêm chính!",
                            List.of("Chuẩn bị giỏ đồ đi sinh và cài sẵn App để dùng offline lúc vào viện", "Tập phản xạ xử lý trớ sữa, sặc sữa trước khi chuyện thật xảy ra"),
                            List.of("Ôn nhanh mô hình 3D tư thế đầu thấp hơn ngực khi vỗ lưng", "Khi bé chào đời, chỉ cần bấm nút 'Nhập ngày sinh' trên App để chuyển sang chế độ Trợ lý Chăm Bé!"),
                            List.of(),
                            "Sơ cứu bé sặc sữa (5 Vỗ Lưng – 5 Ấn Ngực) & Vỗ ợ hơi",
                            new PocketTipDto("Khi bé mới sinh bị sặc sữa, điều ĐẦU TIÊN bố mẹ cần làm là gì?", "Đặt bé nằm sấp dọc cẳng tay, giữ ĐẦU THẤP HƠN NGỰC rồi vỗ dứt khoát 5 cái giữa hai bả vai. Tuyệt đối không dốc ngược chân hay cho uống nước.", "choking_back_blow"),
                            "/images/app/lesson-so-cuu-sac-sua.png",
                            "AHA / Bệnh viện Nhi Trung ương"
                    )
            );
        }

        return List.of(
                new MilestoneDto(
                        "post-0-3m", "POSTPARTUM", "0 – 3 tháng tuổi (Tuần 1 – 14)",
                        "Tam cá nguyệt thứ 4: Dỗ khóc, Vỗ ợ hơi & Sặc sữa",
                        "Giai đoạn phát triển & bé hay bám mẹ: quanh tuần 5, 8 và 12 (tính theo ngày dự sinh) nhiều bé bám mẹ và khó ngủ hơn — thường là bé đang học giác quan mới. Nếu kèm sốt, bỏ bú hoặc lờ đờ thì cần đi khám.",
                        List.of("Tuần 6–8: Bé hay khóc vào chiều tối, bắt đầu biết cười đáp lại", "Hệ tiêu hóa còn non nên dễ vặn mình, ợ hơi và trớ sữa sau cữ bú"),
                        List.of("Tập nhận biết sớm dấu hiệu buồn ngủ sau 45–90 phút thức để dỗ trước khi bé gắt ngủ", "Vỗ ợ hơi sau mỗi cữ bú và giữ bé nằm ngửa trong cũi trống"),
                        List.of("Sữa chảy quá nhanh từ núm ti cỡ lớn", "Chăn rời, gối cao hoặc thú bông trong cũi"),
                        "Dỗ bé khóc & Sơ cứu sặc sữa (tại lần đi tiêm mũi 2 tháng)",
                        new PocketTipDto("Bé vừa bú xong hơi trớ sữa, nên bế dựng đứng ngay hay nghiêng đầu bé sang một bên?", "Nghiêng đầu bé sang một bên (hoặc úp cẳng tay đầu thấp) để sữa thoát ra ngoài tự nhiên, tránh sữa chảy ngược vào khí quản!", "burp_spitup"),
                        "/images/app/lesson-be-be.png",
                        "Bộ Y tế & AAP"
                ),
                new MilestoneDto(
                        "post-4-6m", "POSTPARTUM", "4 – 6 tháng tuổi",
                        "Giai đoạn tập lật & Phòng ngã giường / bàn thay tã",
                        "Giai đoạn phát triển & bé hay bám mẹ: quanh tháng thứ 4 bé trải qua thay đổi giấc ngủ — ngủ chập chờn hơn và bắt đầu lật bất ngờ!",
                        List.of("Bé lật cực nhanh dù 1 phút trước vẫn nằm yên trên giường", "Bắt đầu cầm nắm đồ vật và đưa ngay vào miệng"),
                        List.of("NGỪNG quấn chũn ngay khi bé có dấu hiệu nghiêng người tập lật", "Luôn giữ một tay chạm vào người bé trên bàn thay tã, không quay lưng lấy đồ"),
                        List.of("Đồ chơi chi tiết nhỏ, cúc áo, pin cúc áo rơi trên sàn"),
                        "Xử lý khi bé bị ngã & Ngủ an toàn khi bé biết lật",
                        new PocketTipDto("Bé 4 tháng đang ngủ trong cũi tự lật sấp lại thì có sao không?", "Nếu bé đã tự lật thành thạo cả 2 chiều và cũi hoàn toàn trống (không gối, không quấn chũn), bé có thể giữ tư thế đó; nhưng lúc mới đặt xuống luôn đặt bé nằm ngửa.", "safe_sleep_crib"),
                        "/images/app/lesson-ngu-an-toan.png",
                        "AAP Safe Sleep & BV Nhi TW"
                ),
                new MilestoneDto(
                        "post-7-12m", "POSTPARTUM", "7 – 12 tháng tuổi",
                        "Ăn dặm an toàn, Trườn bò & Phòng hóc dị vật",
                        "Giai đoạn phát triển & bé hay bám mẹ: quanh tháng 8–9 bé hay lo âu khi xa mẹ (bám dính), thích vịn đứng và khám phá mọi góc nhà.",
                        List.of("Chuyển từ bột mịn sang đồ ăn thô hơn — cần phân biệt ọe tập nhai (gag) với hóc nghẹn thật (choking)", "Bé bò nhanh, với kéo khăn trải bàn hoặc ổ điện thấp"),
                        List.of("Cho bé ngồi thẳng lưng 90° trên ghế ăn dặm, không vừa bế đi rong vừa đút ăn", "Cắt dọc quả nho, cà chua bi làm tư; nấu mềm cà rốt/táo trước khi cho bé cầm"),
                        List.of("Nho nguyên quả, nhãn/chôm chôm còn hạt, thạch rau câu, hạt lạc/hướng dương, xúc xích cắt khoanh tròn"),
                        "Sơ cứu hóc dị vật ăn dặm (tại lần đi tiêm mũi 9 tháng)",
                        new PocketTipDto("Bé đang ăn dặm tự nhiên ho mạnh và mặt đỏ nhưng vẫn phát ra tiếng khóc/ho to — bố mẹ có nên vỗ lưng ngay không?", "Không vỗ lưng lúc bé đang ho hiệu quả! Hãy để bé tự ho đẩy thức ăn ra; CHỈ vỗ lưng ấn ngực khi bé ho im lặng, không ra tiếng hoặc tím môi.", "choking_back_blow"),
                        "/images/app/lesson-so-cuu-sac-sua.png",
                        "WHO & Solid Starts Pediatric Safety"
                ),
                new MilestoneDto(
                        "post-1-3y", "POSTPARTUM", "1 – 3 tuổi (12 – 36 tháng)",
                        "Tập đi, Khủng hoảng tuổi lên 2 & Sốt cao co giật",
                        "Giai đoạn phát triển & bé hay bám mẹ: bé bắt đầu có chính kiến mạnh, dễ ăn vạ nhưng cũng học nói rất nhanh — cần nhất là an toàn sinh hoạt và xử lý sốt co giật.",
                        List.of("Bé chạy nhảy leo trèo, dễ va đập và tiếp xúc môi trường nhà trẻ (hay sốt siêu vi)", "Độ tuổi hay gặp nhất của sốt cao co giật lành tính (6 tháng – 5 tuổi)"),
                        List.of("Ghi nhớ nguyên tắc vàng khi bé co giật: Đặt nằm nghiêng – Bấm giờ – Tuyệt đối không nhét vật cứng hay vắt chanh vào miệng", "Đặt phích nước nóng, thuốc và hóa chất cao quá tầm với của bé"),
                        List.of("Thạch rau câu hình chén, kẹo cứng, hạt cứng, đồng xu, bóng bay chưa bơm"),
                        "Xử lý sốt cao co giật & Hóc dị vật trẻ > 1 tuổi (tại lần tiêm nhắc 18 tháng)",
                        new PocketTipDto("Nếu bé 18 tháng bị sốt cao co giật, có nên cho muỗng hoặc khăn vào miệng để bé khỏi cắn lưỡi không?", "TUYỆT ĐỐI KHÔNG! Nhét vật vào miệng có thể làm gãy răng, rách miệng hoặc tắc đường thở. Chỉ cần đặt bé nằm nghiêng an toàn, nới lỏng cổ áo và bấm giờ.", "fever_recovery"),
                        "/images/app/lesson-co-giat.png",
                        "Bệnh viện Nhi Trung ương & WHO"
                )
        );
    }

    // =========================================================================
    // 5. MÔ HÌNH 3D TOÀN CẢNH 360° (6 TƯ THẾ CHUẨN)
    // =========================================================================
    public List<Pose3dDto> getPoses3d() {
        return List.of(
                new Pose3dDto(
                        "choking_back_blow",
                        "Lật úp đầu thấp hơn ngực & 5 Vỗ Lưng (Sặc sữa)",
                        "Xoay 360° nhìn tư thế đầu thấp & vị trí giữa 2 bả vai",
                        "first_aid",
                        "Đầu thấp hơn ngực · 5 vỗ dứt khoát giữa hai bả vai",
                        25, false, "back_zone", "Giữa hai xương bả vai",
                        5, 65,
                        List.of(
                                "Luồn cẳng tay đỡ dọc thân bé, các ngón tay nâng vững xương hàm dưới (không bóp cổ họng bé)",
                                "Hạ cổ tay thấp hơn khuỷu để đầu bé thấp hơn ngực",
                                "Dùng gót bàn tay còn lại vỗ 5 cái dứt khoát vào điểm sáng giữa hai bả vai"
                        ),
                        "Mẹo nhớ nhanh từ kính VR: Tựa cẳng tay đỡ bé lên đùi bạn khi ngồi để tay luôn vững và không bị mỏi.",
                        "AHA / Bệnh viện Nhi Trung ương"
                ),
                new Pose3dDto(
                        "choking_chest_thrust",
                        "Lật ngửa & 5 Ấn Ngực 2 Ngón",
                        "Xoay nhìn vị trí đặt 2 ngón tay trên xương ức",
                        "first_aid",
                        "Kẹp hai tay lật ngửa · 2 ngón ấn ngay dưới đường nối 2 núm vú",
                        20, true, "chest_zone", "Giữa xương ức (dưới đường nối 2 núm vú)",
                        5, 70,
                        List.of(
                                "Áp bàn tay tự do dọc lưng và gáy bé để kẹp bé an toàn giữa 2 cẳng tay, xoay ngửa bé lại",
                                "Vẫn giữ đầu bé thấp hơn ngực, đặt 2 ngón tay (trỏ và giữa) ngay dưới đường nối hai núm vú",
                                "Ấn thẳng xuống sâu khoảng 1/3 bề dày lồng ngực (≈ 4 cm), đếm rõ 5 nhịp rồi kiểm tra miệng bé"
                        ),
                        "Nếu bé vẫn chưa bật dị vật/sữa ra, luân phiên 5 vỗ lưng – 5 ấn ngực và gọi 115 ngay.",
                        SRC_TWO_FINGER
                ),
                new Pose3dDto(
                        "cradle_hold",
                        "Bế Đỡ Cổ Sơ Sinh An Toàn",
                        "Xoay nhìn tay luồn dưới gáy & trục thẳng đầu–lưng",
                        "daily",
                        "Một tay đỡ trọn đầu cổ · Một tay nâng mông bé",
                        0, true, "forearm_support", "Đỡ trọn gáy và đốt sống cổ",
                        0, 55,
                        List.of(
                                "Luồn bàn tay rộng dưới đầu và gáy bé trước khi nhấc lên (cơ cổ bé dưới 3 tháng chưa giữ được đầu)",
                                "Tay còn lại luồn dưới mông và đùi bé, nâng bé lên cùng lúc theo một khối thẳng",
                                "Áp thân bé sát ngực bố mẹ để bé cảm nhận hơi ấm và không bị chới với"
                        ),
                        "Khi đặt bé xuống cũi: đặt mông bé chạm đệm trước, giữ tay đỡ đầu đến cuối cùng rồi mới rút nhẹ ra.",
                        "Bộ Y tế Việt Nam"
                ),
                new Pose3dDto(
                        "burp_spitup",
                        "Vỗ Ợ Hơi & Nghiêng Đầu Khi Trớ Sữa",
                        "Xoay xem tư thế tựa vai / úp cẳng tay vỗ nhẹ",
                        "daily",
                        "Lòng bàn tay khum nhẹ · Vỗ từ dưới lưng hướng lên",
                        15, false, "back_zone", "Vùng lưng trên (tay khum nhẹ)",
                        10, 75,
                        List.of(
                                "Bế bé áp ngực vào vai bố mẹ (cằm bé tì nhẹ qua vai) hoặc đặt bé úp nghiêng dọc cẳng tay",
                                "Khum nhẹ lòng bàn tay, vỗ hoặc xoa tròn nhẹ nhàng ở lưng bé trong 3–5 phút",
                                "Nếu bé trớ sữa: lập tức nghiêng đầu bé sang một bên để sữa chảy ra ngoài, không bế giật đứng lên"
                        ),
                        "Khác với vỗ cấp cứu sặc sữa, vỗ ợ hơi chỉ cần lực thật êm và nhịp đều nhẹ nhàng.",
                        "Bệnh viện Nhi Trung ương"
                ),
                new Pose3dDto(
                        "safe_sleep_crib",
                        "Cũi Ngủ An Toàn (Chống Ngạt)",
                        "Xoay 360° toàn cảnh chiếc cũi trống đúng chuẩn",
                        "daily",
                        "Nằm ngửa · Đệm phẳng · Cũi trống không gối chăn",
                        0, true, "crib_safe", "Bề mặt phẳng trống quanh mũi miệng bé",
                        0, 0,
                        List.of(
                                "Luôn đặt bé nằm ngửa hoàn toàn mỗi giấc ngủ (cả ngày và đêm)",
                                "Cũi chỉ có đệm phẳng vừa khít và ga bọc căng — bỏ toàn bộ gối cao, chăn rời, thú bông, quây vải",
                                "Mặc túi ngủ vừa cỡ cổ để bé ấm mà không bao giờ bị chăn trùm lên mặt"
                        ),
                        "Đặt cũi ngay cạnh giường bố mẹ trong 6 tháng đầu giúp dễ quan sát mà vẫn an toàn tuyệt đối.",
                        "AAP Safe Sleep Guidelines"
                ),
                new Pose3dDto(
                        "fever_recovery",
                        "Nằm Nghiêng An Toàn (Sốt Co Giật)",
                        "Xoay nhìn tư thế nằm nghiêng thông thoáng đường thở",
                        "first_aid",
                        "Nằm nghiêng an toàn · Bấm giờ · Không nhét gì vào miệng",
                        0, false, "side_recovery", "Tư thế nằm nghiêng giữ thông đường thở",
                        0, 0,
                        List.of(
                                "Đặt bé nằm nghiêng hẳn sang một bên trên mặt phẳng thấp an toàn (đệm/thảm), tránh đồ cứng xung quanh",
                                "Nới lỏng cổ áo, lau nhẹ đờm dãi chảy bên khóe miệng — TUYỆT ĐỐI không giữ ghì chân tay hay nhét gì vào miệng",
                                "Nhìn đồng hồ đếm thời gian cơn giật; gọi 115 ngay nếu cơn kéo dài quá 5 phút hoặc bé tím tái"
                        ),
                        "Phần lớn cơn sốt co giật lành tính tự dừng sau 1–3 phút; giữ bình tĩnh là cách bảo vệ bé tốt nhất.",
                        "Bệnh viện Nhi Trung ương & WHO"
                )
        );
    }

    // =========================================================================
    // 7. CẨM NANG CẤP CỨU OFFLINE (4 TÌNH HUỐNG KHẨN CẤP)
    // =========================================================================
    public List<EmergencyGuideDto> getEmergencyGuides() {
        return List.of(
                new EmergencyGuideDto(
                        "sac-sua", "Sặc sữa / Hóc dị vật (Trẻ < 1 tuổi)", "0 – 12 tháng",
                        "Úp cẳng tay đầu thấp hơn ngực → 5 Vỗ Lưng → Lật ngửa → 5 Ấn Ngực 2 ngón",
                        List.of("Bé tím môi, im lặng không khóc hoặc không ho ra tiếng: gọi 115 NGAY khi bắt đầu sơ cứu (một mình thì bật loa ngoài)", "Bé mềm oặt, không phản ứng: ngừng vỗ, đặt bé lên mặt cứng và làm theo hướng dẫn ép tim của 115"),
                        List.of("KHÔNG cho bé uống nước hoặc bú thêm", "KHÔNG dốc ngược chân bé lắc mạnh", "KHÔNG thọc ngón tay móc mù trong họng bé"),
                        List.of(
                                new EmergencyStepDto(1, "Đặt úp đầu thấp trên cẳng tay", "Đỡ vững xương hàm bé, giữ đầu bé thấp hơn ngực.", "/images/icon_turn_prone.png", "choking_back_blow", 1),
                                new EmergencyStepDto(2, "Vỗ lưng 5 cái dứt khoát", "Dùng gót bàn tay vỗ 5 cái vào giữa hai xương bả vai bé.", "/images/icon_back_blow.png", "choking_back_blow", 5),
                                new EmergencyStepDto(3, "Kẹp 2 tay lật ngửa bé", "Kẹp gọn bé giữa 2 cẳng tay rồi lật ngửa, đầu vẫn thấp hơn ngực.", "/images/icon_turn_supine.png", "choking_chest_thrust", 1),
                                new EmergencyStepDto(4, "Ấn ngực 5 lần bằng 2 ngón tay", "Đặt 2 ngón ngay dưới đường nối 2 núm vú, ấn sâu 1/3 ngực 5 lần.", "/images/icon_chest_press.png", "choking_chest_thrust", 5)
                        ),
                        SRC_TWO_FINGER
                ),
                new EmergencyGuideDto(
                        "hoc-di-vat", "Hóc dị vật ăn dặm (Trẻ 1 – 3 tuổi)", "1 – 3 tuổi",
                        "Đứng/quỳ sau lưng → 5 vỗ lưng → 5 ép bụng Heimlich (khi bé còn tỉnh)",
                        List.of("Bé ôm cổ, không nói/khóc được, mặt tím dần", "Bé bất tỉnh — chuyển sang ép tim ngoài lồng ngực và gọi 115 ngay"),
                        List.of("KHÔNG vỗ lưng nếu bé vẫn đang ho rất mạnh và hồng hào (hãy để bé tự ho)", "KHÔNG cho uống nước để trôi thức ăn"),
                        List.of(
                                new EmergencyStepDto(1, "Hỏi & Khuyến khích bé ho", "Nếu bé còn ho to, đứng sát cổ vũ bé tự ho bật dị vật ra.", IMG_HEIMLICH_TODDLER, "", 1),
                                new EmergencyStepDto(2, "Cúi người bé về trước — Vỗ lưng 5 cái", "Đỡ ngực bé bằng 1 tay, tay kia vỗ dứt khoát 5 cái giữa 2 bả vai.", IMG_HEIMLICH_TODDLER, "", 5),
                                new EmergencyStepDto(3, "Ép bụng 5 lần (Heimlich)", "Quỳ sau lưng bé, nắm tay đặt trên rốn dưới mũi ức, ép giật vào trong & hướng lên 5 lần.", IMG_HEIMLICH_TODDLER, "", 5)
                        ),
                        "Hội Chữ thập đỏ & Bệnh viện Nhi TW"
                ),
                new EmergencyGuideDto(
                        "be-nga", "Bé bị ngã giường / bàn thay tã", "0 – 3 tuổi",
                        "Bình tĩnh quan sát tri giác → Chườm mát → Theo dõi sát 48 giờ",
                        List.of("Bé bất tỉnh dù chỉ vài giây hoặc rất khó đánh thức", "Nôn ói từ 2 lần trở lên, co giật, chảy máu/dịch từ mũi tai", "Thóp phồng căng, khóc thét không dứt hoặc yếu liệt một bên tay chân"),
                        List.of("KHÔNG bế xốc bé lên quá đột ngột nếu nghi chấn thương cổ/lưng", "KHÔNG bôi dầu nóng hay xoa bóp mạnh vết sưng trên đầu"),
                        List.of(
                                new EmergencyStepDto(1, "Kiểm tra tri giác & hô hấp", "Gọi tên bé xem bé có mở mắt, khóc ngay và cử động đều cả tay chân không.", "/images/app/lesson-be-be.png", "cradle_hold", 1),
                                new EmergencyStepDto(2, "Ôm vỗ về & Chườm mát vết sưng", "Bọc đá/nước mát vào khăn mềm chườm nhẹ vùng sưng 10–15 phút.", "/images/app/lesson-be-be.png", "cradle_hold", 1),
                                new EmergencyStepDto(3, "Theo dõi dấu hiệu cờ đỏ 24–48h", "Ghi lại giờ ngã, độ cao rơi; đi khám ngay nếu bé nôn, lờ đờ hoặc bỏ bú.", "/images/icon_warning.png", "cradle_hold", 1)
                        ),
                        "Bệnh viện Nhi Trung ương & AAP"
                ),
                new EmergencyGuideDto(
                        "sot-co-giat", "Sốt cao co giật", "6 tháng – 3 tuổi",
                        "Nằm nghiêng an toàn · Bấm giờ · KHÔNG nhét gì vào miệng",
                        List.of("Cơn co giật kéo dài trên 5 phút", "Bé khó thở, tím tái hoặc lặp lại cơn giật thứ 2 trong 24 giờ", "Lần đầu tiên bé bị co giật cần đưa đi khám để xác định nguyên nhân"),
                        List.of("KHÔNG nhét muỗng, đũa, khăn hay ngón tay vào miệng bé", "KHÔNG vắt chanh hay đổ thuốc vào miệng khi đang giật", "KHÔNG ôm ghì chặt hoặc cạo gió cho bé"),
                        List.of(
                                new EmergencyStepDto(1, "Đặt bé nằm nghiêng trên mặt phẳng an toàn", "Dọn đồ cứng xung quanh, đặt bé nằm nghiêng hẳn sang 1 bên để đờm dãi chảy ra.", "/images/app/lesson-co-giat.png", "fever_recovery", 1),
                                new EmergencyStepDto(2, "Nới lỏng quần áo & Bấm giờ", "Cởi bớt áo ấm, nhìn đồng hồ đo chính xác thời gian cơn giật.", "/images/icon_timer.png", "fever_recovery", 1),
                                new EmergencyStepDto(3, "Hạ sốt & Đưa đi khám sau khi hết cơn", "Khi bé tỉnh hẳn, đo nhiệt độ và đưa bé tới cơ sở y tế kiểm tra nguyên nhân sốt.", "/images/app/lesson-co-giat.png", "fever_recovery", 1)
                        ),
                        "Bệnh viện Nhi Trung ương & WHO"
                )
        );
    }

    private static String normalize(String input) {
        String n = Normalizer.normalize(input.toLowerCase(Locale.ROOT), Normalizer.Form.NFD);
        return n.replaceAll("\\p{InCombiningDiacriticalMarks}+", "").replace('đ', 'd');
    }

    /** Khớp trọn từ ("khóc" không tính là "hóc") và bỏ qua khi bị phủ định ngay trước ("không bị sặc"). */
    private static boolean mentions(String q, String... phrases) {
        for (String p : phrases) {
            var matcher = Pattern.compile("\\b" + p + "\\b").matcher(q);
            while (matcher.find()) {
                String before = q.substring(0, matcher.start());
                if (!before.matches(".*\\b(?:khong|chua)\\s+(?:(?:phai|bi)\\s+){0,2}$")) {
                    return true;
                }
            }
        }
        return false;
    }

    private static boolean containsAny(String haystack, String... needles) {
        for (String n : needles) {
            if (haystack.contains(n)) return true;
        }
        return false;
    }
}
