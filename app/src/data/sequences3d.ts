import type { PoseSequence3D, Prenatal3DModule, VrSessionDetail } from '../types';

export type { Prenatal3DModule } from '../types';

// ==================== 6 CHUỖI 3D CHĂM BÉ HẰNG NGÀY (GÓC HỌC & LUYỆN 3D) ====================
export const DAILY_SEQUENCES_3D: PoseSequence3D[] = [
  {
    id: 'seq_daily_cradle',
    title: 'Bế nôi nâng đỡ đầu cổ & Dỗ khóc',
    shortLabel: '1. Bế đỡ cổ & Dỗ bé',
    badge: 'Cơ bản 0–6 tháng',
    category: 'daily',
    source: 'Hướng dẫn chăm sóc sơ sinh — Bệnh viện Nhi TW · AAP',
    steps: [
      {
        id: 'soothe_step1_cradle',
        stepNumber: 1,
        shortTitle: 'B1: Đỡ cổ & gáy',
        title: 'Hai tay nâng trọn gáy–cổ và mông bé trên cẳng tay',
        mantra: 'Đầu – cổ – lưng thẳng trục · Khuỷu & cẳng tay nâng êm toàn thân bé',
        poseMode: 'cradle_hold',
        supine: true,
        tiltDeg: -10,
        hotspotZone: 'forearm_support',
        hotspotLabel: 'Cẳng tay & bàn tay đỡ trọn gáy',
        durationSec: 5.0,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'iso',
        tip: 'Trẻ 0–3 tháng cơ cổ còn yếu, luôn đỡ trọn vùng gáy mỗi khi nhấc bé lên hoặc đổi bên tay.',
      },
      {
        id: 'soothe_step1b_sway',
        stepNumber: 2,
        shortTitle: 'B2: Đưa ngang êm',
        title: 'Ôm sát ngực và đung đưa ngang thật chậm',
        mantra: 'Áp sát nhịp tim bố mẹ · Đưa ngang thật chậm — Tuyệt đối không rung lắc',
        poseMode: 'cradle_hold',
        supine: true,
        tiltDeg: -8,
        hotspotZone: 'forearm_support',
        hotspotLabel: 'Giữ thân bé áp sát ngực',
        durationSec: 5.0,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'side',
        tip: 'Biên độ đung đưa nhỏ vài centimet kết hợp tiếng Shhh giúp bé dịu nhanh và an toàn.',
      },
    ],
  },
  {
    id: 'seq_daily_burp_crib',
    title: 'Vỗ ợ hơi sau bú & Đặt cũi trống an toàn',
    shortLabel: '2. Vỗ ợ hơi & Cũi trống',
    badge: 'Sau mỗi cữ bú',
    category: 'daily',
    source: 'Hướng dẫn chăm sóc sơ sinh — Bệnh viện Nhi TW · AAP',
    steps: [
      {
        id: 'soothe_step2_burp',
        stepNumber: 1,
        shortTitle: 'B1: Vỗ ợ hơi',
        title: 'Bế cao đầu sau bú & khum bàn tay vỗ lưng nhẹ',
        mantra: 'Một tay đỡ ngực–cằm · Tay kia khum như chén vỗ nhẹ từ dưới lên',
        poseMode: 'burp_shoulder',
        supine: false,
        tiltDeg: -56,
        hotspotZone: 'back_zone',
        hotspotLabel: 'Khum bàn tay vỗ nhẹ giữa lưng',
        durationSec: 5.5,
        rhythmCount: 5,
        rhythmBpm: 56,
        cameraPreset: 'iso',
        tip: 'Bàn tay khum tạo đệm khí êm không làm bé đau lưng, giúp đẩy bóng hơi thừa ra ngoài.',
      },
      {
        id: 'soothe_step3_crib',
        stepNumber: 2,
        shortTitle: 'B2: Đặt cũi trống',
        title: 'Đặt nằm ngửa trên nệm phẳng trong cũi trống hoàn toàn',
        mantra: 'Nằm ngửa · Đệm phẳng · Không gối lõm, không chăn rời, không thú bông',
        poseMode: 'safe_crib',
        supine: true,
        tiltDeg: 0,
        hotspotZone: 'crib_safe',
        hotspotLabel: 'Nằm ngửa an toàn phòng SIDS',
        durationSec: 5.0,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'top',
        tip: 'Dùng túi ngủ không tay thay chăn rời để không trùm mặt bé khi cựa mình ban đêm.',
      },
    ],
  },
  {
    id: 'seq_bicycle_legs',
    title: 'Đạp xe chân giảm đầy hơi & vặn mình',
    shortLabel: '3. Đạp xe giảm đầy hơi',
    badge: 'Giảm chướng bụng',
    category: 'daily',
    source: 'Hướng dẫn vận động tiêu hóa trẻ nhỏ — AAP · BV Nhi TW',
    steps: [
      {
        id: 'bike_step1_hold',
        stepNumber: 1,
        shortTitle: 'B1: Đỡ bắp chân',
        title: 'Đặt bé nằm ngửa thoải mái, hai tay đỡ nhẹ cổ chân & bắp chân',
        mantra: 'Làm sau cữ bú ít nhất 30–45 phút · Không ấn mạnh khi bé đang gồng chân',
        poseMode: 'bicycle_legs',
        supine: true,
        tiltDeg: 0,
        hotspotZone: 'leg_zone',
        hotspotLabel: 'Đỡ nhẹ 2 bắp chân, gập gối êm',
        durationSec: 5.0,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'iso',
        tip: 'Không làm ngay lúc bé vừa bú no để tránh trớ sữa; vừa làm vừa trò chuyện mỉm cười với bé.',
      },
      {
        id: 'bike_step2_pedal',
        stepNumber: 2,
        shortTitle: 'B2: Đạp luân phiên',
        title: 'Đẩy nhẹ từng đầu gối về phía bụng luân phiên như đạp xe',
        mantra: 'Trái co – phải duỗi nhịp nhàng 6–8 vòng rồi nghỉ vài giây',
        poseMode: 'bicycle_legs',
        supine: true,
        tiltDeg: 0,
        hotspotZone: 'leg_zone',
        hotspotLabel: 'Chuyển động khớp gối đẩy hơi thừa',
        durationSec: 6.0,
        rhythmCount: 4,
        rhythmBpm: 48,
        cameraPreset: 'side',
        tip: 'Chuyển động co nhẹ gối lên bụng giúp nhu động ruột đẩy bọt khí ra ngoài tự nhiên.',
      },
    ],
  },
  {
    id: 'seq_belly_massage',
    title: 'Xoa bụng theo chiều kim đồng hồ',
    shortLabel: '4. Xoa bụng tiêu hóa',
    badge: 'Êm bụng & dễ đi tiêu',
    category: 'daily',
    source: 'Hướng dẫn massage sơ sinh — BV Từ Dũ · AAP',
    steps: [
      {
        id: 'massage_step1_warm',
        stepNumber: 1,
        shortTitle: 'B1: Xoa vòng tròn',
        title: 'Làm ấm lòng bàn tay, xoa nhẹ quanh rốn theo chiều kim đồng hồ',
        mantra: 'Luôn đi đúng chiều kim đồng hồ (chiều khung đại tràng của bé)',
        poseMode: 'belly_massage',
        supine: true,
        tiltDeg: 0,
        hotspotZone: 'belly_zone',
        hotspotLabel: 'Xoa tròn êm quanh rốn (tránh cuống rốn chưa rụng)',
        durationSec: 5.5,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'top',
        tip: 'Nếu bé dưới 2 tuần chưa rụng rốn, chỉ xoa nhẹ vùng bụng ngoài, tuyệt đối không chạm vào chân rốn.',
      },
      {
        id: 'massage_step2_relax',
        stepNumber: 2,
        shortTitle: 'B2: Vuốt dọc êm',
        title: 'Vuốt nhẹ từ dưới sườn xuống bụng dưới 5–6 lần với lực thật êm',
        mantra: 'Lực êm như vuốt cánh hoa · Thực hiện cách xa cữ bú ít nhất 30 phút',
        poseMode: 'belly_massage',
        supine: true,
        tiltDeg: 0,
        hotspotZone: 'belly_zone',
        hotspotLabel: 'Thư giãn thành bụng cho bé dễ ngủ',
        durationSec: 5.0,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'iso',
        tip: 'Kết hợp bài xoa bụng rồi đạp xe chân 3 phút mỗi chiều giúp giảm rõ quấy khóc do đầy hơi.',
      },
    ],
  },
  {
    id: 'seq_tummy_time',
    title: 'Tập nằm sấp Tummy Time (khi thức, có người trông)',
    shortLabel: '5. Nằm sấp Tummy Time',
    badge: 'Khỏe cổ–vai, ngừa bẹp đầu',
    category: 'daily',
    source: 'Khuyến cáo vận động sớm — AAP · WHO',
    steps: [
      {
        id: 'tummy_step1_prop',
        stepNumber: 1,
        shortTitle: 'B1: Đặt sấp khi thức',
        title: 'Đặt bé nằm sấp trên thảm phẳng chắc, xếp 2 cẳng tay bé chống phía trước',
        mantra: 'CHỈ tập khi bé tỉnh táo và có bố mẹ ngồi sát nhìn liên tục',
        poseMode: 'tummy_time',
        supine: false,
        tiltDeg: 0,
        hotspotZone: 'head_tilt',
        hotspotLabel: '2 tay chống trước ngực, mũi miệng thoáng',
        durationSec: 5.0,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'iso',
        tip: 'Tháng đầu chỉ cần 1–2 phút mỗi lần, 2–3 lần/ngày; tăng dần khi cổ bé cứng cáp hơn.',
      },
      {
        id: 'tummy_step2_look',
        stepNumber: 2,
        shortTitle: 'B2: Ngóc đầu nhìn',
        title: 'Gọi tên hoặc đưa đồ chơi ngang tầm mắt để bé ngóc đầu sang hai bên',
        mantra: 'Bé buồn ngủ là lật ngửa đặt về cũi ngay — Tuyệt đối không ngủ sấp',
        poseMode: 'tummy_time',
        supine: false,
        tiltDeg: 0,
        hotspotZone: 'head_tilt',
        hotspotLabel: 'Tập cơ cổ & ngừa bẹp đầu tự nhiên (không cần gối lõm!)',
        durationSec: 5.5,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'side',
        tip: 'Tummy Time khi thức là cách an toàn nhất giúp đầu bé tròn đều thay vì mua gối chống bẹp đầu.',
      },
    ],
  },
  {
    id: 'seq_spitup_tilt',
    title: 'Nghiêng bé an toàn khi trớ sữa (còn ho / khóc được)',
    shortLabel: '6. Nghiêng khi trớ sữa',
    badge: 'Phân biệt với sặc tím',
    category: 'daily',
    source: 'Hướng dẫn chăm sóc sơ sinh — Bệnh viện Nhi TW',
    steps: [
      {
        id: 'spitup_step1_side',
        stepNumber: 1,
        shortTitle: 'B1: Nghiêng sang bên',
        title: 'Nghiêng cả đầu và thân bé sang 1 bên ngay khi thấy sữa trào ra',
        mantra: 'Bé còn khóc/ho được = TRỚ · Nghiêng sang bên cho sữa chảy ra, KHÔNG vỗ lưng dốc ngược',
        poseMode: 'spitup_tilt',
        supine: false,
        tiltDeg: 0,
        hotspotZone: 'side_recovery',
        hotspotLabel: 'Nghiêng nguyên khối đầu–thân sang 1 bên',
        durationSec: 5.0,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'iso',
        tip: 'Không nhấc bổng bé dựng đứng đột ngột khi miệng đang đầy sữa vì dễ làm sữa hít ngược vào đường thở.',
      },
      {
        id: 'spitup_step2_wipe',
        stepNumber: 2,
        shortTitle: 'B2: Lau sạch & quan sát',
        title: 'Dùng khăn xô mềm lau sạch miệng mũi, theo dõi nhịp thở và môi hồng',
        mantra: 'Chờ 15–20 phút mới cho bú lại · Nếu tím môi / im lặng không thở được -> Bấm SOS ngay!',
        poseMode: 'spitup_tilt',
        supine: false,
        tiltDeg: 0,
        hotspotZone: 'side_recovery',
        hotspotLabel: 'Quan sát môi hồng & tiếng thở đều',
        durationSec: 5.0,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'side',
        tip: 'Trớ ít sữa sau bú mà bé vẫn hồng hào tăng cân là sinh lý bình thường ở 0–6 tháng.',
      },
    ],
  },
];

