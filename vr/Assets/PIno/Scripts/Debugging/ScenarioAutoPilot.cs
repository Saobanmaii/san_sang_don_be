using System.Collections;
using System.Linq;
using PIno.Actions;
using PIno.Baby;
using PIno.Hands;
using PIno.Scenario;
using UnityEngine;

namespace PIno.Debugging
{
    /// <summary>
    /// Tự chạy kịch bản để kiểm tra trọn vòng mà không cần người bấm. Chỉ dùng khi Play trong Editor.
    /// - Run(correct): gửi thao tác thẳng vào ActionBus (kiểm tra bộ chạy kịch bản)
    /// - RunHands(): giả một bàn tay chuyển động thật quanh em bé (kiểm tra cả nhận diện tay V5)
    /// </summary>
    public class ScenarioAutoPilot : MonoBehaviour
    {
        public static void Run(bool correct) => Spawn().StartCoroutine(Spawn_Drive(correct));
        public static void RunHands() => Spawn().StartCoroutine(Spawn_DriveHands());

        static ScenarioAutoPilot s_Current;
        static ScenarioAutoPilot Spawn()
        {
            if (s_Current) Destroy(s_Current.gameObject);
            s_Current = new GameObject("AutoPilot").AddComponent<ScenarioAutoPilot>();
            return s_Current;
        }
        static IEnumerator Spawn_Drive(bool correct) => s_Current.Drive(correct);
        static IEnumerator Spawn_DriveHands() => s_Current.DriveHands();

        // ---------- Gửi thao tác thẳng ----------
        IEnumerator Drive(bool correct)
        {
            var runner = FindFirstObjectByType<ScenarioRunner>();
            if (!runner) { Debug.LogError("[AutoPilot] Không thấy ScenarioRunner."); yield break; }
            runner.StartScenario();
            while (runner.Phase == ScenarioPhase.Calm) yield return null;
            yield return new WaitForSeconds(1.5f);

            if (correct)
            {
                Send(ActionIds.TurnProne, "", "head_down");
                for (int i = 0; i < 5; i++) { yield return Wait(); Send(ActionIds.BackBlow, nameof(BabyZoneType.Back), HandPoses.OpenPalm); }
                yield return Wait(); Send(ActionIds.TurnSupine);
                for (int i = 0; i < 5; i++) { yield return Wait(); Send(ActionIds.ChestThrust, nameof(BabyZoneType.Chest), HandPoses.TwoFingers); }
            }
            else
            {
                Send(ActionIds.GiveWater);
                yield return Wait(); Send(ActionIds.TurnProne, "", "head_down");
                yield return Wait(); Send(ActionIds.BackBlow, nameof(BabyZoneType.Head), HandPoses.OpenPalm);
                yield return Wait(); Send(ActionIds.ChestThrust, nameof(BabyZoneType.Chest), HandPoses.TwoFingers);
            }
            while (runner.Phase == ScenarioPhase.Active) yield return null;
            Destroy(gameObject);
        }

        static WaitForSeconds Wait() => new WaitForSeconds(0.3f);
        static void Send(string id, string zone = "", string pose = "") => ActionBus.Publish(id, "autopilot", zone, pose);

        // ---------- Giả hai bàn tay thật: bế bằng cẳng tay, kẹp lật, vỗ, ấn ----------
        /// <summary>Báo các mốc của lượt chạy (Editor dùng để chụp ảnh kiểm tra).</summary>
        public static event System.Action<string> Checkpoint;
        public static void RunDropTest() => Spawn().StartCoroutine(s_Current.DriveDrop());

        /// <summary>Bật thì tay giả có hình (cẳng tay, bàn tay, ngón) — để quay video demo.</summary>
        public static bool ShowHands;
        public static bool IsRunning => s_Current != null;

        /// <summary>Hình đơn giản của bàn tay giả: cẳng tay, lòng bàn tay, 5 ngón. Không có collider.</summary>
        class HandVisual
        {
            readonly Transform _root, _forearm, _palm;
            readonly Transform[] _fingers = new Transform[5];
            readonly Material _mat;

            public HandVisual(string name)
            {
                _root = new GameObject(name).transform;
                _mat = new Material(Shader.Find("Universal Render Pipeline/Lit"));
                _mat.SetColor("_BaseColor", new Color(0.93f, 0.75f, 0.62f));
                _mat.SetFloat("_Smoothness", 0.25f);
                _forearm = Part(PrimitiveType.Capsule);
                _palm = Part(PrimitiveType.Cube);
                for (int i = 0; i < 5; i++) _fingers[i] = Part(PrimitiveType.Capsule);
            }

