using System;
using UnityEngine;

namespace PIno.Baby
{
    /// <summary>
    /// Một vùng trên người bé (đầu, lưng, ngực...). Collider trigger.
    /// Báo khi có tay chạm vào để bộ nhận diện thao tác xử lý.
    /// </summary>
    [RequireComponent(typeof(Collider))]
    public class BabyZone : MonoBehaviour
    {
        [SerializeField] BabyZoneType _type;
        public BabyZoneType Type => _type;

        /// <summary>(vùng, collider chạm vào)</summary>
        public event Action<BabyZone, Collider> Entered;
        public event Action<BabyZone, Collider> Exited;

        public void Init(BabyZoneType type) => _type = type;

        void Reset() => GetComponent<Collider>().isTrigger = true;

        void OnTriggerEnter(Collider other) => Entered?.Invoke(this, other);
        void OnTriggerExit(Collider other) => Exited?.Invoke(this, other);
    }
}