// ==================== 2 CHUỖI 3D SƠ CỨU KHẨN CẤP (LUYỆN TẬP TRƯỚC & SOS) ====================
export const FIRST_AID_SEQUENCES_3D: PoseSequence3D[] = [
  {
    id: 'seq_choking',
    title: 'Sơ cứu Sặc sữa / Hóc dị vật (< 1 tuổi)',
    shortLabel: '7. Sơ cứu sặc sữa <1t (4 bước)',
    badge: 'Khẩn cấp · Khớp Kính VR',
    category: 'first_aid',
    source: 'Hội Chữ thập đỏ Hoa Kỳ (American Red Cross) · Bộ Y tế',
    steps: [
      {
        id: 'choking_step1_prone',
        stepNumber: 1,
        shortTitle: 'B1: Úp đầu thấp',
        title: 'Đỡ xương hàm & đặt úp dọc cẳng tay, đầu thấp hơn ngực',
        mantra: 'Ngón cái & ngón trỏ đỡ xương hàm (không ấn cổ mềm) — Đầu thấp hơn ngực',
        poseMode: 'prone_hold',
        supine: false,
        tiltDeg: 25,
        hotspotZone: 'head_tilt',
        hotspotLabel: 'Đầu thấp hơn ngực & đỡ xương hàm',
        durationSec: 4.5,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'side',
        tip: 'Cẳng tay tựa vững trên đùi bố mẹ để giữ đầu bé luôn thấp hơn ngực mà không mỏi tay.',
      },
      {
        id: 'choking_step2_backblow',
        stepNumber: 2,
        shortTitle: 'B2: Vỗ lưng ×5',
        title: '5 cái vỗ lưng dứt khoát giữa 2 bả vai bằng gót bàn tay',
        mantra: 'Gót bàn tay vỗ giữa hai bả vai: 1 · 2 · 3 · 4 · 5',
        poseMode: 'back_blow',
        supine: false,
        tiltDeg: 25,
        hotspotZone: 'back_zone',
        hotspotLabel: 'Điểm vỗ: Giữa hai bả vai',
        durationSec: 6.0,
        rhythmCount: 5,
        rhythmBpm: 62,
        cameraPreset: 'iso',
        tip: 'Vỗ dứt khoát hướng hơi đẩy về phía đầu để tống sữa/dị vật ra ngoài.',
      },
      {
        id: 'choking_step3_flip',
        stepNumber: 3,
        shortTitle: 'B3: Kẹp lật ngửa',
        title: 'Hai cẳng tay kẹp chắc lưng–ngực rồi lật ngửa đầu thấp hơn ngực',
        mantra: 'Hai tay 2 khúc kẹp nguyên khối — Lật êm, tay dưới nâng trọn gáy',
        poseMode: 'flip_supine',
        supine: true,
        tiltDeg: 25,
        hotspotZone: 'forearm_support',
        hotspotLabel: 'Kẹp 2 cẳng tay & đỡ chắc gáy',
        durationSec: 4.5,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'side',
        tip: 'Không xoay rời cổ bé; giữ nguyên độ dốc đầu thấp hơn ngực sau khi lật.',
      },
      {
        id: 'choking_step4_chest',
        stepNumber: 4,
        shortTitle: 'B4: Ấn ngực ×5',
        title: '5 cái ấn ngực bằng 2 ngón tay giữa xương ức',
        mantra: '2 ngón trỏ & giữa ngay dưới đường nối 2 núm vú — Ấn dứt khoát 5 nhịp',
        poseMode: 'chest_thrust',
        supine: true,
        tiltDeg: 25,
        hotspotZone: 'chest_zone',
        hotspotLabel: 'Điểm ấn: Giữa xương ức (2 ngón)',
        durationSec: 6.0,
        rhythmCount: 5,
        rhythmBpm: 72,
        cameraPreset: 'iso',
        tip: 'Kỹ thuật 2 ngón tay (Hội Chữ thập đỏ Hoa Kỳ, khớp bài tập VR). Ấn sâu ~1/3 bề dày ngực.',
      },
    ],
  },
  {
    id: 'seq_seizure',
    title: 'Tư thế an toàn khi Sốt cao Co giật',
    shortLabel: '8. Sốt cao co giật (3 bước)',
    badge: 'Khẩn cấp · 3 bước',
    category: 'first_aid',
    source: 'Phác đồ xử trí sốt cao co giật — Bệnh viện Nhi TW · WHO',
    steps: [
      {
        id: 'seizure_step1_side',
        stepNumber: 1,
        shortTitle: 'B1: Nằm nghiêng',
        title: 'Đặt bé nằm nghiêng trên mặt phẳng thấp an toàn',
        mantra: 'Nằm nghiêng hẳn 1 bên để đờm dãi chảy ra ngoài, không hít sặc',
        poseMode: 'side_recovery',
        supine: false,
        tiltDeg: 0,
        hotspotZone: 'side_recovery',
        hotspotLabel: 'Tư thế nằm nghiêng thông đường thở',
        durationSec: 5.0,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'iso',
        tip: 'Dọn gọn đồ cứng xung quanh, nới lỏng cổ áo và tã cho bé dễ thở.',
      },
      {
        id: 'seizure_step2_clear',
        stepNumber: 2,
        shortTitle: 'B2: Trống miệng',
        title: 'Tuyệt đối KHÔNG nhét đồ vào miệng hay ghì giữ tay chân bé',
        mantra: 'KHÔNG cạy miệng · KHÔNG vắt chanh · KHÔNG đè giữ chặt bé',
        poseMode: 'seizure_watch',
        supine: false,
        tiltDeg: 0,
        hotspotZone: 'head_tilt',
        hotspotLabel: 'Giữ miệng thoáng tự nhiên 100%',
        durationSec: 5.0,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'side',
        tip: 'Nhét thìa/ngón tay hoặc vắt chanh làm tắc đường thở và sặc phổi cực nguy hiểm.',
      },
      {
        id: 'seizure_step3_monitor',
        stepNumber: 3,
        shortTitle: 'B3: Đếm 5 phút',
        title: 'Bấm đồng hồ theo dõi cơn — Quá 5 phút gọi 115 ngay',
        mantra: 'Lần đầu co giật, bé dưới 6 tháng, tím tái hoặc quá 5 phút: gọi 115 ngay',
        poseMode: 'side_recovery',
        supine: false,
        tiltDeg: 0,
        hotspotZone: 'side_recovery',
        hotspotLabel: 'Theo dõi nhịp thở & sắc môi bé',
        durationSec: 4.5,
        rhythmCount: 0,
        rhythmBpm: 0,
        cameraPreset: 'top',
        tip: 'Ghi nhớ thời gian kéo dài cơn giật để báo chính xác cho bác sĩ cấp cứu.',
      },
    ],
  },
];

