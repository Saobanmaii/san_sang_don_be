using System.Collections.Generic;
using PIno.Baby;
using PIno.Hands;
using PIno.Scenario;
using PIno.UI;
using TMPro;
using UnityEngine;

namespace PIno.Feedback
{
    /// <summary>
    /// Phản hồi mỗi cú vỗ / ấn để người tập biết thao tác đã được tính:
    /// vòng sáng lan ra tại chỗ chạm (mint = đúng, đỏ = sai, xanh đậm = chưa vào bài), tiếng "bộp",
    /// thân bé nảy lên (BabyAnimator.Impulse) và số đếm "2/5" nổi lên trên người bé.
    /// </summary>
    public class HitFeedback : MonoBehaviour
    {
        [SerializeField] Material _ringMaterial;
        [SerializeField] TMP_FontAsset _font;
        [SerializeField] BabyAnimator _animator;
        [SerializeField] ScenarioRunner _runner;
        [SerializeField, Range(0f, 1f)] float _volume = 0.8f;

        class Ring { public LineRenderer lr; public float start; public Color color; public float maxRadius; }
        class Label { public TextMeshPro tmp; public float start; public Vector3 origin; public Color color; }

        readonly List<Ring> _rings = new();
        readonly List<Label> _labels = new();
        AudioSource _audio;
        AudioClip _thump, _press;
        int _progressFrame = -1, _warnFrame = -1;
        StepResult _lastProgress;
        const int RingSegments = 40;
        const float RingLife = 0.4f, LabelLife = 0.9f;

        void Awake()
        {
            if (!_animator) _animator = FindFirstObjectByType<BabyAnimator>();
            if (!_runner) _runner = FindFirstObjectByType<ScenarioRunner>();
            if (!_font)
            {
                var anyText = FindFirstObjectByType<TrainingPanel>()?.GetComponentInChildren<TMP_Text>(true);
                if (anyText) _font = anyText.font;
            }
            _audio = gameObject.AddComponent<AudioSource>();
            _audio.playOnAwake = false;
            _audio.spatialBlend = 1f;
            _audio.minDistance = 0.3f;
            _thump = MakeThump("thump", 95f, 0.13f, 0.55f);
            _press = MakeThump("press", 70f, 0.10f, 0.25f);
        }

        void OnEnable()
        {
            BabyActionRecognizer.Hit += OnHit;
            if (_runner)
            {
                _runner.StepProgress += OnProgress;
                _runner.Message += OnMessage;
            }
        }

        void OnDisable()
        {
            BabyActionRecognizer.Hit -= OnHit;
            if (_runner)
            {
                _runner.StepProgress -= OnProgress;
                _runner.Message -= OnMessage;
            }
        }

        void OnProgress(ScenarioStep step, StepResult sr) { _progressFrame = Time.frameCount; _lastProgress = sr; }
        void OnMessage(string text, MessageKind kind) { if (kind == MessageKind.Warning) _warnFrame = Time.frameCount; }

        // Kịch bản đã chấm cú này ngay trong lúc ActionBus.Publish (cùng khung hình) → biết đúng hay sai
        void OnHit(HitInfo hit)
        {
            bool accepted = _progressFrame == Time.frameCount;
            bool wrong = _warnFrame == Time.frameCount;
            var color = accepted ? UIPalette.Mint : wrong ? UIPalette.CoralStrong : UIPalette.Teal;
            bool isPress = hit.action == Actions.ActionIds.ChestThrust;

            SpawnRing(hit.point + hit.normal * 0.004f, hit.normal, color, isPress ? 0.045f : 0.075f);

            _audio.transform.position = hit.point;
            float vol = isPress ? _volume * 0.7f : _volume * Mathf.Clamp(hit.speed / 0.8f, 0.4f, 1f);
            _audio.pitch = Random.Range(0.92f, 1.08f);
            _audio.PlayOneShot(isPress ? _press : _thump, vol);

            if (_animator) _animator.Impulse(hit.point, -hit.normal, isPress ? 0.25f : Mathf.Clamp(hit.speed / 0.8f, 0.5f, 1.4f));

            if (accepted && _lastProgress != null && _lastProgress.required > 1)
                SpawnLabel(hit.point, $"{_lastProgress.done}/{_lastProgress.required}", UIPalette.Teal);
            else if (wrong)
                SpawnLabel(hit.point, "Sai!", UIPalette.CoralStrong);
        }