            Transform Part(PrimitiveType type)
            {
                var go = GameObject.CreatePrimitive(type);
                Object.Destroy(go.GetComponent<Collider>());
                go.GetComponent<Renderer>().sharedMaterial = _mat;
                go.transform.SetParent(_root, false);
                return go.transform;
            }

            static void Bone(Transform t, Vector3 a, Vector3 b, float radius)
            {
                var d = b - a; float len = Mathf.Max(d.magnitude, 1e-4f);
                t.position = (a + b) * 0.5f;
                t.rotation = Quaternion.FromToRotation(Vector3.up, d / len);
                t.localScale = new Vector3(radius * 2f, len * 0.5f + radius, radius * 2f);
            }

            public void Update(HandSample s, Quaternion rot, Vector3 thumbTip)
            {
                var f = rot * Vector3.forward;
                Bone(_forearm, s.wrist + f * 0.01f, s.elbow, 0.03f);
                _palm.position = s.wrist + f * 0.055f;
                _palm.rotation = rot;
                _palm.localScale = new Vector3(0.08f, 0.024f, 0.085f);
                var r = rot * Vector3.right;
                Bone(_fingers[0], s.indexProximal, s.indexTip, 0.0085f);
                Bone(_fingers[1], s.middleProximal, s.middleTip, 0.009f);
                Bone(_fingers[2], s.wrist + f * 0.09f - r * 0.012f, s.ringTip, 0.0085f);
                Bone(_fingers[3], s.wrist + f * 0.085f - r * 0.03f, s.littleTip, 0.0075f);
                Bone(_fingers[4], s.wrist + f * 0.03f + (thumbTip - s.wrist).normalized * 0.02f, thumbTip, 0.0095f);
            }

            public void Destroy() { if (_root) Object.Destroy(_root.gameObject); Object.Destroy(_mat); }
        }

        /// <summary>Một bàn tay giả: đặt cổ tay + hướng, tự suy ra lòng tay, ngón, cẳng tay.</summary>
        class SynthHand
        {
            public HandSample s;
            public Vector3 wrist;
            public Quaternion rot;
            public string pose = HandPoses.OpenPalm;
            public HandVisual visual;
            Vector3 _prevPalm, _prevFingers; bool _hasPrev;

            public Vector3 Forward => rot * Vector3.forward;
            public Vector3 PalmNormal => -(rot * Vector3.up);

            public void Apply()
            {
                var f = rot * Vector3.forward; var r = rot * Vector3.right; var n = -(rot * Vector3.up);
                // Ngón cái nằm phía trong: tay phải úp → bên trái (-right), tay trái → bên phải
                float thumbSide = s.side == HandSide.Right ? -1f : 1f;
                s.wrist = wrist;
                s.wristRotation = rot;
                s.palm = wrist + f * 0.07f;
                s.indexTip = wrist + f * 0.17f + r * 0.012f * -thumbSide;
                s.middleTip = wrist + f * 0.175f;
                s.indexProximal = wrist + f * 0.095f + r * 0.018f * -thumbSide;
                s.middleProximal = wrist + f * 0.1f;
                bool curl = pose == HandPoses.TwoFingers;   // 2 ngón: áp út + út co vào lòng tay
                s.ringTip = curl ? wrist + f * 0.1f + n * 0.025f + r * 0.014f * thumbSide : wrist + f * 0.165f + r * 0.016f * thumbSide;
                s.littleTip = curl ? wrist + f * 0.09f + n * 0.022f + r * 0.03f * thumbSide : wrist + f * 0.145f + r * 0.032f * thumbSide;
                s.ComputeDerived();
                s.tracked = true;
                s.pose = pose;
                float dt = Mathf.Max(Time.deltaTime, 1e-4f);
                var fingers = (s.indexTip + s.middleTip) * 0.5f;
                s.palmVelocity = _hasPrev ? (s.palm - _prevPalm) / dt : Vector3.zero;
                s.fingersVelocity = _hasPrev ? (fingers - _prevFingers) / dt : Vector3.zero;
                _prevPalm = s.palm; _prevFingers = fingers; _hasPrev = true;
                visual?.Update(s, rot, wrist + f * 0.11f + r * 0.045f * -thumbSide + n * 0.01f);
            }
        }

        HandTracker _tracker;
        SynthHand _l, _r;