export const POSE_SEQUENCES_3D: PoseSequence3D[] = [...DAILY_SEQUENCES_3D, ...FIRST_AID_SEQUENCES_3D];

// 4 Bài học Lớp Tiền Sản 3D cho Hành trình 1 (Đang mang bầu)
export const PRENATAL_3D_MODULES: Prenatal3DModule[] = [
  {
    id: 'pre_3d_cradle',
    sequenceId: 'seq_daily_cradle',
    weekHint: 'Từ Tuần 20',
    title: 'Bài 1: Bế sơ sinh đỡ cổ & Đung đưa êm',
    subtitle: 'Nhìn rõ góc đặt 2 khúc cánh tay nâng trọn gáy và mông bé.',
  },
  {
    id: 'pre_3d_burp_crib',
    sequenceId: 'seq_daily_burp_crib',
    weekHint: 'Từ Tuần 26',
    title: 'Bài 2: Vỗ ợ hơi khum tay & Đặt cũi trống',
    subtitle: 'Giảm trớ sữa và chuẩn bị giấc ngủ nằm ngửa phòng SIDS.',
  },
  {
    id: 'pre_3d_spitup',
    sequenceId: 'seq_spitup_tilt',
    weekHint: 'Từ Tuần 32',
    title: 'Bài 3: Nghiêng bé khi trớ sữa (phân biệt với sặc)',
    subtitle: 'Không cuống nhấc dựng đứng khi bé trớ sữa mà còn khóc/ho được.',
  },
  {
    id: 'pre_3d_choking',
    sequenceId: 'seq_choking',
    weekHint: 'Bắt buộc trước Tuần 36',
    title: 'Bài 4: Sơ cứu sặc sữa 4 bước (< 1 tuổi)',
    subtitle: 'Thuộc lòng 5 vỗ lưng – 5 ấn ngực trước ngày đón con & khớp Kính VR.',
  },
];

