using System;
using PIno.Actions;
using PIno.Hands;
using PIno.Scenario;
using UnityEngine;
using UnityEngine.XR.Interaction.Toolkit;
using UnityEngine.XR.Interaction.Toolkit.Interactables;

namespace PIno.Baby
{
    public enum CarryState { Resting, OnArm, Sandwich, Held, Falling, Dropped, Suspended }

    /// <summary>
    /// Cách bé được đỡ trong không gian (thay cho vật lý lăn tự do):
    /// - Resting: nằm yên trên mặt phẳng (bàn, giường), giữ nguyên úp/ngửa. Không lăn.
    /// - OnArm: nằm dọc một cẳng tay, đầu về phía bàn tay. Luồn cẳng tay xuống dưới bé là bế được, không cần nắm.
    /// - Sandwich: hai cẳng tay kẹp bé ở giữa (kỹ thuật lật bé khi sơ cứu). Xoay hai tay là bé xoay theo;
    ///   rút một tay ra thì bé nằm lại trên tay đang ở dưới.
    /// - Held: đang bị nắm (XRGrabInteractable, phương án dự phòng).
    /// - Falling: trượt khỏi tay / thả giữa không trung. Rơi xa hoặc chạm sàn = làm rơi bé (lỗi drop_baby).
    /// Quy ước trục của bé: đầu ở -X, mặt/ngực ở +Y (xem BabyModelInstaller).
    /// </summary>
    [DefaultExecutionOrder(10)]
    [RequireComponent(typeof(Rigidbody))]
    public class BabyCarrier : MonoBehaviour
    {
        [SerializeField] HandTracker _hands;
        [SerializeField] CapsuleCollider _body;

        [Header("Đỡ bằng cẳng tay")]
        [SerializeField, Tooltip("Bán kính cẳng tay (m)")] float _armRadius = 0.035f;
        [SerializeField, Tooltip("Khoảng cách ngang tối đa từ trục thân bé tới cẳng tay để bế được (m)")] float _catchHorizontal = 0.08f;
        [SerializeField, Tooltip("Cẳng tay phải giữ dưới bé bao lâu mới bế (s)")] float _attachTime = 0.15f;
        [SerializeField, Tooltip("Cẳng tay dốc quá góc này (độ) thì bé trượt khỏi tay")] float _slipAngle = 60f;
        [SerializeField, Tooltip("Độ 'mềm' khi bé đi theo tay (càng lớn càng bám chặt)")] float _follow = 18f;

        [Header("Kẹp hai tay để lật")]
        [SerializeField, Tooltip("Cẳng tay kia phải nằm gần trục thân bé trong khoảng này (m)")] float _sandwichDistance = 0.11f;
        [SerializeField, Tooltip("Hai cẳng tay lệch nhau tối đa (độ)")] float _sandwichMaxAngle = 50f;
        [SerializeField] float _sandwichTime = 0.25f;
        [SerializeField, Tooltip("Một tay rời xa quá mức này (m) thì thôi kẹp")] float _sandwichRelease = 0.16f;

        [Header("Rơi")]
        [SerializeField, Tooltip("Rơi cao hơn mức này (m) thì tính là làm rơi bé")] float _dropHeight = 0.25f;
        [SerializeField, Tooltip("Thấp hơn độ cao này (m) coi là sàn nhà")] float _floorHeight = 0.2f;
        [SerializeField, Tooltip("Mất dấu tay đang đỡ bao lâu (s) thì đặt bé lại chỗ cũ")] float _lostTimeout = 1.5f;

        public CarryState State { get; private set; } = CarryState.Resting;
        /// <summary>Tay đang đỡ (OnArm) hoặc tay ở dưới (Sandwich).</summary>
        public HandSide SupportHand { get; private set; }
        public HandSide TopHand { get; private set; }
        /// <summary>Bé đang được đỡ bởi mặt phẳng (tay chân tựa xuống mặt nằm, không buông thõng).</summary>
        public bool OnSurface => State == CarryState.Resting || State == CarryState.Dropped;
        public event Action<CarryState> StateChanged;

