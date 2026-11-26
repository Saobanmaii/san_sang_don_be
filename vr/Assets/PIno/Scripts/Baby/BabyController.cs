using System;
using System.Collections.Generic;
using UnityEngine;

namespace PIno.Baby
{
    /// <summary>
    /// Điều khiển em bé: giữ trạng thái và thể hiện ra ngoài (màu da, rung khi co giật, âm thanh).
    /// Không chứa logic kịch bản. ScenarioRunner gọi SetState().
    /// </summary>
    public class BabyController : MonoBehaviour
    {
        [Header("Màu da (nhân với màu/texture gốc của vật liệu)")]
        [Tooltip("Các renderer phần da, để đổi màu khi tím tái")]
        [SerializeField] Renderer[] _skinRenderers;
        [SerializeField] Color _normalTint = Color.white;
        [SerializeField] Color _chokingTint = new Color(1f, 0.80f, 0.80f);
        [SerializeField] Color _cyanoticTint = new Color(0.70f, 0.78f, 1f);
        [SerializeField, Tooltip("Giây để chuyển màu da")] float _colorBlendTime = 1.5f;

        [Header("Co giật")]
        [Tooltip("Phần hình để rung khi co giật (không rung collider)")]
        [SerializeField] Transform _visualRoot;
        [SerializeField] float _seizureAmplitude = 0.006f;
        [SerializeField] float _seizureFrequency = 18f;

        [Header("Âm thanh (có thể để trống)")]
        [SerializeField] AudioSource _voice;
        [SerializeField] AudioClip _cryClip;
        [SerializeField] AudioClip _coughClip;

        [SerializeField] BabyState _state = BabyState.Normal;

        public BabyState State => _state;
        public float TimeInState => Time.time - _stateSince;

        /// <summary>(trạng thái cũ, trạng thái mới)</summary>
        public event Action<BabyState, BabyState> StateChanged;

        // URP Lit dùng _BaseColor, shader của glTFast dùng baseColorFactor
        static readonly int[] ColorProps = { Shader.PropertyToID("_BaseColor"), Shader.PropertyToID("baseColorFactor") };

        struct Slot { public Renderer r; public int index; public int prop; public Color original; }
        readonly List<Slot> _slots = new List<Slot>();
        MaterialPropertyBlock _mpb;
        Color _currentTint, _targetTint;
        Vector3 _visualRestPos;
        float _stateSince;
        bool _hasAnimator;

        void Awake()
        {
            _mpb = new MaterialPropertyBlock();
            _hasAnimator = GetComponent<BabyAnimator>() != null;
            CollectSlots();
            _currentTint = _targetTint = TintFor(_state);
            ApplyTint(_currentTint);
            if (_visualRoot) _visualRestPos = _visualRoot.localPosition;
            _stateSince = Time.time;
        }

        public void SetState(BabyState next)
        {
            if (next == _state) return;
            var prev = _state;
            _state = next;
            _stateSince = Time.time;
            _targetTint = TintFor(next);
            PlayVoiceFor(next);
            if (_visualRoot && next != BabyState.Seizure) _visualRoot.localPosition = _visualRestPos;
            StateChanged?.Invoke(prev, next);
        }

        void Update()
        {
            if (_currentTint != _targetTint)
            {
                float step = Time.deltaTime / Mathf.Max(0.01f, _colorBlendTime);
                _currentTint = Color.Lerp(_currentTint, _targetTint, Mathf.Clamp01(step * 3f));
                if (Vector4.Distance(_currentTint, _targetTint) < 0.005f) _currentTint = _targetTint;
                ApplyTint(_currentTint);
            }

            // Có BabyAnimator thì co giật bằng tay chân (xương), không rung cả khối
            if (_state == BabyState.Seizure && _visualRoot && !_hasAnimator)
            {
                float t = Time.time * _seizureFrequency;
                _visualRoot.localPosition = _visualRestPos + new Vector3(
                    Mathf.PerlinNoise(t, 0f) - 0.5f,
                    Mathf.PerlinNoise(0f, t) - 0.5f,
                    Mathf.PerlinNoise(t, t) - 0.5f) * (2f * _seizureAmplitude);
            }
        }

        Color TintFor(BabyState s) => s switch
        {
            BabyState.Cyanotic => _cyanoticTint,
            BabyState.Seizure => _cyanoticTint,
            BabyState.Choking => _chokingTint,
            _ => _normalTint,
        };

        void CollectSlots()
        {
            _slots.Clear();
            if (_skinRenderers == null) return;
            foreach (var r in _skinRenderers)
            {
                if (!r) continue;
                var mats = r.sharedMaterials;
                for (int i = 0; i < mats.Length; i++)
                {
                    var m = mats[i];
                    if (!m) continue;
                    foreach (var prop in ColorProps)
                    {
                        if (!m.HasProperty(prop)) continue;
                        _slots.Add(new Slot { r = r, index = i, prop = prop, original = m.GetColor(prop) });
                        break;
                    }
                }
            }
        }

        void ApplyTint(Color tint)
        {
            foreach (var s in _slots)
            {
                s.r.GetPropertyBlock(_mpb, s.index);
                _mpb.SetColor(s.prop, s.original * tint);
                s.r.SetPropertyBlock(_mpb, s.index);
            }
        }

        void PlayVoiceFor(BabyState s)
        {
            if (!_voice) return;
            AudioClip clip = s switch
            {
                BabyState.Crying => _cryClip,
                BabyState.Choking => _coughClip,
                _ => null,
            };
            _voice.Stop();
            if (clip)
            {
                _voice.clip = clip;
                _voice.loop = true;
                _voice.Play();
            }
        }
    }
}