export const OFFLINE_DEMO_VR_SESSIONS: Record<string, VrSessionDetail> = {
  '482910': {
    sessionId: 101,
    claimCode: '482910',
    claimed: false,
    scenarioId: 'choking_demo',
    scenarioName: 'Sơ cứu sặc sữa trẻ < 1 tuổi (dữ liệu mẫu)',
    difficulty: 'Tiêu chuẩn',
    startedAtUtc: '2026-11-23T10:00:00Z',
    success: true,
    aborted: false,
    reactionSeconds: 3.4,
    totalSeconds: 28.5,
    steps: [
      { id: 'turn_prone', action: 'Đặt úp đầu thấp hơn ngực', required: 1, done: 1, completed: true, completedAtSecond: 4.2 },
      { id: 'back_blows', action: '5 cái vỗ lưng giữa 2 bả vai', required: 5, done: 5, completed: true, completedAtSecond: 13.8 },
      { id: 'turn_supine', action: 'Kẹp 2 tay lật ngửa', required: 1, done: 1, completed: true, completedAtSecond: 18.0 },
      { id: 'chest_thrusts', action: '5 cái ấn ngực 2 ngón', required: 5, done: 5, completed: true, completedAtSecond: 26.5 },
    ],
    errors: [
      { type: 'head_not_low', action: 'turn_prone', stepId: 'turn_prone', atSecond: 4.8, message: 'Đầu bé hơi ngang ở nhịp đầu tiên' },
    ],
    gentleNotes: [
      {
        kind: 'remember',
        title: 'Nhớ giữ đầu bé thấp hơn ngực ở bước úp sấp',
        detail: 'Lần tập trên kính VR vừa rồi tay đỡ hàm đã rất vững, chỉ cần hạ cổ tay thấp thêm chút nữa để đầu bé thấp rõ hơn ngực nhé.',
        hotspotZone: 'head_tilt',
        pose3dId: 'choking_back_blow',
      },
      {
        kind: 'praise',
        title: 'Nhịp vỗ lưng & ấn ngực 2 ngón rất đều tay!',
        detail: 'Bạn hoàn thành đủ 5 vỗ lưng – 5 ấn ngực trong 28,5 giây và không làm rơi bé.',
        hotspotZone: 'back_zone',
        pose3dId: 'choking_back_blow',
      },
    ],
    recommendedPose3dId: 'choking_back_blow',
    createdAt: '2026-11-23T10:01:00Z',
  },
  '251126': {
    sessionId: 102,
    claimCode: '251126',
    claimed: false,
    scenarioId: 'choking_demo',
    scenarioName: 'Sơ cứu sặc sữa trẻ < 1 tuổi (dữ liệu mẫu)',
    difficulty: 'Tiêu chuẩn',
    startedAtUtc: '2026-11-23T11:30:00Z',
    success: true,
    aborted: false,
    reactionSeconds: 2.1,
    totalSeconds: 22.8,
    steps: [
      { id: 'turn_prone', action: 'Đặt úp đầu thấp hơn ngực', required: 1, done: 1, completed: true, completedAtSecond: 3.6 },
      { id: 'back_blows', action: '5 cái vỗ lưng giữa 2 bả vai', required: 5, done: 5, completed: true, completedAtSecond: 10.9 },
      { id: 'turn_supine', action: 'Kẹp 2 tay lật ngửa', required: 1, done: 1, completed: true, completedAtSecond: 14.6 },
      { id: 'chest_thrusts', action: '5 cái ấn ngực 2 ngón', required: 5, done: 5, completed: true, completedAtSecond: 21.0 },
    ],
    errors: [],
    gentleNotes: [
      {
        kind: 'praise',
        title: 'Hoàn thành chuẩn 4/4 bước không lỗi nào!',
        detail: 'Phản xạ nhanh 2,1 giây, góc đầu thấp hơn ngực chuẩn và giữ vững bé khi kẹp lật 2 tay.',
        hotspotZone: 'forearm_support',
        pose3dId: 'choking_back_blow',
      },
    ],
    recommendedPose3dId: 'choking_back_blow',
    createdAt: '2026-11-23T11:31:00Z',
  },
};

