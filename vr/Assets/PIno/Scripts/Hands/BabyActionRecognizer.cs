using System;
using System.Collections.Generic;
using PIno.Actions;
using PIno.Baby;
using UnityEngine;
using UnityEngine.XR.Interaction.Toolkit.Interactables;
using UnityEngine.XR.Interaction.Toolkit.Interactors;

namespace PIno.Hands
{
    /// <summary>Một cú vỗ / ấn vừa được nhận (để hiệu ứng, âm thanh, animation phản hồi).</summary>
    public struct HitInfo
    {
        public string action;
        public BabyZone zone;
        public Vector3 point, normal;   // điểm chạm và pháp tuyến hướng ra ngoài da
        public HandSide side;
        public float speed;             // m/s lao vào bề mặt (vỗ) hoặc độ sâu ấn (m)
    }

    /// <summary>
    /// Nhận ra thao tác trên em bé từ dữ liệu tay và gửi vào ActionBus (source = "hand"):
    /// - Vỗ: một điểm bất kỳ trên tay (lòng, gót, ngón) lao vào bề mặt một vùng đủ nhanh → "back_blow" @vùng [dáng tay].
    ///   Dò cả đoạn đường tay đi giữa 2 khung hình nên vỗ nhanh xuyên qua vẫn bắt được.
    /// - Ấn: tay đặt lên vùng ấn (mặc định Ngực), lún ≥ pressDepth rồi nâng lên → "chest_thrust" @vùng [dáng tay]
    /// - Úp/lật bé: hướng mặt bé đổi và giữ ổn định → "turn_prone"/"turn_supine" [head_down|head_up]
    /// Tay đang bế (grab) hoặc đang đỡ bé (cẳng tay) không được tính là tay thao tác.
    /// </summary>
    [DefaultExecutionOrder(20)]
    public class BabyActionRecognizer : MonoBehaviour
    {
        [SerializeField] HandTracker _hands;
        [SerializeField] BabyController _baby;

        [Header("Chạm")]
        [SerializeField, Tooltip("Khoảng cách (m) coi là chạm vùng")] float _touchDistance = 0.018f;
        [SerializeField, Tooltip("Phải rời ra xa thêm (m) mới tính là nhấc tay")] float _releaseMargin = 0.015f;

        [Header("Vỗ")]
        [SerializeField, Tooltip("Tốc độ lao vào bề mặt tối thiểu (m/s)")] float _strikeSpeed = 0.25f;
        [SerializeField, Tooltip("Thời gian sau khi chạm vẫn còn nhận là vỗ (s)")] float _strikeWindow = 0.12f;
        [SerializeField, Tooltip("Tay đang đi lên nhanh hơn mức này (m/s) thì không tính là vỗ (đang luồn tay đỡ bé)")] float _maxUpwardSpeed = 0.15f;

        [Header("Ấn")]
        [SerializeField, Tooltip("Độ sâu ấn tối thiểu (m)")] float _pressDepth = 0.010f;
        [SerializeField, Tooltip("Vùng nhận thao tác ấn")] BabyZoneType[] _pressZones = { BabyZoneType.Chest };

        [Header("Úp / lật")]
        [SerializeField, Range(0f, 1f)] float _turnThreshold = 0.6f;
        [SerializeField, Tooltip("Giữ hướng mới bao lâu mới tính (s)")] float _turnStableTime = 0.2f;

        [Header("Chống đếm trùng giữa hai tay")]
        [SerializeField] float _dedupeWindow = 0.12f;

        /// <summary>Phát sau khi một cú vỗ/ấn đã được gửi vào ActionBus (kịch bản đã chấm xong).</summary>
        public static event Action<HitInfo> Hit;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
        static void ResetStatics() => Hit = null;

        class Contact
        {
            public bool touching;
            public BabyZone zone;
            public int point;            // chỉ số điểm tay (HandSample.points)
            public Vector3 normalLocal;  // hướng ra ngoài của bề mặt lúc chạm (hệ tọa độ của vùng)
            public Vector3 hitPoint;
            public Vector3 anchorLocal, normalBaby;   // điểm chạm + pháp tuyến theo hệ tọa độ thân bé (đo độ sâu ấn)
            public float startTime, peakSpeed;
            public bool struck;
            public float baseline, valley;
            public bool pressed;
        }