        void SpawnRing(Vector3 center, Vector3 normal, Color color, float maxRadius)
        {
            var ring = _rings.Find(r => !r.lr.gameObject.activeSelf);
            if (ring == null)
            {
                var go = new GameObject("HitRing");
                go.transform.SetParent(transform, false);
                var lr = go.AddComponent<LineRenderer>();
                lr.loop = true;
                lr.positionCount = RingSegments;
                lr.useWorldSpace = false;
                lr.sharedMaterial = _ringMaterial;
                lr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                lr.receiveShadows = false;
                lr.numCornerVertices = 2;
                ring = new Ring { lr = lr };
                _rings.Add(ring);
            }
            ring.lr.gameObject.SetActive(true);
            ring.lr.transform.SetPositionAndRotation(center, Quaternion.LookRotation(normal));
            ring.start = Time.time;
            ring.color = color;
            ring.maxRadius = maxRadius;
            UpdateRing(ring, 0f);
        }

        void UpdateRing(Ring ring, float k)
        {
            float ease = 1f - (1f - k) * (1f - k);
            float radius = Mathf.Lerp(0.012f, ring.maxRadius, ease);
            for (int i = 0; i < RingSegments; i++)
            {
                float a = i * Mathf.PI * 2f / RingSegments;
                ring.lr.SetPosition(i, new Vector3(Mathf.Cos(a) * radius, Mathf.Sin(a) * radius, 0f));
            }
            float width = Mathf.Lerp(0.010f, 0.0005f, k);
            ring.lr.startWidth = ring.lr.endWidth = width;
            var c = ring.color; c.a = 1f - k;
            ring.lr.startColor = ring.lr.endColor = c;
        }

        void SpawnLabel(Vector3 at, string text, Color color)
        {
            if (!_font) return;
            var label = _labels.Find(l => !l.tmp.gameObject.activeSelf);
            if (label == null)
            {
                var go = new GameObject("HitLabel");
                go.transform.SetParent(transform, false);
                var tmp = go.AddComponent<TextMeshPro>();
                tmp.font = _font;
                tmp.fontSize = 0.45f;
                tmp.fontStyle = FontStyles.Bold;
                tmp.alignment = TextAlignmentOptions.Center;
                tmp.rectTransform.sizeDelta = new Vector2(0.3f, 0.08f);
                tmp.outlineWidth = 0.2f;
                tmp.outlineColor = new Color32(255, 248, 240, 255);
                label = new Label { tmp = tmp };
                _labels.Add(label);
            }
            label.tmp.gameObject.SetActive(true);
            label.tmp.text = text;
            label.color = color;
            label.origin = at + Vector3.up * 0.09f;
            label.start = Time.time;
            UpdateLabel(label, 0f);
        }

        void UpdateLabel(Label l, float k)
        {
            var cam = Camera.main;
            l.tmp.transform.position = l.origin + Vector3.up * (0.06f * k);
            if (cam) l.tmp.transform.rotation = Quaternion.LookRotation(l.tmp.transform.position - cam.transform.position, Vector3.up);
            float pop = k < 0.15f ? Mathf.Lerp(0.6f, 1.15f, k / 0.15f) : Mathf.Lerp(1.15f, 1f, Mathf.Min(1f, (k - 0.15f) / 0.2f));
            l.tmp.transform.localScale = Vector3.one * pop;
            var c = l.color; c.a = k < 0.6f ? 1f : 1f - (k - 0.6f) / 0.4f;
            l.tmp.color = c;
        }

        void Update()
        {
            foreach (var r in _rings)
            {
                if (!r.lr.gameObject.activeSelf) continue;
                float k = (Time.time - r.start) / RingLife;
                if (k >= 1f) r.lr.gameObject.SetActive(false); else UpdateRing(r, k);
            }
            foreach (var l in _labels)
            {
                if (!l.tmp.gameObject.activeSelf) continue;
                float k = (Time.time - l.start) / LabelLife;
                if (k >= 1f) l.tmp.gameObject.SetActive(false); else UpdateLabel(l, k);
            }
        }

        // Tiếng "bộp" tạo bằng code: sóng trầm tắt nhanh + chút tiếng xì đầu cú vỗ
        static AudioClip MakeThump(string name, float freq, float seconds, float noise)
        {
            const int rate = 44100;
            int n = Mathf.CeilToInt(rate * seconds);
            var data = new float[n];
            var rng = new System.Random(7);
            for (int i = 0; i < n; i++)
            {
                float t = (float)i / rate;
                float env = Mathf.Exp(-t * 38f);
                float body = Mathf.Sin(2f * Mathf.PI * freq * t * (1f - t * 2f)) * env;
                float hiss = ((float)rng.NextDouble() * 2f - 1f) * Mathf.Exp(-t * 160f) * noise;
                data[i] = Mathf.Clamp((body + hiss) * 0.9f, -1f, 1f);
            }
            var clip = AudioClip.Create(name, n, 1, rate, false);
            clip.SetData(data, 0);
            return clip;
        }
    }
}