export function resolveSequenceAndStep(legacyPoseId?: string): { sequenceId: string; stepIndex: number; isFirstAid: boolean } {
  switch (legacyPoseId) {
    case 'choking_back_blow':
      return { sequenceId: 'seq_choking', stepIndex: 1, isFirstAid: true };
    case 'choking_chest_thrust':
      return { sequenceId: 'seq_choking', stepIndex: 3, isFirstAid: true };
    case 'fever_recovery':
    case 'seq_seizure':
      return { sequenceId: 'seq_seizure', stepIndex: 0, isFirstAid: true };
    case 'seq_choking':
      return { sequenceId: 'seq_choking', stepIndex: 0, isFirstAid: true };
    case 'burp_spitup':
    case 'seq_daily_burp_crib':
      return { sequenceId: 'seq_daily_burp_crib', stepIndex: 0, isFirstAid: false };
    case 'safe_sleep_crib':
      return { sequenceId: 'seq_daily_burp_crib', stepIndex: 1, isFirstAid: false };
    case 'bicycle_legs':
    case 'seq_bicycle_legs':
      return { sequenceId: 'seq_bicycle_legs', stepIndex: 0, isFirstAid: false };
    case 'belly_massage':
    case 'seq_belly_massage':
      return { sequenceId: 'seq_belly_massage', stepIndex: 0, isFirstAid: false };
    case 'tummy_time':
    case 'seq_tummy_time':
      return { sequenceId: 'seq_tummy_time', stepIndex: 0, isFirstAid: false };
    case 'spitup_tilt':
    case 'seq_spitup_tilt':
      return { sequenceId: 'seq_spitup_tilt', stepIndex: 0, isFirstAid: false };
    case 'cradle_hold':
    case 'seq_daily_cradle':
    default:
      return { sequenceId: 'seq_daily_cradle', stepIndex: 0, isFirstAid: false };
  }
}

export interface Pose3DTarget {
  tab: 'study' | 'sos';
  sequenceId: string;
  stepIndex: number;
}

const KNOWN_POSE_IDS = new Set([
  'choking_back_blow',
  'choking_chest_thrust',
  'fever_recovery',
  'cradle_hold',
  'burp_spitup',
  'safe_sleep_crib',
  'bicycle_legs',
  'belly_massage',
  'tummy_time',
  'spitup_tilt',
]);

