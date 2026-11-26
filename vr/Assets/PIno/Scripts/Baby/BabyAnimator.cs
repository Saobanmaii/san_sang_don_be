using System.Collections.Generic;
using System.Linq;
using UnityEngine;

namespace PIno.Baby
{
    /// <summary>
    /// Animation em bé bằng xương, mô phỏng kiểu vật lý (không dùng clip):
    /// - Mỗi khớp là một lò xo có quán tính hướng về tư thế đích → khi bế, xoay, vỗ thì tay chân đầu lắc lư theo.
    /// - Trọng lực kéo tay chân/đầu thõng xuống khi bé không nằm trên mặt phẳng (nằm trên cẳng tay, bị nhấc lên).
    /// - Tư thế gốc cuộn người như trẻ nhỏ; thêm thở, đạp chân khua tay, ho khi sặc, mềm oặt khi tím tái, giật khi co giật.
    /// - Impulse(): cú vỗ / ấn làm thân bé nảy lên.
    /// Trục của bé: đầu ở -X, mặt/ngực ở +Y của root.
    /// </summary>
    [DefaultExecutionOrder(200)]
    public class BabyAnimator : MonoBehaviour
    {
        [SerializeField] Transform _model;
        [SerializeField, Tooltip("Hệ số chung độ cứng khớp")] float _stiffness = 1f;
        [SerializeField, Tooltip("Mức thõng theo trọng lực khi không nằm trên mặt phẳng")] float _droopInAir = 0.55f;
        [SerializeField, Tooltip("Hệ số quán tính khi bé bị di chuyển nhanh")] float _inertia = 0.35f;
        [SerializeField, Tooltip("Lệch tối đa khỏi tư thế đích (độ)")] float _maxDeviation = 75f;

        enum Role { Spine, Neck, Head, Jaw, Shoulder, Elbow, Wrist, Hip, Knee, Foot }

        class Bone
        {
            public Transform t;
            public Role role;
            public float side;                       // -1 trái, +1 phải, 0 giữa
            public Quaternion restLocal;
            public Vector3 dirLocal;                 // hướng khúc xương (hệ cục bộ)
            public float length;
            public Vector3 flexLocal, abdLocal, twistLocal;
            public float omega, zeta, droop;         // tần số riêng (rad/s), hệ số tắt dần, độ thõng
            public float seed;
            public Quaternion q;                     // xoay mô phỏng (thế giới)
            public Vector3 w;                        // vận tốc góc (rad/s, thế giới)
            public float flex, abd, twist;           // offset tư thế khung này (độ)
        }

        readonly List<Bone> _bones = new();
        BabyController _ctrl;
        BabyCarrier _carrier;
        Vector3 _prevPos, _prevVel, _accel;
        bool _ready;
        float _nextCough, _coughUntil, _recoveredCryUntil;
        BabyState _lastState;

        public bool Ready => _ready;

        void Awake()
        {
            _ctrl = GetComponent<BabyController>();
            _carrier = GetComponent<BabyCarrier>();
            if (!_model)
            {
                var head = GetComponentsInChildren<Transform>(true).FirstOrDefault(x => x.name == "head");
                if (head) _model = FindModelRoot(head);
            }
        }

        Transform FindModelRoot(Transform bone)
        {
            var t = bone;
            while (t.parent && t.parent != transform && t.parent.name != "Visual") t = t.parent;
            return t;
        }

        void Start()
        {
            if (!_model) { Debug.LogWarning("[BabyAnimator] Không thấy mô hình có xương."); enabled = false; return; }
            Build();
            ResetPose();
            _prevPos = transform.position;
            _ready = true;
        }

        // ---------- Dựng danh sách xương ----------
        Transform B(string name) => _model.GetComponentsInChildren<Transform>(true).FirstOrDefault(x => x.name == name);