        Rigidbody _rb;
        XRGrabInteractable _grab;
        ScenarioRunner _runner;
        Pose _spawn;
        float _headX = -0.27f;    // vị trí đầu theo trục X của bé (m)
        float _halfThick = 0.07f; // nửa bề dày thân bé (m)
        float _attachSince = -1f, _sandwichSince = -1f, _releaseSince = -1f, _lostSince = -1f;
        HandSide _attachCandidate, _sandwichCandidate;
        float _sandwichSign = 1f, _armSign = 1f;
        float _slipSince = -1f;
        bool _liftedSinceAttach, _requireArmLeave;
        float _fallStartY, _droppedAt;
        Vector3 _vel;     // vận tốc làm mượt khi đi theo tay
        Pose _settleFrom, _settleTo; float _settleT = 1f;

        void Awake()
        {
            _rb = GetComponent<Rigidbody>();
            _grab = GetComponent<XRGrabInteractable>();
            if (!_hands) _hands = FindFirstObjectByType<HandTracker>();
            if (!_body) _body = GetComponentInChildren<CapsuleCollider>();
            _runner = FindFirstObjectByType<ScenarioRunner>();
        }

        void Start()
        {
            _spawn = new Pose(transform.position, transform.rotation);
            if (_body)
            {
                _halfThick = Mathf.Max(0.04f, _body.radius * 0.85f);
                var headZone = Array.Find(GetComponentsInChildren<BabyZone>(true), z => z.Type == BabyZoneType.Head);
                if (headZone) _headX = Mathf.Min(-0.15f, transform.InverseTransformPoint(headZone.transform.position).x);
            }
            SetRestingPhysics();
        }

        void OnEnable()
        {
            if (_grab)
            {
                _grab.selectEntered.AddListener(OnGrab);
                _grab.selectExited.AddListener(OnRelease);
            }
            if (_runner) _runner.PhaseChanged += OnPhase;
        }

        void OnDisable()
        {
            if (_grab)
            {
                _grab.selectEntered.RemoveListener(OnGrab);
                _grab.selectExited.RemoveListener(OnRelease);
            }
            if (_runner) _runner.PhaseChanged -= OnPhase;
        }

        void OnPhase(ScenarioPhase p)
        {
            if (p == ScenarioPhase.Idle && State != CarryState.Suspended) Respawn();
        }

        // ---------- API ----------
        public bool IsSupporting(HandSide side) =>
            (State == CarryState.OnArm && SupportHand == side) ||
            (State == CarryState.Sandwich && (SupportHand == side || TopHand == side));

        /// <summary>Cho kiểm thử: tạm ngưng để code bên ngoài điều khiển bé trực tiếp.</summary>
        public void Suspend(bool on)
        {
            if (on) { SetState(CarryState.Suspended); _rb.isKinematic = true; }
            else if (State == CarryState.Suspended) Settle();
        }

        /// <summary>Đặt bé về chỗ ban đầu (bàn thay tã), nằm ngửa.</summary>
        public void Respawn()
        {
            _rb.isKinematic = true;
            transform.SetPositionAndRotation(_spawn.position, _spawn.rotation);
            _vel = Vector3.zero;
            SetState(CarryState.Resting);
            _settleT = 1f;
            GetComponent<BabyAnimator>()?.ResetPose();
        }

        // ---------- Vòng lặp ----------
        void Update()
        {
            switch (State)
            {
                case CarryState.Resting:
                    AnimateSettle();
                    TryAttach();
                    break;
                case CarryState.Falling:
                    TryAttach();
                    if (State == CarryState.Falling && transform.position.y < -2f)
                    {
                        ActionBus.Publish(ActionIds.DropBaby, "carrier"); // lọt khỏi sàn: vẫn là làm rơi bé
                        Respawn();
                    }
                    break;
                case CarryState.OnArm:
                    UpdateOnArm();
                    break;
                case CarryState.Sandwich:
                    UpdateSandwich();
                    break;
                case CarryState.Dropped:
                    if (Time.time - _droppedAt > 1.5f) Respawn();
                    break;
            }
        }

