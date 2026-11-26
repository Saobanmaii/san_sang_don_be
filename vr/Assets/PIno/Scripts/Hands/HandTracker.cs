using System.Collections.Generic;
using PIno.Actions;
using Unity.XR.CoreUtils;
using UnityEngine;
using UnityEngine.XR.Hands;

namespace PIno.Hands
{
    /// <summary>Dữ liệu một bàn tay trong khung hình hiện tại (tọa độ thế giới).</summary>
    public class HandSample
    {
        public const int PointCount = 9;
        public const float ForearmLength = 0.26f;

        public HandSide side;
        public bool tracked;
        public Vector3 palm, indexTip, middleTip, wrist;
        public Vector3 ringTip, littleTip, indexProximal, middleProximal;
        /// <summary>Hướng cổ tay: forward = về phía đầu ngón, up = mu bàn tay (quy ước XR Hands).</summary>
        public Quaternion wristRotation = Quaternion.identity;
        public Vector3 palmVelocity;       // m/s
        public Vector3 fingersVelocity;    // vận tốc trung điểm 2 đầu ngón trỏ + giữa
        public string pose = "";           // HandPoses.* hoặc "point", "fist", "other", "" (chưa rõ)
        public bool indexExtended, middleExtended, ringExtended, littleExtended;

        // ---- Suy ra (gọi ComputeDerived sau khi điền dữ liệu) ----
        public Vector3 handForward = Vector3.forward;   // cổ tay → đầu ngón
        public Vector3 palmNormal = Vector3.down;       // hướng lòng bàn tay nhìn ra
        public Vector3 elbow;                           // ước lượng: cổ tay lùi về sau theo hướng bàn tay
        /// <summary>Các điểm trên bề mặt tay để dò chạm: 0 lòng tay, 1 gót tay, 2 giữa 2 đầu ngón trỏ+giữa, 3–6 đầu 4 ngón, 7–8 gốc ngón trỏ/giữa.</summary>
        public readonly Vector3[] points = new Vector3[PointCount];

        /// <summary>Cẳng tay dạng đoạn thẳng: từ gót bàn tay đến khuỷu.</summary>
        public Vector3 ForearmStart => wrist + handForward * 0.04f;
        public Vector3 ForearmEnd => elbow;

        public void ComputeDerived()
        {
            handForward = wristRotation * Vector3.forward;
            palmNormal = -(wristRotation * Vector3.up);
            elbow = wrist - handForward * ForearmLength;
            points[0] = palm + palmNormal * 0.012f;                           // tâm khớp lòng tay nằm trong bàn tay ~1,2 cm
            points[1] = Vector3.Lerp(wrist, palm, 0.45f) + palmNormal * 0.015f; // gót bàn tay
            points[2] = (indexTip + middleTip) * 0.5f;
            points[3] = indexTip; points[4] = middleTip; points[5] = ringTip; points[6] = littleTip;
            points[7] = indexProximal + palmNormal * 0.008f;
            points[8] = middleProximal + palmNormal * 0.008f;
        }
    }

    /// <summary>
    /// Đọc XR Hands (tay thật trên Quest hoặc tay giả lập của XR Interaction Simulator —
    /// bấm ] để chọn tay phải rồi bấm ] lần nữa để đổi từ tay cầm sang bàn tay),
    /// đổi sang tọa độ thế giới, nhận dạng tư thế tay. Không biết gì về em bé hay kịch bản.
    /// </summary>
    [DefaultExecutionOrder(-50)]
    public class HandTracker : MonoBehaviour
    {
        [Tooltip("Độ thẳng (0–1) để coi một ngón là duỗi")]
        [SerializeField] float _extendedThreshold = 0.90f;
        [Tooltip("Dáng tay mới phải giữ bao nhiêu frame mới đổi (chống chập chờn)")]
        [SerializeField] int _poseStableFrames = 3;
        [Tooltip("Simulator không có dáng 2 ngón: coi dáng chỉ 1 ngón là 2 ngón khi chạy trong Editor")]
        [SerializeField] bool _treatPointAsTwoFingersInEditor = true;

        public HandSample Left { get; } = new HandSample { side = HandSide.Left };
        public HandSample Right { get; } = new HandSample { side = HandSide.Right };
        public bool HasSubsystem => _subsystem != null && _subsystem.running;

        /// <summary>Cho kiểm thử: bật thì tay này do code bên ngoài điền dữ liệu, không đọc XR Hands.</summary>
        public void SetSynthetic(HandSide side, bool on)
        {
            if (on) _synthetic.Add(side); else _synthetic.Remove(side);
            _history.Remove(side);
        }

        class History { public Vector3 palm, fingers; public string candidate = ""; public int candidateFrames; }

        readonly HashSet<HandSide> _synthetic = new();
        readonly Dictionary<HandSide, History> _history = new();
        XRHandSubsystem _subsystem;
        Transform _trackingSpace;
        static readonly List<XRHandSubsystem> s_Subsystems = new();

        void Update()
        {
            if (_subsystem == null || !_subsystem.running) FindSubsystem();
            if (_trackingSpace == null)
            {
                var origin = FindFirstObjectByType<XROrigin>();
                if (origin) _trackingSpace = origin.CameraFloorOffsetObject ? origin.CameraFloorOffsetObject.transform : origin.transform;
            }

            bool ready = _subsystem != null && _subsystem.running && _trackingSpace != null;
            Process(HandSide.Left, Left, ready ? _subsystem.leftHand : default, ready);
            Process(HandSide.Right, Right, ready ? _subsystem.rightHand : default, ready);
        }