        void BeginSynth()
        {
            _tracker = FindFirstObjectByType<HandTracker>();
            _tracker.SetSynthetic(HandSide.Left, true);
            _tracker.SetSynthetic(HandSide.Right, true);
            _l = new SynthHand { s = _tracker.Left, visual = ShowHands ? new HandVisual("DemoHand_L") : null };
            _r = new SynthHand { s = _tracker.Right, visual = ShowHands ? new HandVisual("DemoHand_R") : null };
        }

        void EndSynth()
        {
            _l?.visual?.Destroy(); _r?.visual?.Destroy();
            if (!_tracker) return;
            _tracker.SetSynthetic(HandSide.Left, false);
            _tracker.SetSynthetic(HandSide.Right, false);
        }

        static void Mark(string name) { Debug.Log("[AutoPilot] ● " + name); Checkpoint?.Invoke(name); }

        // Đặt cẳng tay nằm dưới thân bé, ngửa lòng bàn tay, đầu bé ở bàn tay
        void ArmUnder(SynthHand h, BabyController baby, float below)
        {
            var t = baby.transform;
            var toHead = -t.right;
            var head = t.TransformPoint(new Vector3(-0.27f, 0f, 0f));
            h.rot = Quaternion.LookRotation(toHead, Vector3.down);    // lòng bàn tay ngửa lên
            h.wrist = head - toHead * 0.05f + Vector3.down * below;
            h.pose = HandPoses.OpenPalm;
            h.Apply();
        }