        class HandState
        {
            public readonly Contact contact = new Contact();
            public readonly Vector3[] prev = new Vector3[HandSample.PointCount];
            public readonly Vector3[] vel = new Vector3[HandSample.PointCount];
            public bool hasPrev;
        }

        readonly Dictionary<HandSide, HandState> _state = new()
        {
            { HandSide.Left, new HandState() }, { HandSide.Right, new HandState() },
        };
        BabyZone[] _zones;
        Collider[] _colliders;
        XRGrabInteractable _grab;
        BabyCarrier _carrier;
        Vector3 _prevBabyPos;
        string _lastId, _lastZone; float _lastTime = -1f;

        enum Facing { Unknown, Up, Down }
        Facing _facing = Facing.Unknown, _candidate = Facing.Unknown;
        float _candidateSince;

        void Awake()
        {
            if (!_hands) _hands = FindFirstObjectByType<HandTracker>();
            if (!_baby) _baby = FindFirstObjectByType<BabyController>();
        }

        void Start()
        {
            if (!_baby) return;
            _zones = _baby.GetComponentsInChildren<BabyZone>(true);
            _colliders = new Collider[_zones.Length];
            for (int i = 0; i < _zones.Length; i++) _colliders[i] = _zones[i].GetComponent<Collider>();
            _grab = _baby.GetComponent<XRGrabInteractable>();
            _carrier = _baby.GetComponent<BabyCarrier>();
            _prevBabyPos = _baby.transform.position;
        }

        void Update()
        {
            if (!_baby || _zones == null) return;

            float dt = Mathf.Max(Time.deltaTime, 1e-4f);
            var babyVel = (_baby.transform.position - _prevBabyPos) / dt;
            _prevBabyPos = _baby.transform.position;

            if (_hands)
            {
                UpdateHand(_hands.Left, babyVel, dt);
                UpdateHand(_hands.Right, babyVel, dt);
            }
            UpdateFacing();
        }

        // ---------- Vỗ & ấn ----------
        void UpdateHand(HandSample h, Vector3 babyVel, float dt)
        {
            var st = _state[h.side];
            var c = st.contact;
            if (!h.tracked || IsHolding(h.side) || (_carrier && _carrier.IsSupporting(h.side)))
            {
                // Mất tracking / chuyển sang bế, đỡ: bỏ tiếp xúc, KHÔNG chốt lần ấn dở (không thấy pha nhả tay)
                Release(c, h, countPress: false);
                st.hasPrev = false;
                return;
            }

            for (int i = 0; i < HandSample.PointCount; i++)
                st.vel[i] = st.hasPrev ? (h.points[i] - st.prev[i]) / dt - babyVel : Vector3.zero;

            if (!c.touching)
            {
                if (!FindNearest(h, out int zi, out int pi, out float dist, out Vector3 closest) || dist > _touchDistance)
                {
                    // Vỗ nhanh: tay có thể đi xuyên qua vùng giữa 2 khung hình
                    if (!st.hasPrev || !Sweep(st, h, out zi, out pi, out closest, out var hitNormal)) { Remember(st, h); return; }
                    Begin(c, zi, pi, closest, hitNormal, h);
                }
                else
                {
                    var p = h.points[pi];
                    var n = dist > 1e-4f ? (p - closest) / dist : (p - _colliders[zi].bounds.center).normalized;
                    Begin(c, zi, pi, closest, n, h);
                }
            }
            else
            {
                // Còn chạm không: đo so với điểm chạm gắn theo thân bé (không theo xương đang ho/thở/nảy),
                // bằng đúng điểm tay đã chọn lúc bắt đầu
                var p = h.points[c.point];
                var anchor = _baby.transform.TransformPoint(c.anchorLocal);
                var n = _baby.transform.TransformDirection(c.normalBaby);
                var off = p - anchor;
                float lateral = Vector3.ProjectOnPlane(off, n).magnitude;
                if (Vector3.Dot(off, n) > _touchDistance + _releaseMargin || lateral > 0.06f) { Release(c, h); Remember(st, h); return; }
            }

            var normal = c.zone.transform.TransformDirection(c.normalLocal);
            var pt = h.points[c.point];

            // Vỗ: trong khoảng ngắn sau khi chạm, tốc độ lao vào bề mặt (lấy đỉnh) đủ lớn
            if (!c.struck && !c.pressed && Time.time - c.startTime <= _strikeWindow)
            {
                var v = st.vel[c.point];
                if (v.y <= _maxUpwardSpeed) c.peakSpeed = Mathf.Max(c.peakSpeed, -Vector3.Dot(v, normal));
                if (c.peakSpeed >= _strikeSpeed && _carrier && _carrier.IsPlacingForSandwich(h.side)) c.struck = true; // áp tay để kẹp, không phải vỗ
                else if (c.peakSpeed >= _strikeSpeed)
                {
                    c.struck = true;
                    Publish(ActionIds.BackBlow, c.zone, h, c.hitPoint, normal, c.peakSpeed);
                }
            }
            if (c.struck || !IsPressZone(c.zone)) { Remember(st, h); return; } // vỗ: nhấc tay ra mới tính cú tiếp theo

            // Ấn: bắt đỉnh – đáy theo pháp tuyến bề mặt (tay có thể nghỉ trên ngực giữa các lần ấn)
            float hgt = Height(c, pt);
            if (!c.pressed)
            {
                c.baseline = Mathf.Max(c.baseline, hgt);
                if (c.baseline - hgt >= _pressDepth) { c.pressed = true; c.valley = hgt; }
            }
            else
            {
                c.valley = Mathf.Min(c.valley, hgt);
                if (hgt - c.valley >= _pressDepth * 0.6f)
                {
                    c.pressed = false;
                    float depth = c.baseline - c.valley;
                    c.baseline = hgt;
                    Publish(ActionIds.ChestThrust, c.zone, h, pt, normal, depth);
                }
            }
            Remember(st, h);
        }