export function resolvePose3D(poseId?: string | null): Pose3DTarget | null {
  if (!poseId || !KNOWN_POSE_IDS.has(poseId)) return null;
  const r = resolveSequenceAndStep(poseId);
  return { tab: r.isFirstAid ? 'sos' : 'study', sequenceId: r.sequenceId, stepIndex: r.stepIndex };
}

export function findSequence3D(sequenceId: string): PoseSequence3D | undefined {
  return POSE_SEQUENCES_3D.find((s) => s.id === sequenceId);
}

export function resolveVrSessionTarget(vrSession: VrSessionDetail): Pose3DTarget | null {
  const note = vrSession.gentleNotes.find((n) => n.kind === 'remember');
  const base = resolvePose3D(note?.pose3dId ?? vrSession.recommendedPose3dId);
  if (!base || !note) return base;
  const idx = findSequence3D(base.sequenceId)?.steps.findIndex((s) => s.hotspotZone === note.hotspotZone) ?? -1;
  return idx >= 0 ? { ...base, stepIndex: idx } : base;
}

export function getOfflineDemoVrSession(rawCode: string): VrSessionDetail | null {
  return OFFLINE_DEMO_VR_SESSIONS[rawCode.replace(/\D/g, '')] ?? null;
}

export function extractVrStuckStepIds(vrSession: VrSessionDetail | null): string[] {
  if (!vrSession) return [];
  const stuck = new Set<string>();
  for (const note of vrSession.gentleNotes) {
    if (note.kind !== 'remember') continue;
    if (note.hotspotZone === 'head_tilt') stuck.add('choking_step1_prone');
    else if (note.hotspotZone === 'back_zone') stuck.add('choking_step2_backblow');
    else if (note.hotspotZone === 'forearm_support') stuck.add('choking_step3_flip');
    else if (note.hotspotZone === 'chest_zone') stuck.add('choking_step4_chest');
    else if (note.hotspotZone === 'side_recovery') stuck.add('seizure_step1_side');
    else if (note.hotspotZone === 'crib_safe') stuck.add('soothe_step3_crib');
  }
  return Array.from(stuck);
}

// ==================== SỔ TAY VR: TỔNG HỢP KẾT QUẢ CÁC BÀI CỐT LÕI TỪ 1 MÃ KÍNH ====================

export type VrLessonStatus = 'passed' | 'has_errors' | 'not_practiced';

export interface VrLessonStepLine {
  id: string;
  label: string;
  done: number;
  required: number;
  completedAtSecond: number;
  hasError: boolean;
}

export interface VrLessonReport {
  sequenceId: string;
  lessonTitle: string;
  status: VrLessonStatus;
  statusLabel: string;
  /** Nhãn ngắn cho thẻ bài học: "VR: 82đ · 1 lỗi cần ôn" */
  badgeLabel: string;
  score: number | null;
  /** true nếu điểm do app ước tính từ số lỗi/bước (backend chưa trả điểm) */
  scoreEstimated: boolean;
  totalSeconds: number | null;
  reactionSeconds: number | null;
  errorCount: number;
  errorMessage: string | null;
  feedback: string;
  hotspotZone: string | null;
  stepIndex: number;
  steps: VrLessonStepLine[];
}

export interface VrCourseCurriculumReport {
  claimCode: string;
  isDemo: boolean;
  lessons: VrLessonReport[];
  practicedCount: number;
  errorLessonCount: number;
}

/** Các bài cốt lõi có trên kính VR (Bài 5 chỉ thêm khi ở chế độ Sau sinh). */
const VR_CORE_LESSONS: { sequenceId: string; title: string }[] = [
  { sequenceId: 'seq_daily_cradle', title: 'Bài 1: Bế sơ sinh đỡ cổ & Đung đưa êm' },
  { sequenceId: 'seq_daily_burp_crib', title: 'Bài 2: Vỗ ợ hơi khum tay & Đặt cũi trống' },
  { sequenceId: 'seq_spitup_tilt', title: 'Bài 3: Nghiêng bé khi trớ sữa' },
  { sequenceId: 'seq_choking', title: 'Bài 4: Sơ cứu sặc sữa 4 bước (< 1 tuổi)' },
];
const VR_SEIZURE_LESSON = { sequenceId: 'seq_seizure', title: 'Bài 5: Sốt cao co giật (3 bước)' };

/** Bước trên kính VR → vị trí bước trong bài 3D seq_choking. */
const VR_STEP_TO_3D: Record<string, { stepIndex: number; zone: string; label: string }> = {
  turn_prone: { stepIndex: 0, zone: 'head_tilt', label: 'B1: Úp đầu thấp hơn ngực' },
  back_blows: { stepIndex: 1, zone: 'back_zone', label: 'B2: 5 cái vỗ lưng' },
  back_blow: { stepIndex: 1, zone: 'back_zone', label: 'B2: 5 cái vỗ lưng' },
  turn_supine: { stepIndex: 2, zone: 'forearm_support', label: 'B3: Kẹp 2 tay lật ngửa' },
  chest_thrusts: { stepIndex: 3, zone: 'chest_zone', label: 'B4: 5 cái ấn ngực 2 ngón' },
  chest_thrust: { stepIndex: 3, zone: 'chest_zone', label: 'B4: 5 cái ấn ngực 2 ngón' },
};

type DemoLessonResult = Pick<
  VrLessonReport,
  'statusLabel' | 'score' | 'totalSeconds' | 'errorMessage' | 'feedback' | 'hotspotZone' | 'stepIndex'
> & { reactionSeconds?: number };