        // Cẳng tay h đang nằm dưới bé, đủ gần trục thân bé, đủ nằm ngang
        bool ArmUnderBaby(HandSample h)
        {
            if (h == null || !h.tracked || IsGrabbing(h.side)) return false;
            ArmSegment(h, out var a, out var b);
            var dir = (a - b).normalized;
            if (Mathf.Abs(Mathf.Asin(Mathf.Clamp(dir.y, -1f, 1f))) * Mathf.Rad2Deg > _slipAngle - 10f) return false;

            BodySegment(out var head, out var hip);
            ClosestPoints(a, b, head, hip, out var onArm, out var onBody);
            var d = onBody - onArm;
            float horiz = Vector3.ProjectOnPlane(d, Vector3.up).magnitude;
            float vert = d.y;
            return horiz <= _catchHorizontal && vert >= -0.01f && vert <= _halfThick + _armRadius + 0.06f;
        }

        void TryAttach()
        {
            if (!_hands) return;
            HandSide found = HandSide.None;
            if (ArmUnderBaby(_hands.Left)) found = HandSide.Left;
            else if (ArmUnderBaby(_hands.Right)) found = HandSide.Right;

            if (found == HandSide.None) { _attachSince = -1f; _requireArmLeave = false; return; }
            if (_requireArmLeave) return;   // vừa đặt bé xuống, tay còn ở dưới bé
            if (found != _attachCandidate || _attachSince < 0f) { _attachCandidate = found; _attachSince = Time.time; }
            // Đang rơi thì bắt ngay; đang nằm thì đợi tay ổn định một chút
            if (State == CarryState.Falling || Time.time - _attachSince >= _attachTime)
            {
                if (State == CarryState.Falling && CheckFallDistance(transform.position.y)) return; // đã nằm trên sàn
                AttachTo(found);
            }
        }

        void AttachTo(HandSide side)
        {
            SupportHand = side;
            TopHand = HandSide.None;
            _armSign = Vector3.Dot(transform.up, Vector3.up) >= 0f ? 1f : -1f; // ngửa giữ ngửa, úp giữ úp
            _rb.isKinematic = true;
            _rb.constraints = RigidbodyConstraints.FreezeRotation;
            _vel = Vector3.zero;
            _lostSince = -1f;
            _slipSince = -1f;
            _sandwichSince = -1f;
            _attachSince = -1f;
            // Đang ở sát mặt bàn lúc bế thì phải nhấc lên rồi mới tính "đặt xuống"; đổi tay giữa không trung thì coi như đã nhấc
            _liftedSinceAttach = !(SurfaceBelow(out var sy) && transform.position.y - _halfThick - sy < 0.05f);
            SetState(CarryState.OnArm);
        }

        void UpdateOnArm()
        {
            var h = Hand(SupportHand);
            if (!h.tracked)
            {
                // Mất dấu tay: giữ bé lơ lửng tại chỗ một lúc (không tính lỗi), lâu quá thì đặt bé về chỗ cũ
                if (_lostSince < 0f) _lostSince = Time.time;
                if (Time.time - _lostSince > _lostTimeout) Respawn();
                return;
            }
            _lostSince = -1f;

            ArmSegment(h, out var a, out var b);
            var toElbow = (b - a).normalized;
            float slope = Mathf.Abs(Mathf.Asin(Mathf.Clamp(toElbow.y, -1f, 1f))) * Mathf.Rad2Deg;
            // Dốc liên tục một lúc mới trượt (một mẫu tracking nhiễu không làm rơi bé)
            if (slope > _slipAngle)
            {
                if (_slipSince < 0f) _slipSince = Time.time;
                if (Time.time - _slipSince >= 0.15f) { StartFalling(-toElbow * 0.6f * Mathf.Sign(toElbow.y)); return; }
            }
            else _slipSince = -1f;

            // Đặt bé xuống: đã nhấc bé lên rồi hạ tay cho bé chạm mặt bàn/giường → bé nằm lại đó
            if (SurfaceBelow(out var surfaceY))
            {
                float gap = transform.position.y - _halfThick - surfaceY;
                if (gap > 0.05f) _liftedSinceAttach = true;
                else if (_liftedSinceAttach && gap < 0.01f)
                {
                    _requireArmLeave = true;   // phải rút tay ra khỏi dưới bé rồi mới bế lại được
                    Settle();
                    return;
                }
            }

            var n = Vector3.ProjectOnPlane(Vector3.up, toElbow).normalized;
            var rot = BabyRotation(toElbow, _armSign * n);
            // Đầu bé nằm ở lòng bàn tay (đỡ hàm/gáy), thân dọc theo cẳng tay
            var handPoint = h.wrist + h.handForward * 0.05f;
            var pos = handPoint + n * (_armRadius + _halfThick) - rot * new Vector3(_headX, 0f, 0f);
            FollowTo(pos, rot);

            // Tay kia đặt dọc lên người bé → bắt đầu kẹp
            var other = Hand(Opposite(SupportHand));
            if (ArmOnTop(other, h, n))
            {
                if (_sandwichSince < 0f) _sandwichSince = Time.time;
                if (Time.time - _sandwichSince >= _sandwichTime) BeginSandwich(SupportHand, other.side);
            }
            else _sandwichSince = -1f;
        }