        void Begin(Contact c, int zi, int pi, Vector3 closest, Vector3 n, HandSample h)
        {
            // Pháp tuyến suy biến (điểm tay nằm đúng tâm vùng): lấy hướng từ thân bé ra điểm tay
            if (n.sqrMagnitude < 1e-6f || !float.IsFinite(n.x) || !float.IsFinite(n.y) || !float.IsFinite(n.z))
            {
                n = h.points[pi] - _baby.transform.position;
                n = n.sqrMagnitude > 1e-6f ? n.normalized : _baby.transform.up;
            }
            c.touching = true;
            c.zone = _zones[zi];
            c.point = pi;
            c.normalLocal = c.zone.transform.InverseTransformDirection(n);
            c.hitPoint = closest;
            c.anchorLocal = _baby.transform.InverseTransformPoint(closest);
            c.normalBaby = _baby.transform.InverseTransformDirection(n);
            c.startTime = Time.time;
            c.peakSpeed = 0f;
            c.struck = c.pressed = false;
            c.baseline = Height(c, h.points[pi]);
        }

        static void Remember(HandState st, HandSample h)
        {
            Array.Copy(h.points, st.prev, HandSample.PointCount);
            st.hasPrev = true;
        }

        bool IsPressZone(BabyZone z) => Array.IndexOf(_pressZones, z.Type) >= 0;

        bool FindNearest(HandSample h, out int zoneIndex, out int pointIndex, out float bestDist, out Vector3 bestClosest)
        {
            // Gần nhất thắng; nếu cùng nằm trong nhiều vùng (miệng trong mặt trong đầu) thì vùng nhỏ hơn thắng
            zoneIndex = -1; pointIndex = 0; bestDist = float.MaxValue; bestClosest = default;
            float bestVolume = float.MaxValue;
            for (int zi = 0; zi < _colliders.Length; zi++)
            {
                var col = _colliders[zi];
                if (!Usable(col)) continue;
                var b = col.bounds;
                float volume = b.size.x * b.size.y * b.size.z;
                for (int pi = 0; pi < HandSample.PointCount; pi++)
                {
                    var p = h.points[pi];
                    if (b.SqrDistance(p) > _touchDistance * _touchDistance * 4f) continue; // lọc nhanh vùng xa
                    var cp = col.ClosestPoint(p);
                    float d = Vector3.Distance(cp, p);
                    if (d < bestDist - 1e-4f || (Mathf.Abs(d - bestDist) <= 1e-4f && volume < bestVolume))
                    {
                        bestDist = d; bestVolume = volume; zoneIndex = zi; pointIndex = pi; bestClosest = cp;
                    }
                }
            }
            return zoneIndex >= 0;
        }