/** Kết quả mẫu cho 2 mã demo (cả bản offline lẫn bản backend seed cùng mã). */
const DEMO_VR_CURRICULUM: Record<string, Partial<Record<string, DemoLessonResult>>> = {
  '482910': {
    seq_daily_cradle: {
      statusLabel: '✓ Đã tập trên VR',
      score: 95,
      totalSeconds: 18.0,
      errorMessage: null,
      feedback: 'Đỡ trọn gáy và mông bé vững vàng, nhịp đung đưa êm',
      hotspotZone: null,
      stepIndex: 0,
    },
    seq_daily_burp_crib: {
      statusLabel: '⚠ Đã tập trên VR (Có 1 lỗi nhỏ)',
      score: 78,
      totalSeconds: 24.5,
      errorMessage: 'Nhịp vỗ lưng hơi nhanh ở 2 nhịp đầu (cần khum tay vỗ chậm 50–60 nhịp/phút)',
      feedback: 'Đặt bé nằm ngửa trong cũi trống đã đúng chuẩn phòng SIDS.',
      hotspotZone: 'back_zone',
      stepIndex: 0,
    },
    seq_choking: {
      statusLabel: '⚠ Đã tập trên VR (Có 1 lỗi góc đầu)',
      score: 82,
      totalSeconds: 28.5,
      reactionSeconds: 3.4,
      errorMessage: 'Bước 1 lúc mới lật úp đầu bé còn hơi ngang, cần hạ cổ tay để đầu thấp hơn ngực 25°',
      feedback: 'Nhịp 5 vỗ lưng – 5 ấn ngực 2 ngón đều tay, không làm rơi bé.',
      hotspotZone: 'head_tilt',
      stepIndex: 0,
    },
  },
  '251126': {
    seq_daily_cradle: {
      statusLabel: '✓ Đã tập trên VR (Đạt chuẩn)',
      score: 98,
      totalSeconds: 16.2,
      errorMessage: null,
      feedback: 'Không mắc lỗi. Đỡ gáy – cổ – lưng thẳng trục, đung đưa êm.',
      hotspotZone: null,
      stepIndex: 0,
    },
    seq_daily_burp_crib: {
      statusLabel: '✓ Đã tập trên VR (Đạt chuẩn)',
      score: 94,
      totalSeconds: 20.0,
      errorMessage: null,
      feedback: 'Không mắc lỗi, đặt cũi trống chuẩn phòng SIDS.',
      hotspotZone: null,
      stepIndex: 0,
    },
    seq_spitup_tilt: {
      statusLabel: '✓ Đã tập trên VR (Đạt chuẩn)',
      score: 92,
      totalSeconds: 15.4,
      errorMessage: null,
      feedback: 'Nghiêng nguyên khối đầu–thân kịp thời.',
      hotspotZone: null,
      stepIndex: 0,
    },
    seq_choking: {
      statusLabel: '✓ Đã tập trên VR (Đạt chuẩn 4/4 bước)',
      score: 96,
      totalSeconds: 22.8,
      reactionSeconds: 2.1,
      errorMessage: null,
      feedback: 'Hoàn thành 5 vỗ lưng – 5 ấn ngực chuẩn xác không lỗi.',
      hotspotZone: null,
      stepIndex: 0,
    },
  },
};

function buildVrBadgeLabel(status: VrLessonStatus, score: number | null, errorCount: number): string {
  if (status === 'not_practiced') return 'VR: Chưa tập';
  const pts = score !== null ? `${score}đ` : 'Đã tập';
  return status === 'has_errors' ? `VR: ${pts} · ${errorCount} lỗi cần ôn` : `VR: ${pts} · Đạt`;
}

function buildVrStepLines(vrSession: VrSessionDetail): VrLessonStepLine[] {
  return (vrSession.steps ?? []).map((st) => ({
    id: st.id,
    label: VR_STEP_TO_3D[st.id]?.label ?? VR_STEP_TO_3D[st.action]?.label ?? st.action,
    done: st.done,
    required: st.required,
    completedAtSecond: st.completedAtSecond,
    hasError: (vrSession.errors ?? []).some((e) => e.stepId === st.id || e.action === st.id),
  }));
}

/** Đoán bài 3D mà buổi VR thật đã tập dựa vào scenarioId (hiện kính chỉ có bài sơ cứu sặc). */
function guessSequenceForScenario(scenarioId: string): string {
  const id = (scenarioId ?? '').toLowerCase();
  if (/seizure|fever|co_giat/.test(id)) return 'seq_seizure';
  if (/spit|tro_sua/.test(id)) return 'seq_spitup_tilt';
  if (/burp|crib|sleep/.test(id)) return 'seq_daily_burp_crib';
  if (/cradle|soothe|hold/.test(id)) return 'seq_daily_cradle';
  return 'seq_choking';
}

function notPracticedLesson(sequenceId: string, title: string): VrLessonReport {
  return {
    sequenceId,
    lessonTitle: title,
    status: 'not_practiced',
    statusLabel: 'Chưa tập trên kính VR',
    badgeLabel: buildVrBadgeLabel('not_practiced', null, 0),
    score: null,
    scoreEstimated: false,
    totalSeconds: null,
    reactionSeconds: null,
    errorCount: 0,
    errorMessage: null,
    feedback: 'Hãy đeo kính VR hoặc mở 3D/Camera bên dưới để tập',
    hotspotZone: null,
    stepIndex: 0,
    steps: [],
  };
}