        IEnumerator DriveHands()
        {
            var runner = FindFirstObjectByType<ScenarioRunner>();
            var baby = FindFirstObjectByType<BabyController>();
            var carrier = baby ? baby.GetComponent<BabyCarrier>() : null;
            if (!runner || !baby || !carrier || !FindFirstObjectByType<HandTracker>()) { Debug.LogError("[AutoPilot] Thiếu ScenarioRunner / Baby / BabyCarrier / HandTracker."); yield break; }

            BeginSynth();
            // Tay phải chờ ở xa, tay trái luồn dưới bàn (tay xuyên qua bàn được)
            _r.rot = Quaternion.LookRotation(Vector3.forward, Vector3.up);
            _r.wrist = baby.transform.position + new Vector3(0.3f, 0.45f, -0.3f);
            _r.Apply();
            ArmUnder(_l, baby, 0.25f);

            try
            {
                runner.StartScenario();
                Mark("start");

                // 1) Luồn cẳng tay trái lên dưới bé → bế được, nhấc lên
                yield return Move(_l, _l.wrist + Vector3.up * 0.13f, _l.rot, 0.5f);
                float t0 = Time.time;
                while (carrier.State != CarryState.OnArm && Time.time - t0 < 1.5f) { _l.Apply(); _r.Apply(); yield return null; }
                Debug.Log($"[AutoPilot] Sau khi luồn tay: {carrier.State} (cần OnArm)");
                yield return Move(_l, _l.wrist + new Vector3(0f, 0.22f, -0.1f), _l.rot, 0.4f);
                yield return Hold(0.8f);
                Mark("on_arm_supine");

                while (runner.Phase == ScenarioPhase.Calm) { _l.Apply(); _r.Apply(); yield return null; }
                yield return Hold(0.6f);

                // 2) Kẹp: tay phải úp lên ngực bé, song song tay trái → lật 180° quanh thân, đầu chúc xuống → rút tay trái
                yield return Sandwich(_r, _l, baby);
                Debug.Log($"[AutoPilot] Kẹp: {carrier.State} (cần Sandwich)");
                yield return Flip(_l, _r, baby, headDownDeg: 25f);
                yield return Move(_l, _l.wrist + Vector3.up * 0.25f, _l.rot, 0.6f);
                yield return Hold(0.6f);
                Debug.Log($"[AutoPilot] Sau khi lật: {carrier.State} {carrier.SupportHand} (cần OnArm Right, úp)");
                Mark("on_arm_prone");

                // 3) Vỗ lưng 5 cái bằng tay trái (úp lòng bàn tay, lao xuống ~1 m/s)
                var back = Zone(baby, BabyZoneType.Back);
                _l.pose = HandPoses.OpenPalm;
                for (int i = 0; i < 5; i++)
                {
                    var outward = -baby.transform.up;
                    var surface = Surface(back, outward);
                    // Tư thế vỗ thật: lòng bàn tay úp vào lưng, ngón hướng về phía đầu bé, khuỷu nhấc cao ~25°
                    var f0 = Vector3.ProjectOnPlane(-baby.transform.right, outward).normalized;
                    const float tilt = 25f * Mathf.Deg2Rad;
                    var handFwd = f0 * Mathf.Cos(tilt) - outward * Mathf.Sin(tilt);
                    var dorsal = outward * Mathf.Cos(tilt) + f0 * Mathf.Sin(tilt);
                    var rot = Quaternion.LookRotation(handFwd, dorsal);
                    // lòng bàn tay (points[0]) ở cách cổ tay ~7 cm theo hướng ngón + 1,2 cm theo pháp tuyến lòng tay
                    Vector3 WristFor(Vector3 palmSkin) => palmSkin - handFwd * 0.07f + dorsal * 0.012f;
                    yield return Move(_l, WristFor(surface + outward * 0.12f), rot, 0.6f);
                    yield return Move(_l, WristFor(surface - outward * 0.01f), rot, 1.0f);
                    if (i == 2) Mark("back_blow");
                    yield return Hold(0.05f);
                }
                yield return Move(_l, _l.wrist + Vector3.up * 0.15f, _l.rot, 0.6f);

                // 4) Kẹp tay trái lên lưng, lật ngửa lại, rút tay phải
                Mark("sandwich_back");
                yield return Sandwich(_l, _r, baby);
                yield return Flip(_r, _l, baby, headDownDeg: 0f);
                yield return Move(_r, _r.wrist + Vector3.up * 0.25f, _r.rot, 0.6f);
                yield return Hold(0.6f);
                Debug.Log($"[AutoPilot] Sau khi lật lại: {carrier.State} {carrier.SupportHand} (cần OnArm Left, ngửa)");
                Mark("on_arm_supine_again");

                // 5) Ấn ngực 5 lần bằng 2 ngón tay phải (đầu ngón chúc xuống)
                var chest = Zone(baby, BabyZoneType.Chest);
                var up = baby.transform.up;
                var top = Surface(chest, up) + up * 0.006f;
                var prot = Quaternion.LookRotation(-up, Vector3.ProjectOnPlane(baby.transform.right, up).normalized);
                _r.pose = HandPoses.TwoFingers;
                Vector3 WristTip(Vector3 tip) => tip - (prot * Vector3.forward) * 0.1725f;
                yield return Move(_r, WristTip(top + up * 0.10f), prot, 0.5f);
                yield return Move(_r, WristTip(top), prot, 0.1f);
                // Tay người không bám theo ngực đang nhấp nhô (ho, thở): ấn vào một điểm cố định trên thân bé
                var topLocal = baby.transform.InverseTransformPoint(top);
                for (int i = 0; i < 5; i++)
                {
                    var u = baby.transform.up;
                    var tp = baby.transform.TransformPoint(topLocal);
                    yield return Move(_r, WristTip(tp - u * 0.02f), prot, 0.15f);
                    if (i == 2) Mark("chest_press");
                    yield return Move(_r, WristTip(tp), prot, 0.15f);
                }
                yield return Move(_r, _r.wrist + Vector3.up * 0.15f, prot, 0.5f);

                t0 = Time.time;
                while (runner.Phase == ScenarioPhase.Active && Time.time - t0 < 3f) yield return Hold(0f);
                Debug.Log($"[AutoPilot] Hands run done. Phase={runner.Phase}, success={runner.Result?.success}, errors={runner.Result?.errors.Count}");
                Mark("done");
            }
            finally
            {
                EndSynth();
                Destroy(gameObject);
            }
        }

        // Thử làm rơi bé: bế lên, đưa ra ngoài bàn, nghiêng cẳng tay dốc
        IEnumerator DriveDrop()
        {
            var runner = FindFirstObjectByType<ScenarioRunner>();
            var baby = FindFirstObjectByType<BabyController>();
            var carrier = baby.GetComponent<BabyCarrier>();
            BeginSynth();
            _r.rot = Quaternion.LookRotation(Vector3.forward, Vector3.up);
            _r.wrist = baby.transform.position + new Vector3(0.3f, 0.45f, -0.3f);
            ArmUnder(_l, baby, 0.25f);
            try
            {
                runner.StartScenario();
                yield return Move(_l, _l.wrist + Vector3.up * 0.13f, _l.rot, 0.5f);
                yield return Hold(0.4f);
                yield return Move(_l, _l.wrist + new Vector3(0f, 0.3f, -0.6f), _l.rot, 0.6f);   // ra giữa phòng
                yield return Hold(0.5f);
                Mark("drop_before");
                var tilted = Quaternion.AngleAxis(-75f, Vector3.Cross(_l.Forward, Vector3.up).normalized) * _l.rot;
                yield return Move(_l, _l.wrist, tilted, 0.5f, 0.4f);
                yield return Hold(1f);
                Mark("drop_after");
                Debug.Log($"[AutoPilot] Drop test: carrier={carrier.State}, errors={string.Join(",", runner.Result.errors.ConvertAll(e => e.type))}");
                yield return Hold(1.5f);
                Debug.Log($"[AutoPilot] Sau 1,5 s: carrier={carrier.State}, baby y={baby.transform.position.y:0.00}");
            }
            finally
            {
                EndSynth();
                Destroy(gameObject);
            }
        }