        void Process(HandSide side, HandSample s, XRHand hand, bool ready)
        {
            if (_synthetic.Contains(side)) return;
            if (!ready || !Read(hand, s)) Lost(s);
        }

        void FindSubsystem()
        {
            s_Subsystems.Clear();
            SubsystemManager.GetSubsystems(s_Subsystems);
            _subsystem = s_Subsystems.Find(s => s.running);
        }

        void Lost(HandSample s)
        {
            s.tracked = false;
            s.palmVelocity = s.fingersVelocity = Vector3.zero;
            s.pose = "";
            _history.Remove(s.side);   // lần thấy lại không tính vận tốc từ vị trí cũ
        }

        bool Read(XRHand hand, HandSample s)
        {
            // Bắt buộc: lòng bàn tay + cổ tay. Đầu ngón thiếu thì lấy lòng bàn tay thay.
            if (!hand.isTracked || !TryPos(hand, XRHandJointID.Palm, out s.palm) || !TryPos(hand, XRHandJointID.Wrist, out s.wrist))
                return false;
            if (!TryPos(hand, XRHandJointID.IndexTip, out s.indexTip)) s.indexTip = s.palm;
            if (!TryPos(hand, XRHandJointID.MiddleTip, out s.middleTip)) s.middleTip = s.palm;
            if (!TryPos(hand, XRHandJointID.RingTip, out s.ringTip)) s.ringTip = s.middleTip;
            if (!TryPos(hand, XRHandJointID.LittleTip, out s.littleTip)) s.littleTip = s.ringTip;
            if (!TryPos(hand, XRHandJointID.IndexProximal, out s.indexProximal)) s.indexProximal = s.palm;
            if (!TryPos(hand, XRHandJointID.MiddleProximal, out s.middleProximal)) s.middleProximal = s.palm;
            if (hand.GetJoint(XRHandJointID.Wrist).TryGetPose(out var wp)) s.wristRotation = _trackingSpace.rotation * wp.rotation;
            s.ComputeDerived();
            s.tracked = true;

            var fingers = (s.indexTip + s.middleTip) * 0.5f;
            float dt = Mathf.Max(Time.deltaTime, 1e-4f);
            if (_history.TryGetValue(s.side, out var hist))
            {
                s.palmVelocity = Vector3.Lerp(s.palmVelocity, (s.palm - hist.palm) / dt, 0.6f);
                s.fingersVelocity = Vector3.Lerp(s.fingersVelocity, (fingers - hist.fingers) / dt, 0.6f);
            }
            else
            {
                hist = new History();
                _history[s.side] = hist;
                s.palmVelocity = s.fingersVelocity = Vector3.zero;
            }
            hist.palm = s.palm;
            hist.fingers = fingers;

            var i = Extended(hand, XRHandJointID.IndexProximal, XRHandJointID.IndexIntermediate, XRHandJointID.IndexDistal, XRHandJointID.IndexTip);
            var m = Extended(hand, XRHandJointID.MiddleProximal, XRHandJointID.MiddleIntermediate, XRHandJointID.MiddleDistal, XRHandJointID.MiddleTip);
            var r = Extended(hand, XRHandJointID.RingProximal, XRHandJointID.RingIntermediate, XRHandJointID.RingDistal, XRHandJointID.RingTip);
            var l = Extended(hand, XRHandJointID.LittleProximal, XRHandJointID.LittleIntermediate, XRHandJointID.LittleDistal, XRHandJointID.LittleTip);
            s.indexExtended = i == true; s.middleExtended = m == true; s.ringExtended = r == true; s.littleExtended = l == true;

            // Dáng tay mới phải ổn định vài frame mới đổi
            var candidate = Classify(i, m, r, l);
            if (candidate == hist.candidate) hist.candidateFrames++;
            else { hist.candidate = candidate; hist.candidateFrames = 1; }
            if (hist.candidateFrames >= _poseStableFrames) s.pose = candidate;
            return true;
        }

        // Khớp thiếu dữ liệu (null) → không kết luận được → "" (chưa rõ), không đoán bừa
        string Classify(bool? i, bool? m, bool? r, bool? l)
        {
            if (i == null || m == null || r == null || l == null) return "";
            if (i.Value && m.Value && r.Value && l.Value) return HandPoses.OpenPalm;
            if (i.Value && m.Value && !r.Value && !l.Value) return HandPoses.TwoFingers;
            if (i.Value && !m.Value && !r.Value && !l.Value)
                return Application.isEditor && _treatPointAsTwoFingersInEditor ? HandPoses.TwoFingers : "point";
            if (!i.Value && !m.Value && !r.Value && !l.Value) return "fist";
            return "other";
        }

        bool? Extended(XRHand hand, XRHandJointID a, XRHandJointID b, XRHandJointID c, XRHandJointID d)
        {
            if (!TryPos(hand, a, out var pa) || !TryPos(hand, b, out var pb) || !TryPos(hand, c, out var pc) || !TryPos(hand, d, out var pd)) return null;
            float path = Vector3.Distance(pa, pb) + Vector3.Distance(pb, pc) + Vector3.Distance(pc, pd);
            return path > 1e-4f && Vector3.Distance(pa, pd) / path >= _extendedThreshold;
        }

        bool TryPos(XRHand hand, XRHandJointID id, out Vector3 world)
        {
            if (hand.GetJoint(id).TryGetPose(out var pose))
            {
                world = _trackingSpace.TransformPoint(pose.position);
                return true;
            }
            world = default;
            return false;
        }
    }
}