        void Build()
        {
            var F = transform.up;        // hướng mặt
            var H = -transform.right;    // hướng đầu
            var center = B("spine02") ? B("spine02").position : transform.position;

            void Add(string name, string end, Role role, float omega, float zeta, float droop)
            {
                var t = B(name);
                if (!t) return;
                var e = end != null ? B(end) : null;
                Vector3 d; float len;
                if (e) { d = e.position - t.position; len = d.magnitude; d /= Mathf.Max(len, 1e-5f); }
                else if (role == Role.Head) { d = H; len = 0.08f; }
                else if (role == Role.Jaw) { d = (F * 0.6f - H * 0.4f).normalized; len = 0.04f; }
                else { d = t.childCount > 0 ? (t.GetChild(0).position - t.position).normalized : H; len = 0.04f; }

                float side = Mathf.Abs(Vector3.Dot(t.position - center, transform.forward)) < 0.01f ? 0f
                           : Mathf.Sign(Vector3.Dot(t.position - center, transform.forward));
                var lateral = transform.forward * (side == 0f ? 1f : side);

                Vector3 flex = role switch
                {
                    Role.Knee => Vector3.Cross(d, -F),
                    Role.Jaw => Vector3.Cross(d, -H),
                    Role.Foot => Vector3.Cross(d, H),
                    _ => Vector3.Cross(d, F),
                };
                if (flex.sqrMagnitude < 1e-6f) flex = transform.forward;
                var abd = Vector3.Cross(d, lateral);
                if (abd.sqrMagnitude < 1e-6f) abd = F;
                var inv = Quaternion.Inverse(t.rotation);

                _bones.Add(new Bone
                {
                    t = t, role = role, side = side,
                    restLocal = t.localRotation,
                    dirLocal = inv * d, length = len,
                    flexLocal = inv * flex.normalized, abdLocal = inv * abd.normalized, twistLocal = inv * d,
                    omega = omega, zeta = zeta, droop = droop,
                    seed = Random.Range(0f, 100f),
                });
            }

            Add("spine04", "spine03", Role.Spine, 22f, 0.6f, 0.10f);
            Add("spine03", "spine02", Role.Spine, 22f, 0.6f, 0.10f);
            Add("spine02", "spine01", Role.Spine, 22f, 0.6f, 0.10f);
            Add("spine01", "neck01", Role.Spine, 20f, 0.6f, 0.12f);
            Add("neck01", "neck02", Role.Neck, 16f, 0.5f, 0.25f);
            Add("neck02", "neck03", Role.Neck, 16f, 0.5f, 0.25f);
            Add("head", null, Role.Head, 13f, 0.45f, 0.35f);
            Add("jaw", null, Role.Jaw, 25f, 0.7f, 0.1f);
            foreach (var s in new[] { "L", "R" })
            {
                Add("upperarm01_" + s, "lowerarm01_" + s, Role.Shoulder, 13f, 0.45f, 0.7f);
                Add("lowerarm01_" + s, "wrist_" + s, Role.Elbow, 14f, 0.45f, 0.6f);
                Add("wrist_" + s, "finger3-1_" + s, Role.Wrist, 16f, 0.5f, 0.5f);
                Add("upperleg01_" + s, "lowerleg01_" + s, Role.Hip, 12f, 0.5f, 0.6f);
                Add("lowerleg01_" + s, "foot_" + s, Role.Knee, 13f, 0.5f, 0.5f);
                Add("foot_" + s, null, Role.Foot, 16f, 0.5f, 0.3f);
            }
            // Cha xử lý trước con
            _bones.Sort((a, b) => Depth(a.t).CompareTo(Depth(b.t)));
        }

        static int Depth(Transform t) { int d = 0; while (t.parent) { t = t.parent; d++; } return d; }

        /// <summary>Đưa mọi khớp về đúng tư thế đích, xóa vận tốc (sau khi dịch chuyển bé đột ngột).</summary>
        public void ResetPose()
        {
            if (_bones.Count == 0) return;
            ComputeOffsets(Time.time, _ctrl ? _ctrl.State : BabyState.Normal);
            foreach (var b in _bones)
            {
                b.q = Target(b, 0f);
                b.w = Vector3.zero;
                b.t.rotation = b.q;
            }
            _prevVel = _accel = Vector3.zero;
            _prevPos = transform.position;
        }

