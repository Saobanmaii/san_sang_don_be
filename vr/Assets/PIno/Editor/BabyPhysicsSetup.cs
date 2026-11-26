// Gắn phần "bế bằng cẳng tay + animation vật lý + phản hồi khi vỗ" vào scene đang mở. Chạy lại được nhiều lần.
using PIno.Baby;
using PIno.Feedback;
using PIno.Hands;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace PIno.EditorTools
{
    public static class BabyPhysicsSetup
    {
        const string RingMatPath = "Assets/PIno/Materials/FX_Ring.mat";

        [MenuItem("P-Ino/Setup/9. Baby carry + physics animation + hit feedback")]
        public static void Setup()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode) { Debug.LogWarning("[P-Ino] Thoát Play mode trước."); return; }
            var baby = Object.FindFirstObjectByType<BabyController>();
            if (!baby) { Debug.LogError("[P-Ino] Không thấy BabyController."); return; }
            var go = baby.gameObject;

            var rb = go.GetComponent<Rigidbody>();
            Undo.RecordObject(rb, "Baby rigidbody");
            rb.isKinematic = true;
            rb.constraints = RigidbodyConstraints.FreezeRotation;
            rb.interpolation = RigidbodyInterpolation.Interpolate;

            if (!go.GetComponent<BabyCarrier>()) Undo.AddComponent<BabyCarrier>(go);
            if (!go.GetComponent<BabyAnimator>()) Undo.AddComponent<BabyAnimator>(go);

            var fb = Object.FindFirstObjectByType<HitFeedback>();
            if (!fb)
            {
                var fgo = new GameObject("HitFeedback");
                Undo.RegisterCreatedObjectUndo(fgo, "Create HitFeedback");
                fb = fgo.AddComponent<HitFeedback>();
            }
            var so = new SerializedObject(fb);
            so.FindProperty("_ringMaterial").objectReferenceValue = RingMaterial();
            var font = Object.FindFirstObjectByType<PIno.UI.TrainingPanel>()?.GetComponentInChildren<TMPro.TMP_Text>(true)?.font;
            if (font) so.FindProperty("_font").objectReferenceValue = font;
            so.ApplyModifiedProperties();

            var vis = GameObject.Find("Hand Visualizer");
            if (vis && !vis.GetComponent<HandContactClamp>()) Undo.AddComponent<HandContactClamp>(vis);
            if (!vis) Debug.LogWarning("[P-Ino] Không thấy 'Hand Visualizer': bỏ qua chặn tay xuyên người bé.");

            EditorSceneManager.MarkSceneDirty(go.scene);
            EditorSceneManager.SaveScene(go.scene);
            Debug.Log("[P-Ino] Setup 9 xong: BabyCarrier, BabyAnimator, HitFeedback, HandContactClamp.");
        }

        static Material RingMaterial()
        {
            var m = AssetDatabase.LoadAssetAtPath<Material>(RingMatPath);
            if (m) return m;
            m = new Material(Shader.Find("Universal Render Pipeline/Particles/Unlit"));
            m.SetColor("_BaseColor", Color.white);
            // Trong suốt, trộn alpha (để vòng mờ dần)
            m.SetFloat("_Surface", 1f);
            m.SetFloat("_Blend", 0f);
            m.SetFloat("_SrcBlend", (float)UnityEngine.Rendering.BlendMode.SrcAlpha);
            m.SetFloat("_DstBlend", (float)UnityEngine.Rendering.BlendMode.OneMinusSrcAlpha);
            m.SetFloat("_ZWrite", 0f);
            m.EnableKeyword("_SURFACE_TYPE_TRANSPARENT");
            m.renderQueue = (int)UnityEngine.Rendering.RenderQueue.Transparent;
            AssetDatabase.CreateAsset(m, RingMatPath);
            return m;
        }
    }
}