        // Cẳng tay 'other' nằm phía bên kia người bé so với tay đỡ, áp dọc thân (cả cổ tay lẫn khuỷu đều gần), gần song song tay đỡ.
        // Tay vỗ lưng thì khuỷu ở xa người bé nên không bị nhầm là kẹp.
        bool ArmOnTop(HandSample other, HandSample support, Vector3 supportUp, float slack = 0f)
        {
            if (other == null || !other.tracked || IsGrabbing(other.side)) return false;
            ArmSegment(other, out var a, out var b);
            ArmSegment(support, out var sa, out var sb);
            float angle = Vector3.Angle(b - a, sb - sa);
            if (angle > _sandwichMaxAngle) return false;
            BodySegment(out var head, out var hip);
            ClosestPoints(a, b, head, hip, out var onArm, out var onBody);
            if (Vector3.Distance(onArm, onBody) > _sandwichDistance + slack) return false;
            // Khuỷu cũng phải áp sát thân (không nới): tay vỗ lưng luôn nhấc khuỷu lên cao nên không bị nhầm là kẹp
            if (DistanceToBody(b, head, hip) > _sandwichDistance + 0.05f) return false;
            return Vector3.Dot(onArm - onBody, supportUp) > 0.02f;
        }

        static float DistanceToBody(Vector3 p, Vector3 head, Vector3 hip)
        {
            var ab = hip - head;
            float k = Mathf.Clamp01(Vector3.Dot(p - head, ab) / Mathf.Max(ab.sqrMagnitude, 1e-6f));
            return Vector3.Distance(p, head + ab * k);
        }

        /// <summary>Tay này đang áp lên người bé để chuẩn bị kẹp (không tính là vỗ/ấn).</summary>
        public bool IsPlacingForSandwich(HandSide side)
        {
            if (State != CarryState.OnArm || side == SupportHand || side == HandSide.None) return false;
            var support = Hand(SupportHand);
            ArmSegment(support, out var a, out var b);
            var n = Vector3.ProjectOnPlane(Vector3.up, (b - a).normalized).normalized;
            return ArmOnTop(Hand(side), support, n, slack: 0.1f);  // nới ra: tay đang hạ xuống, chưa áp sát hẳn
        }

        void BeginSandwich(HandSide lower, HandSide upper)
        {
            SupportHand = lower;
            TopHand = upper;
            var v = SandwichAxis(Hand(lower), Hand(upper), out _);
            _sandwichSign = Vector3.Dot(transform.up, v) >= 0f ? 1f : -1f;
            _releaseSince = -1f;
            _lostSince = -1f;
            SetState(CarryState.Sandwich);
        }