        // Đoạn đường mỗi điểm tay đi từ khung trước đến khung này có cắt vùng nào không (lấy chỗ cắt sớm nhất)
        bool Sweep(HandState st, HandSample h, out int zoneIndex, out int pointIndex, out Vector3 point, out Vector3 normal)
        {
            zoneIndex = -1; pointIndex = 0; point = default; normal = default;
            float best = float.MaxValue;
            for (int pi = 0; pi < HandSample.PointCount; pi++)
            {
                var a = st.prev[pi];
                var seg = h.points[pi] - a;
                float len = seg.magnitude;
                if (len < 0.004f) continue;
                var ray = new Ray(a, seg / len);
                for (int zi = 0; zi < _colliders.Length; zi++)
                {
                    var col = _colliders[zi];
                    if (!Usable(col) || !col.Raycast(ray, out var hit, len + _touchDistance)) continue;
                    if (hit.distance >= best) continue;
                    best = hit.distance; zoneIndex = zi; pointIndex = pi; point = hit.point; normal = hit.normal;
                }
            }
            return zoneIndex >= 0;
        }

        static bool Usable(Collider col) => col && col.enabled && col.gameObject.activeInHierarchy;

        // Độ cao của điểm so với chỗ chạm, theo pháp tuyến lúc chạm, tính theo thân bé
        // (không theo xương: bé thở / nảy khi bị ấn không làm lệch phép đo)
        float Height(Contact c, Vector3 p)
            => Vector3.Dot(p - _baby.transform.TransformPoint(c.anchorLocal), _baby.transform.TransformDirection(c.normalBaby));

        void Release(Contact c, HandSample h, bool countPress = true)
        {
            if (!c.touching) return;
            // Đang ấn đủ sâu mà nhấc thẳng tay ra (tay vẫn đang thấy) → vẫn tính là một lần ấn
            if (countPress && h.tracked && c.pressed && c.baseline - c.valley >= _pressDepth)
                Publish(ActionIds.ChestThrust, c.zone, h, h.points[c.point], c.zone.transform.TransformDirection(c.normalLocal), c.baseline - c.valley);
            c.touching = c.struck = c.pressed = false;
            c.zone = null;
        }

        bool IsHolding(HandSide side)
        {
            if (!_grab || !_grab.isSelected) return false;
            foreach (var interactor in _grab.interactorsSelecting)
            {
                var hd = interactor.handedness;
                if ((side == HandSide.Left && hd == InteractorHandedness.Left) || (side == HandSide.Right && hd == InteractorHandedness.Right))
                    return true;
            }
            return false;
        }

        // ---------- Úp / lật ----------
        void UpdateFacing()
        {
            // Mặt và ngực bé hướng theo +Y của root; đầu nằm phía -X (xem BabyModelInstaller)
            float up = Vector3.Dot(_baby.transform.up, Vector3.up);
            var now = up <= -_turnThreshold ? Facing.Down : up >= _turnThreshold ? Facing.Up : Facing.Unknown;
            if (now == Facing.Unknown) return;                 // đang nghiêng: chưa quyết

            if (now != _candidate) { _candidate = now; _candidateSince = Time.time; }
            if (now == _facing || Time.time - _candidateSince < _turnStableTime) return;

            var prev = _facing;
            _facing = now;
            if (prev == Facing.Unknown) return;                 // lần đầu chỉ ghi nhận

            bool headDown = (-_baby.transform.right).y < -0.05f;
            ActionBus.Publish(now == Facing.Down ? ActionIds.TurnProne : ActionIds.TurnSupine, "hand", "", headDown ? "head_down" : "head_up");
        }

        void Publish(string id, BabyZone zone, HandSample h, Vector3 point, Vector3 normal, float speed)
        {
            string z = zone ? zone.Type.ToString() : "";
            if (id == _lastId && z == _lastZone && Time.time - _lastTime < _dedupeWindow) return; // tay kia vừa làm cùng việc
            _lastId = id; _lastZone = z; _lastTime = Time.time;
            ActionBus.Publish(id, "hand", z, h.pose, h.side);
            Hit?.Invoke(new HitInfo { action = id, zone = zone, point = point, normal = normal, side = h.side, speed = speed });
        }

        /// <summary>Cho bảng debug: tay đang chạm vùng nào.</summary>
        public string DebugState(HandSide side)
        {
            if (IsHolding(side)) return "đang bế";
            if (_carrier && _carrier.IsSupporting(side)) return "đang đỡ bé";
            var c = _state[side].contact;
            return c.touching ? $"{c.zone.Type}{(c.pressed ? " (đang ấn)" : "")}" : "-";
        }
    }
}