        /// <summary>Cú vỗ/ấn tại điểm 'point' theo hướng 'dir' (hướng tay lao vào). strength ~ 1 là một cú vỗ vừa.</summary>
        public void Impulse(Vector3 point, Vector3 dir, float strength)
        {
            foreach (var b in _bones)
            {
                float dist = Vector3.Distance(b.t.position, point);
                float fall = Mathf.Exp(-dist / 0.12f);
                var d = b.t.rotation * b.dirLocal;
                b.w += Vector3.Cross(d, dir.normalized) * (strength * 9f * fall);
            }
        }

        /// <summary>Một tiếng ho: thân gập nhanh, đầu giật, miệng mở.</summary>
        public void Cough()
        {
            foreach (var b in _bones)
            {
                if (b.role is Role.Spine or Role.Neck or Role.Head)
                    b.w += (b.t.rotation * b.flexLocal) * (b.role == Role.Head ? 7f : 4f);
            }
            _coughUntil = Time.time + 0.28f;
        }

        // ---------- Vòng lặp ----------
        void LateUpdate()
        {
            if (!_ready) return;
            float dt = Mathf.Min(Time.deltaTime, 1f / 30f);
            if (dt <= 0f) return;

            // Gia tốc của thân (để tay chân trễ theo quán tính khi bị nhấc/lắc)
            var vel = (transform.position - _prevPos) / dt;
            var acc = Vector3.ClampMagnitude((vel - _prevVel) / dt, 25f);
            _accel = Vector3.Lerp(_accel, acc, 0.5f);
            _prevPos = transform.position; _prevVel = vel;

            var state = _ctrl ? _ctrl.State : BabyState.Normal;
            if (state != _lastState)
            {
                if (state == BabyState.Recovered) _recoveredCryUntil = Time.time + 4f;
                _lastState = state;
            }
            ComputeOffsets(Time.time, state);

            bool onSurface = !_carrier || _carrier.OnSurface;
            // Nằm trên cẳng tay: thân được cẳng tay đỡ, đầu được bàn tay đỡ → chỉ tay chân thõng hẳn
            bool onArm = _carrier && (_carrier.State == CarryState.OnArm || _carrier.State == CarryState.Sandwich);
            float droopScale = onSurface ? 0.08f : _droopInAir;
            if (state == BabyState.Cyanotic) droopScale *= 1.6f;
            float stiff = Mathf.Max(0.05f, _stiffness) * (state == BabyState.Cyanotic ? 0.3f : state == BabyState.Seizure ? 1.5f : 1f);

            const int substeps = 2;
            float h = dt / substeps;
            foreach (var b in _bones)
            {
                float roleDroop = !onArm ? 1f : b.role switch
                {
                    Role.Spine => 0.15f,
                    Role.Neck or Role.Head => 0.25f,
                    _ => 1f,
                };
                var target = Target(b, droopScale * roleDroop);
                float omega = b.omega * Mathf.Sqrt(stiff);
                float k = omega * omega, c = 2f * b.zeta * omega;
                var lever = (b.t.rotation * b.dirLocal) * b.length;
                var inertiaW = Vector3.Cross(lever, -_accel) / (b.length * b.length + 0.004f) * _inertia;

                for (int s = 0; s < substeps; s++)
                {
                    var delta = target * Quaternion.Inverse(b.q);
                    delta.ToAngleAxis(out float ang, out var axis);
                    if (ang > 180f) ang -= 360f;
                    var e = float.IsFinite(axis.x) ? axis * (ang * Mathf.Deg2Rad) : Vector3.zero;
                    b.w += (k * e - c * b.w + inertiaW) * h;
                    b.w = Vector3.ClampMagnitude(b.w, 25f);
                    float wMag = b.w.magnitude;
                    if (wMag > 1e-5f) b.q = Quaternion.AngleAxis(wMag * h * Mathf.Rad2Deg, b.w / wMag) * b.q;
                }
                b.q = Quaternion.RotateTowards(target, b.q, _maxDeviation);
                b.q.Normalize();
                if (!float.IsFinite(b.q.x) || !float.IsFinite(b.q.y) || !float.IsFinite(b.q.z) || !float.IsFinite(b.q.w)
                    || !float.IsFinite(b.w.x) || !float.IsFinite(b.w.y) || !float.IsFinite(b.w.z))
                {
                    b.q = target; b.w = Vector3.zero;   // phòng hờ số hỏng: về tư thế đích
                }
                b.t.rotation = b.q;
            }
        }