        // Trục từ tay dưới sang tay trên (vuông góc thân bé)
        Vector3 SandwichAxis(HandSample lower, HandSample upper, out Vector3 toElbow)
        {
            ArmSegment(lower, out var la, out var lb);
            ArmSegment(upper, out var ua, out var ub);
            toElbow = ((lb - la).normalized + (ub - ua).normalized).normalized;
            if (toElbow.sqrMagnitude < 0.5f) toElbow = (lb - la).normalized;
            var lm = (la + lb) * 0.5f; var um = (ua + ub) * 0.5f;
            var v = Vector3.ProjectOnPlane(um - lm, toElbow);
            return v.sqrMagnitude > 1e-6f ? v.normalized : Vector3.up;
        }

        void UpdateSandwich()
        {
            var lower = Hand(SupportHand); var upper = Hand(TopHand);

            // Mất dấu tay (hai tay che nhau là chuyện thường khi kẹp): giữ nguyên bé, không tính là rút tay
            if (!lower.tracked || !upper.tracked)
            {
                if (_lostSince < 0f) _lostSince = Time.time;
                if (Time.time - _lostSince > _lostTimeout)
                {
                    var seen = lower.tracked ? lower : upper.tracked ? upper : null;
                    if (seen != null && NearBody(seen) && IsBelowBaby(seen)) AttachTo(seen.side);
                    else Respawn();   // không đủ dữ liệu: đặt bé lại chỗ cũ, không ghi lỗi
                }
                return;
            }
            _lostSince = -1f;

            // Rút hẳn một tay ra (vẫn thấy tay nhưng đã rời thân bé)
            bool lowerOk = NearBody(lower), upperOk = NearBody(upper);
            if (!lowerOk || !upperOk)
            {
                if (_releaseSince < 0f) _releaseSince = Time.time;
                if (Time.time - _releaseSince < 0.1f) return;
                EndSandwich(lowerOk ? lower : upperOk ? upper : null);
                return;
            }
            _releaseSince = -1f;

            var v = SandwichAxis(lower, upper, out var toElbow);
            var rot = BabyRotation(toElbow, _sandwichSign * v);
            var handPoint = ((lower.wrist + lower.handForward * 0.05f) + (upper.wrist + upper.handForward * 0.05f)) * 0.5f;
            var pos = handPoint - rot * new Vector3(_headX, 0f, 0f);
            FollowTo(pos, rot);
        }

        bool NearBody(HandSample h)
        {
            ArmSegment(h, out var a, out var b);
            BodySegment(out var head, out var hip);
            ClosestPoints(a, b, head, hip, out var onArm, out var onBody);
            return Vector3.Distance(onArm, onBody) <= _sandwichRelease;
        }

        bool IsBelowBaby(HandSample h)
        {
            ArmSegment(h, out var a, out var b);
            return transform.position.y - ((a + b) * 0.5f).y > -0.02f;
        }

        void EndSandwich(HandSample remaining)
        {
            if (remaining != null && IsBelowBaby(remaining)) { AttachTo(remaining.side); return; } // tay còn lại ở dưới bé
            StartFalling(Vector3.zero);
        }

        // ---------- Nắm (dự phòng) ----------
        void OnGrab(SelectEnterEventArgs _)
        {
            _rb.constraints = RigidbodyConstraints.None;
            SetState(CarryState.Held);
        }

        void OnRelease(SelectExitEventArgs _)
        {
            if (_grab && _grab.isSelected) return; // vẫn còn tay khác nắm
            if (_hands && ArmUnderBaby(_hands.Left)) { AttachTo(HandSide.Left); return; }
            if (_hands && ArmUnderBaby(_hands.Right)) { AttachTo(HandSide.Right); return; }
            if (SurfaceBelow(out var y) && transform.position.y - y < _halfThick + 0.06f) { Settle(); return; }
            StartFalling(Vector3.zero);
        }

        // ---------- Rơi ----------
        void StartFalling(Vector3 initialVelocity)
        {
            _fallStartY = transform.position.y;
            _rb.isKinematic = false;
            _rb.useGravity = true;
            _rb.constraints = RigidbodyConstraints.FreezeRotation; // rơi thẳng, không lăn
            _rb.linearVelocity = initialVelocity + _vel * 0.5f;
            _rb.angularVelocity = Vector3.zero;
            SupportHand = TopHand = HandSide.None;
            SetState(CarryState.Falling);
        }