        // Đặt tay 'top' úp lên người bé, song song tay 'support', rồi chờ bé chuyển sang kẹp
        IEnumerator Sandwich(SynthHand top, SynthHand support, BabyController baby)
        {
            var carrier = baby.GetComponent<BabyCarrier>();
            var face = baby.transform.up * (Vector3.Dot(baby.transform.up, Vector3.up) >= 0 ? 1f : -1f); // phía trên người bé
            var rot = Quaternion.LookRotation(support.Forward, face);   // mu bàn tay ngửa lên = lòng bàn tay úp xuống người bé
            var target = support.wrist + face * 0.19f;
            yield return Move(top, top.wrist + face * 0.25f, top.rot, 0.8f);         // nhấc tay lên cao trước, không quét qua người bé
            yield return Move(top, target + face * 0.25f, rot, 0.8f);
            yield return Move(top, target + face * 0.12f, rot, 0.6f);
            yield return Move(top, target, rot, 0.4f);
            float t0 = Time.time;
            while (carrier.State != CarryState.Sandwich && Time.time - t0 < 1.5f) yield return Hold(0f);
        }

        // Xoay cả hai tay 180° quanh trục thân bé (giữa hai tay), có thể chúc đầu xuống
        IEnumerator Flip(SynthHand a, SynthHand b, BabyController baby, float headDownDeg)
        {
            var pivot = (a.wrist + b.wrist) * 0.5f;
            var axis = a.Forward;
            Vector3 a0 = a.wrist, b0 = b.wrist; Quaternion ra = a.rot, rb = b.rot;
            var tiltAxis = Vector3.Cross(axis, Vector3.up).normalized;
            for (float k = 0; k <= 1f; k += Time.deltaTime / 1.2f)
            {
                var q = Quaternion.AngleAxis(-headDownDeg * k, tiltAxis) * Quaternion.AngleAxis(180f * k, axis);
                a.wrist = pivot + q * (a0 - pivot); a.rot = q * ra; a.Apply();
                b.wrist = pivot + q * (b0 - pivot); b.rot = q * rb; b.Apply();
                yield return null;
            }
            var qf = Quaternion.AngleAxis(-headDownDeg, tiltAxis) * Quaternion.AngleAxis(180f, axis);
            a.wrist = pivot + qf * (a0 - pivot); a.rot = qf * ra;
            b.wrist = pivot + qf * (b0 - pivot); b.rot = qf * rb;
            yield return Hold(0.3f);
        }

        IEnumerator Move(SynthHand h, Vector3 target, Quaternion rot, float speed, float rotSeconds = 0f)
        {
            var fromRot = h.rot; var from = h.wrist;
            float dist = Vector3.Distance(from, target);
            float dur = Mathf.Max(dist / Mathf.Max(speed, 1e-3f), rotSeconds, Time.deltaTime);
            for (float t = 0; t < dur; t += Time.deltaTime)
            {
                float k = t / dur;
                h.wrist = Vector3.Lerp(from, target, k);
                h.rot = Quaternion.Slerp(fromRot, rot, k);
                _l.Apply(); _r.Apply();
                yield return null;
            }
            h.wrist = target; h.rot = rot;
            _l.Apply(); _r.Apply();
            yield return null;
        }

        IEnumerator Hold(float seconds)
        {
            float t0 = Time.time;
            do { _l.Apply(); _r.Apply(); yield return null; } while (Time.time - t0 < seconds);
        }

        static BabyZone Zone(BabyController baby, BabyZoneType t) => baby.GetComponentsInChildren<BabyZone>().First(z => z.Type == t);

        // Điểm trên mặt hộp vùng theo hướng 'outward'
        static Vector3 Surface(BabyZone zone, Vector3 outward)
        {
            var box = zone.GetComponent<BoxCollider>();
            var c = zone.transform.TransformPoint(box.center);
            var far = c + outward * 0.5f;
            return box.ClosestPoint(far) == far ? c : box.ClosestPoint(far);
        }
    }
}