/** Ánh xạ 1 buổi VR thật (backend) thành báo cáo của bài đã tập. */
function buildLessonFromRealSession(vrSession: VrSessionDetail, sequenceId: string, title: string): VrLessonReport {
  const errors = vrSession.errors ?? [];
  const notes = vrSession.gentleNotes ?? [];
  const steps = buildVrStepLines(vrSession);
  const incomplete = (vrSession.steps ?? []).filter((s) => !s.completed).length;
  let score = 100 - errors.length * 12 - incomplete * 15 - (vrSession.reactionSeconds > 3 ? 5 : 0);
  if (vrSession.aborted) score = Math.min(score, 40);
  score = Math.max(0, Math.min(100, Math.round(score)));

  const firstErr = errors[0];
  const remember = notes.find((n) => n.kind === 'remember');
  const praise = notes.find((n) => n.kind === 'praise');
  const seq = findSequence3D(sequenceId);
  let hotspotZone: string | null = null;
  let stepIndex = 0;
  const mapped = firstErr ? VR_STEP_TO_3D[firstErr.stepId] ?? VR_STEP_TO_3D[firstErr.action] : undefined;
  if (mapped && sequenceId === 'seq_choking') {
    hotspotZone = mapped.zone;
    stepIndex = mapped.stepIndex;
  } else if (remember) {
    hotspotZone = remember.hotspotZone;
    const idx = seq?.steps.findIndex((s) => s.hotspotZone === remember.hotspotZone) ?? -1;
    stepIndex = idx >= 0 ? idx : 0;
  }

  const errorCount = Math.max(errors.length || (remember ? 1 : 0), incomplete);
  const status: VrLessonStatus = errorCount > 0 || vrSession.aborted ? 'has_errors' : 'passed';
  const doneSteps = steps.length - incomplete;
  const statusLabel =
    status === 'passed'
      ? `✓ Đã tập trên VR (Đạt chuẩn${steps.length ? ` ${doneSteps}/${steps.length} bước` : ''})`
      : vrSession.aborted
        ? '⚠ Đã tập trên VR (Dừng giữa chừng)'
        : `⚠ Đã tập trên VR (Có ${errorCount} lỗi)`;

  return {
    sequenceId,
    lessonTitle: title,
    status,
    statusLabel,
    badgeLabel: buildVrBadgeLabel(status, score, Math.max(errorCount, 1)),
    score,
    scoreEstimated: true,
    totalSeconds: vrSession.totalSeconds,
    reactionSeconds: vrSession.reactionSeconds,
    errorCount,
    errorMessage: firstErr?.message ?? remember?.detail ?? (vrSession.aborted ? 'Buổi tập dừng trước khi xong các bước.' : null),
    feedback: praise?.detail ?? praise?.title ?? (status === 'passed' ? 'Hoàn thành đúng các bước, không lỗi.' : ''),
    hotspotZone,
    stepIndex,
    steps,
  };
}

/**
 * Tổng hợp kết quả các bài cốt lõi trên kính VR từ 1 mã buổi tập.
 * - Mã mẫu #482910 / #251126: dùng bảng kết quả mẫu cho cả 4 bài.
 * - Mã thật khác: ánh xạ buổi VR vào đúng bài (mặc định seq_choking), các bài còn lại "Chưa tập".
 */
export function getVrCourseCurriculumReport(
  vrSession: VrSessionDetail | null,
  options: { includeSeizure?: boolean } = {}
): VrCourseCurriculumReport | null {
  if (!vrSession) return null;
  const lessonsDef = options.includeSeizure ? [...VR_CORE_LESSONS, VR_SEIZURE_LESSON] : VR_CORE_LESSONS;
  const demo = DEMO_VR_CURRICULUM[vrSession.claimCode];

  let lessons: VrLessonReport[];
  if (demo) {
    lessons = lessonsDef.map(({ sequenceId, title }) => {
      const r = demo[sequenceId];
      if (!r) return notPracticedLesson(sequenceId, title);
      const errorCount = r.errorMessage ? 1 : 0;
      const status: VrLessonStatus = errorCount > 0 ? 'has_errors' : 'passed';
      return {
        sequenceId,
        lessonTitle: title,
        status,
        statusLabel: r.statusLabel,
        badgeLabel: buildVrBadgeLabel(status, r.score, errorCount),
        score: r.score,
        scoreEstimated: false,
        totalSeconds: r.totalSeconds,
        reactionSeconds: r.reactionSeconds ?? null,
        errorCount,
        errorMessage: r.errorMessage,
        feedback: r.feedback,
        hotspotZone: r.hotspotZone,
        stepIndex: r.stepIndex,
        steps: sequenceId === 'seq_choking' ? buildVrStepLines(vrSession) : [],
      };
    });
  } else {
    const practicedSeqId = guessSequenceForScenario(vrSession.scenarioId);
    // Bài tập thực tế luôn phải hiện (vd: co giật dù đang ở chế độ Mang bầu)
    const defs = lessonsDef.some((l) => l.sequenceId === practicedSeqId)
      ? lessonsDef
      : [...lessonsDef, VR_SEIZURE_LESSON];
    lessons = defs.map(({ sequenceId, title }) =>
      sequenceId === practicedSeqId
        ? buildLessonFromRealSession(vrSession, sequenceId, title)
        : notPracticedLesson(sequenceId, title)
    );
  }

  return {
    claimCode: vrSession.claimCode,
    isDemo: Boolean(demo),
    lessons,
    practicedCount: lessons.filter((l) => l.status !== 'not_practiced').length,
    errorLessonCount: lessons.filter((l) => l.status === 'has_errors').length,
  };
}

/** Lấy báo cáo VR của 1 bài; undefined nghĩa là bài này không có trong buổi VR (chưa tập). */
export function findVrLessonReport(
  report: VrCourseCurriculumReport | null,
  sequenceId: string
): VrLessonReport | undefined {
  return report?.lessons.find((l) => l.sequenceId === sequenceId);
}