        Quaternion Target(Bone b, float droopScale)
        {
            var parent = b.t.parent ? b.t.parent.rotation : Quaternion.identity;
            var rot = parent * b.restLocal
                      * Quaternion.AngleAxis(b.flex, b.flexLocal)
                      * Quaternion.AngleAxis(b.abd, b.abdLocal)
                      * Quaternion.AngleAxis(b.twist, b.twistLocal);

            float droop = b.droop * droopScale;
            if (droop > 0f && b.role != Role.Jaw)
            {
                var d = rot * b.dirLocal;
                var axis = Vector3.Cross(d, Vector3.down);
                float sin = axis.magnitude;              // trọng lực tác động mạnh nhất khi khúc xương nằm ngang
                if (sin > 1e-4f) rot = Quaternion.AngleAxis(droop * 70f * sin, axis / sin) * rot;
            }
            return rot;
        }

        // ---------- Tư thế theo trạng thái ----------
        void ComputeOffsets(float t, BabyState state)
        {
            bool crying = state == BabyState.Crying || (state == BabyState.Recovered && t < _recoveredCryUntil);
            float amp = state switch
            {
                BabyState.Cyanotic => 0f,
                BabyState.Seizure => 0.2f,
                BabyState.Choking => 1.5f,
                _ => crying ? 2.2f : 1f,
            };
            float freq = crying ? 0.9f : state == BabyState.Choking ? 0.8f : 0.35f;
            float breathF = state switch { BabyState.Cyanotic => 0.25f, BabyState.Choking => 1.3f, _ => crying ? 0.9f : 0.6f };
            float breathA = state == BabyState.Cyanotic ? 0.6f : crying ? 3f : 2f;
            float breath = Mathf.Sin(t * breathF * Mathf.PI * 2f) * breathA;
            float clonic = state == BabyState.Seizure ? (float)System.Math.Tanh(4f * Mathf.Sin(t * 3f * Mathf.PI * 2f)) : 0f;

            if (state == BabyState.Choking && t >= _nextCough)
            {
                Cough();
                _nextCough = t + Random.Range(0.8f, 1.5f);
            }
            float jawOpen = state switch
            {
                BabyState.Cyanotic => 6f,
                BabyState.Seizure => 0f,
                _ => crying ? 14f + 5f * Mathf.Sin(t * 5f) : 0f,
            };
            if (t < _coughUntil) jawOpen = Mathf.Max(jawOpen, 18f);

            foreach (var b in _bones)
            {
                float n1 = Noise(b.seed, t * freq), n2 = Noise(b.seed + 31f, t * freq), n3 = Noise(b.seed + 67f, t * freq * 0.5f);
                b.flex = b.abd = b.twist = 0f;
                switch (b.role)
                {
                    case Role.Spine: b.flex = 4f + (b.t.name == "spine02" ? breath : breath * 0.4f); break;
                    case Role.Neck: b.flex = 4f; break;
                    case Role.Head: b.flex = 4f; b.twist = 10f * amp * n3; break;
                    case Role.Jaw: b.flex = jawOpen; break;
                    case Role.Shoulder:
                        b.flex = 25f + 12f * amp * n1 + 10f * clonic;
                        b.abd = 30f + 8f * amp * n2;
                        break;
                    case Role.Elbow: b.flex = 50f + 15f * amp * n1 + 22f * clonic; break;
                    case Role.Wrist: b.flex = 20f + 8f * amp * n2; break;
                    case Role.Hip:
                        b.flex = 50f + 14f * amp * n1 + 8f * clonic;
                        b.abd = 30f + 6f * amp * n2;
                        break;
                    case Role.Knee: b.flex = 65f + 18f * amp * n1 + 18f * clonic; break;
                    case Role.Foot: b.flex = 10f + 6f * amp * n2; break;
                }
            }
        }

        static float Noise(float seed, float t) => (Mathf.PerlinNoise(seed, t) - 0.5f) * 2f;
    }
}