        void OnCollisionEnter(Collision collision) => Land(collision);

        void OnCollisionStay(Collision collision)
        {
            if (State == CarryState.Falling && _rb.linearVelocity.sqrMagnitude < 0.01f) Land(collision);
        }

        // Chỉ coi là đáp khi chạm một mặt ở phía dưới (quệt cạnh bàn khi đang rơi thì rơi tiếp)
        void Land(Collision collision)
        {
            if (State != CarryState.Falling) return;
            if (collision.collider.attachedRigidbody == _rb) return;
            bool fromBelow = false;
            for (int i = 0; i < collision.contactCount; i++)
                if (collision.GetContact(i).normal.y > 0.5f) { fromBelow = true; break; }
            if (!fromBelow) return;

            float restY = SurfaceBelow(out var surfaceY) ? surfaceY + _halfThick : transform.position.y;
            if (CheckFallDistance(restY)) return;
            Settle();
        }

        // y = độ cao tâm bé khi nằm lại. Rơi xa hoặc xuống sàn = làm rơi bé. Trả về true nếu bé nằm trên sàn (đã xử lý).
        bool CheckFallDistance(float y)
        {
            bool onFloor = y - _halfThick < _floorHeight;
            if (!onFloor && _fallStartY - y < _dropHeight) return false;
            ActionBus.Publish(ActionIds.DropBaby, "carrier");
            if (!onFloor) return false; // rơi xa nhưng vẫn đáp xuống bàn/giường hoặc được bắt lại: ghi lỗi, không đặt lại
            Settle();
            _droppedAt = Time.time;
            SetState(CarryState.Dropped);
            return true;
        }

        // ---------- Nằm yên ----------
        void Settle()
        {
            _rb.isKinematic = true;
            _rb.constraints = RigidbodyConstraints.FreezeRotation;
            float sign = Vector3.Dot(transform.up, Vector3.up) >= 0f ? 1f : -1f;
            var along = Vector3.ProjectOnPlane(transform.right, Vector3.up);
            if (along.sqrMagnitude < 1e-4f) along = Vector3.ProjectOnPlane(_spawn.rotation * Vector3.right, Vector3.up);
            var rot = BabyRotation(along.normalized, Vector3.up * sign);
            var pos = transform.position;
            if (SurfaceBelow(out var surfaceY)) pos.y = surfaceY + _halfThick;
            _settleFrom = new Pose(transform.position, transform.rotation);
            _settleTo = new Pose(pos, rot);
            _settleT = 0f;
            SupportHand = TopHand = HandSide.None;
            SetState(CarryState.Resting);
        }

        void AnimateSettle()
        {
            if (_settleT >= 1f) return;
            _settleT = Mathf.Min(1f, _settleT + Time.deltaTime / 0.25f);
            float k = 1f - (1f - _settleT) * (1f - _settleT);
            transform.SetPositionAndRotation(Vector3.Lerp(_settleFrom.position, _settleTo.position, k),
                                             Quaternion.Slerp(_settleFrom.rotation, _settleTo.rotation, k));
        }

        static readonly RaycastHit[] s_Hits = new RaycastHit[16];

        bool SurfaceBelow(out float y)
        {
            y = 0f;
            var origin = transform.position + Vector3.up * 0.25f;
            int n = Physics.RaycastNonAlloc(origin, Vector3.down, s_Hits, 3f, ~0, QueryTriggerInteraction.Ignore);
            float best = float.MaxValue;
            for (int i = 0; i < n; i++)
            {
                var hit = s_Hits[i];
                if (hit.rigidbody == _rb || hit.collider.transform.IsChildOf(transform)) continue;
                if (hit.collider.GetComponentInParent<CharacterController>()) continue; // người chơi
                if (hit.distance < best) { best = hit.distance; y = hit.point.y; }
            }
            return best < float.MaxValue;
        }

