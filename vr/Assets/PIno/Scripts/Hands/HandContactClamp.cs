using System.Collections.Generic;
using PIno.Actions;
using UnityEngine;
using UnityEngine.XR.Hands;

namespace PIno.Hands
{
    /// <summary>
    /// Bàn tay ảo không xuyên vào người bé: khi tay thật đi sâu vào thân bé, dời hình bàn tay ra đúng mặt da
    /// bằng XRHandSkeletonDriver.ApplyRootPoseOffset (mesh tay Quest có sẵn trong rig, không phải con của Hand Visualizer).
    /// Chỉ đổi phần hình, không đổi dữ liệu tay dùng để nhận diện thao tác.
    /// </summary>
    [DefaultExecutionOrder(300)]
    public class HandContactClamp : MonoBehaviour
    {
        [SerializeField] HandTracker _hands;
        [SerializeField, Tooltip("Thân bé (collider dạng con nhộng)")] CapsuleCollider _body;
        [SerializeField, Tooltip("Lùi vào trong da một chút cho đỡ lơ lửng (m)")] float _skin = 0.004f;
        [SerializeField, Range(0f, 1f)] float _smoothing = 0.5f;

        readonly Dictionary<HandSide, List<XRHandSkeletonDriver>> _drivers = new()
        {
            { HandSide.Left, new List<XRHandSkeletonDriver>() }, { HandSide.Right, new List<XRHandSkeletonDriver>() },
        };
        readonly Dictionary<HandSide, Vector3> _offsets = new() { { HandSide.Left, Vector3.zero }, { HandSide.Right, Vector3.zero } };
        bool _found;
        float _nextSearch;

        void Awake()
        {
            if (!_hands) _hands = FindFirstObjectByType<HandTracker>();
            if (!_body)
            {
                var baby = FindFirstObjectByType<PIno.Baby.BabyController>();
                if (baby) _body = baby.GetComponentInChildren<CapsuleCollider>();
            }
        }

        void OnDisable()
        {
            foreach (var list in _drivers.Values)
                foreach (var d in list) if (d) d.ResetRootPoseOffset();
        }

        void LateUpdate()
        {
            if (!_hands || !_body) return;
            if (!_found && Time.unscaledTime >= _nextSearch) FindDrivers();
            Apply(HandSide.Left, _hands.Left);
            Apply(HandSide.Right, _hands.Right);
        }

        // Mesh tay có thể được tạo muộn (Hand Visualizer) → tìm lại mỗi giây cho tới khi thấy đủ 2 tay
        void FindDrivers()
        {
            _nextSearch = Time.unscaledTime + 1f;
            _drivers[HandSide.Left].Clear(); _drivers[HandSide.Right].Clear();
            foreach (var d in FindObjectsByType<XRHandSkeletonDriver>(FindObjectsInactive.Include, FindObjectsSortMode.None))
            {
                var ev = d.handTrackingEvents;
                if (!ev) continue;
                if (ev.handedness == Handedness.Left) _drivers[HandSide.Left].Add(d);
                else if (ev.handedness == Handedness.Right) _drivers[HandSide.Right].Add(d);
            }
            _found = _drivers[HandSide.Left].Count > 0 && _drivers[HandSide.Right].Count > 0;
        }

        void Apply(HandSide side, HandSample h)
        {
            var target = h.tracked ? Penetration(h) : Vector3.zero;
            var cur = target == Vector3.zero
                ? Vector3.Lerp(_offsets[side], Vector3.zero, 0.35f)
                : Vector3.Lerp(_offsets[side], target, 1f - _smoothing * 0.5f);
            if (cur.sqrMagnitude < 1e-8f) cur = Vector3.zero;
            bool changed = cur != _offsets[side];
            _offsets[side] = cur;
            if (!changed) return;
            foreach (var d in _drivers[side])
            {
                if (!d) continue;
                if (cur == Vector3.zero) d.ResetRootPoseOffset(); else d.ApplyRootPoseOffset(cur);
            }
        }

        // Vector đẩy bàn tay ra khỏi thân bé (0 nếu không xuyên)
        Vector3 Penetration(HandSample h)
        {
            var t = _body.transform;
            var scale = t.lossyScale;
            float radius = _body.radius * Mathf.Max(Mathf.Abs(scale.y), Mathf.Abs(scale.z)) - _skin;
            float half = Mathf.Max(0f, _body.height * 0.5f * Mathf.Abs(scale.x) - radius);
            var axis = _body.direction switch { 0 => t.right, 1 => t.up, _ => t.forward };
            var c = t.TransformPoint(_body.center);
            Vector3 a = c - axis * half, b = c + axis * half;
            var ab = b - a;

            Vector3 best = Vector3.zero; float bestDepth = 0f;
            foreach (var p in h.points)
            {
                if (!float.IsFinite(p.x) || !float.IsFinite(p.y) || !float.IsFinite(p.z)) continue;
                float k = Mathf.Clamp01(Vector3.Dot(p - a, ab) / Mathf.Max(ab.sqrMagnitude, 1e-6f));
                var d = p - (a + ab * k);
                float dist = d.magnitude;
                float depth = radius - dist;
                if (depth <= bestDepth || dist < 1e-4f) continue;
                bestDepth = depth;
                best = d / dist * depth;
            }
            return best;
        }
    }
}