        void SetRestingPhysics()
        {
            _rb.isKinematic = true;
            _rb.constraints = RigidbodyConstraints.FreezeRotation;
            _rb.interpolation = RigidbodyInterpolation.Interpolate;
        }

        // ---------- Tiện ích ----------
        void FollowTo(Vector3 pos, Quaternion rot)
        {
            // Đi theo tay có quán tính nhẹ (như vật nặng nằm trên tay), không giật
            float dt = Time.deltaTime;
            var p = Vector3.SmoothDamp(transform.position, pos, ref _vel, 1f / _follow, Mathf.Infinity, dt);
            var r = Quaternion.Slerp(transform.rotation, rot, 1f - Mathf.Exp(-_follow * 0.8f * dt));
            transform.SetPositionAndRotation(p, r);
        }

        // Trục X của bé hướng về phía khuỷu (đầu ở phía bàn tay), Y = hướng mặt
        static Quaternion BabyRotation(Vector3 xAxis, Vector3 yAxis)
        {
            var y = Vector3.ProjectOnPlane(yAxis, xAxis).normalized;
            if (y.sqrMagnitude < 1e-6f) y = Vector3.up;
            return Quaternion.LookRotation(Vector3.Cross(xAxis, y), y);
        }

        void ArmSegment(HandSample h, out Vector3 a, out Vector3 b) { a = h.ForearmStart; b = h.ForearmEnd; }

        void BodySegment(out Vector3 head, out Vector3 hip)
        {
            head = transform.TransformPoint(new Vector3(_headX * 0.8f, 0f, 0f));
            hip = transform.TransformPoint(new Vector3(-_headX * 0.4f, 0f, 0f));
        }

        HandSample Hand(HandSide s) => s == HandSide.Left ? _hands.Left : _hands.Right;
        static HandSide Opposite(HandSide s) => s == HandSide.Left ? HandSide.Right : HandSide.Left;

        bool IsGrabbing(HandSide side)
        {
            if (!_grab || !_grab.isSelected) return false;
            foreach (var i in _grab.interactorsSelecting)
                if ((side == HandSide.Left && i.handedness == UnityEngine.XR.Interaction.Toolkit.Interactors.InteractorHandedness.Left) ||
                    (side == HandSide.Right && i.handedness == UnityEngine.XR.Interaction.Toolkit.Interactors.InteractorHandedness.Right))
                    return true;
            return false;
        }

        void SetState(CarryState s)
        {
            if (State == s) return;
            State = s;
            Debug.Log($"[Carrier] {s}{(SupportHand != HandSide.None ? " " + SupportHand : "")}");
            StateChanged?.Invoke(s);
        }

        // Hai điểm gần nhau nhất giữa 2 đoạn thẳng p1-q1 và p2-q2
        static void ClosestPoints(Vector3 p1, Vector3 q1, Vector3 p2, Vector3 q2, out Vector3 c1, out Vector3 c2)
        {
            Vector3 d1 = q1 - p1, d2 = q2 - p2, r = p1 - p2;
            float a = Vector3.Dot(d1, d1), e = Vector3.Dot(d2, d2), f = Vector3.Dot(d2, r);
            float s, t;
            if (a <= 1e-6f && e <= 1e-6f) { c1 = p1; c2 = p2; return; }
            if (a <= 1e-6f) { s = 0f; t = Mathf.Clamp01(f / e); }
            else
            {
                float c = Vector3.Dot(d1, r);
                if (e <= 1e-6f) { t = 0f; s = Mathf.Clamp01(-c / a); }
                else
                {
                    float b = Vector3.Dot(d1, d2), denom = a * e - b * b;
                    s = denom > 1e-6f ? Mathf.Clamp01((b * f - c * e) / denom) : 0f;
                    t = (b * s + f) / e;
                    if (t < 0f) { t = 0f; s = Mathf.Clamp01(-c / a); }
                    else if (t > 1f) { t = 1f; s = Mathf.Clamp01((b - c) / a); }
                }
            }
            c1 = p1 + d1 * s; c2 = p2 + d2 * t;
        }
    }
}
