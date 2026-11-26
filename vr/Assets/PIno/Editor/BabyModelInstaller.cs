// Lắp mô hình em bé thật (baby.glb, rig MakeHuman) vào đối tượng "Baby" trong scene đang mở:
// thay mô hình cũ, chỉnh cỡ, đặt nằm ngửa, hạ tay, đặt collider, vùng chạm (bám xương) và tã.
// Chạy lại được nhiều lần; một lần chạy = một bước Undo; lỗi giữa chừng thì hoàn tác toàn bộ.
using System;
using System.Collections.Generic;
using System.Linq;
using PIno.Baby;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using Object = UnityEngine.Object;

namespace PIno.EditorTools
{
    public static class BabyModelInstaller
    {
        const string ModelPath = "Assets/PIno/Models/Baby/source/baby.glb";
        const string MenuPath = "P-Ino/Setup/4. Install baby model";
        const float TargetLength = 0.68f;   // bé ~6–9 tháng, dài ~68 cm

        static readonly string[] RequiredBones =
        {
            "head", "neck02", "spine02", "spine03", "spine05", "oris06", "breast_L", "breast_R",
            "foot_L", "foot_R", "upperleg01_L", "upperleg01_R",
        };

        [MenuItem(MenuPath, true)]
        static bool CanInstall() => !EditorApplication.isPlayingOrWillChangePlaymode;

        [MenuItem(MenuPath)]
        public static void Install()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode) { Debug.LogWarning("[P-Ino] Thoát Play mode trước khi lắp mô hình."); return; }

            var ctrl = Object.FindFirstObjectByType<BabyController>();
            if (!ctrl) { Debug.LogError("[P-Ino] Không thấy BabyController trong scene."); return; }
            var root = ctrl.transform;
            var modelAsset = AssetDatabase.LoadAssetAtPath<GameObject>(ModelPath);
            if (!modelAsset) { Debug.LogError("[P-Ino] Không tải được " + ModelPath); return; }

            Undo.IncrementCurrentGroup();
            int group = Undo.GetCurrentGroup();
            Undo.SetCurrentGroupName("Install baby model");

            var savedPos = root.position; var savedRot = root.rotation;
            try
            {
                // Tạo mô hình mới và kiểm tra đủ xương TRƯỚC khi đụng vào mô hình cũ
                var model = (GameObject)PrefabUtility.InstantiatePrefab(modelAsset);
                Undo.RegisterCreatedObjectUndo(model, "Create baby model");
                model.name = "BabyModel";
                foreach (var bone in RequiredBones) Find(model, bone);

                Undo.RecordObject(root, "Move baby");
                root.SetPositionAndRotation(Vector3.zero, Quaternion.identity);

                // Đưa vùng chạm về chỗ an toàn (chúng có thể đang bám xương của mô hình cũ)
                var zonesRoot = root.Find("Zones");
                if (!zonesRoot)
                {
                    zonesRoot = new GameObject("Zones").transform;
                    Undo.RegisterCreatedObjectUndo(zonesRoot.gameObject, "Create zones");
                    Undo.SetTransformParent(zonesRoot, root, "Parent zones");
                }
                foreach (var z in root.GetComponentsInChildren<BabyZone>(true))
                    if (z.transform.parent != zonesRoot) Undo.SetTransformParent(z.transform, zonesRoot, "Move zone");

                // Thay nội dung của Visual
                var visual = root.Find("Visual");
                if (!visual)
                {
                    visual = new GameObject("Visual").transform;
                    Undo.RegisterCreatedObjectUndo(visual.gameObject, "Create visual");
                    Undo.SetTransformParent(visual, root, "Parent visual");
                }
                Undo.RecordObject(visual, "Reset visual");
                visual.localPosition = Vector3.zero; visual.localRotation = Quaternion.identity; visual.localScale = Vector3.one;
                for (int i = visual.childCount - 1; i >= 0; i--) Undo.DestroyObjectImmediate(visual.GetChild(i).gameObject);

                Undo.SetTransformParent(model.transform, visual, "Parent model");
                var mt = model.transform;
                mt.localPosition = Vector3.zero; mt.localRotation = Quaternion.identity; mt.localScale = Vector3.one;

                var skin = model.GetComponentsInChildren<SkinnedMeshRenderer>().FirstOrDefault(r => r.name.Contains("base"))
                           ?? model.GetComponentInChildren<SkinnedMeshRenderer>();
                foreach (var r in model.GetComponentsInChildren<SkinnedMeshRenderer>()) r.updateWhenOffscreen = true;

                // 1) Dò hướng đầu (up) và hướng mặt (forward) từ xương, không đoán trục của file
                var headB = Find(model, "head");
                var feet = (Find(model, "foot_L").position + Find(model, "foot_R").position) * 0.5f;
                var up = (headB.position - feet).normalized;
                var forward = Vector3.ProjectOnPlane(Find(model, "oris06").position - headB.position, up).normalized;

                // 2) Chỉnh cỡ theo chiều cao đo dọc trục up
                mt.localScale = Vector3.one * (TargetLength / Extent(model, up));

                // 3) Hạ tay từ tư thế chữ T xuống sát thân, gập khuỷu nhẹ
                Bone(model, "upperarm01_L", -up, 0.75f);
                Bone(model, "upperarm01_R", -up, 0.75f);
                Bone(model, "lowerarm01_L", forward, 0.45f);
                Bone(model, "lowerarm01_R", forward, 0.45f);

                // 4) Nằm ngửa: đầu về phía -X, mặt hướng lên +Y; dời để tâm mô hình trùng tâm Baby
                mt.rotation = Quaternion.LookRotation(Vector3.up, Vector3.left) * Quaternion.Inverse(Quaternion.LookRotation(forward, up));
                mt.position -= Bounds(model).center;
                var points = BakedPoints(model).ToList();
                var b = BoundsOf(points);

                // 5) Collider thân (root đang ở gốc, scale 1 → world = local)
                var bodyCol = root.Find("Body")?.GetComponent<CapsuleCollider>();
                if (bodyCol)
                {
                    Undo.RecordObject(bodyCol, "Size body collider");
                    bodyCol.direction = 0;
                    bodyCol.center = Vector3.zero;
                    bodyCol.height = b.size.x * 0.95f;
                    bodyCol.radius = Mathf.Min(b.extents.y, 0.09f);
                }

                // 6) Vùng chạm: đặt theo bề mặt da thật, rồi gắn vào xương để đi theo khi xương chuyển động
                var head = Find(model, "head"); var neck = Find(model, "neck02");
                var back = Find(model, "spine03");
                // Ngực: ngay dưới đường nối hai núm vú (vị trí ấn ngực ở trẻ nhỏ), gắn vào spine02
                var chest = Find(model, "spine02");
                var nipples = (Find(model, "breast_L").position + Find(model, "breast_R").position) * 0.5f;
                var chestPoint = new Vector3(nipples.x + 0.015f, nipples.y, nipples.z);
                var lip = Find(model, "oris06").position;
                float topX = b.min.x;
                var headC = new Vector3((head.position.x + topX) * 0.5f, head.position.y, head.position.z);
                float headR = Mathf.Abs(head.position.x - topX) * 0.5f + 0.01f;
                float chestFront = SurfaceY(points, chestPoint.x, chestPoint.z, front: true);
                float backSurf = SurfaceY(points, back.position.x, back.position.z, front: false);
                float faceFront = SurfaceY(points, headC.x, headC.z, front: true);

                PlaceZone(root, BabyZoneType.Head, headC, Vector3.one * headR * 2f, head);
                PlaceZone(root, BabyZoneType.Face, new Vector3(headC.x, faceFront - 0.01f, headC.z), new Vector3(headR * 1.3f, 0.04f, headR * 1.3f), head);
                PlaceZone(root, BabyZoneType.Mouth, lip, new Vector3(0.03f, 0.035f, 0.04f), head);
                PlaceZone(root, BabyZoneType.Neck, neck.position, new Vector3(0.04f, 0.08f, 0.08f), neck);
                PlaceZone(root, BabyZoneType.Chest, new Vector3(chestPoint.x, chestFront, chestPoint.z), new Vector3(0.06f, 0.05f, 0.08f), chest);
                PlaceZone(root, BabyZoneType.Back, new Vector3(back.position.x, backSurf, back.position.z), new Vector3(0.16f, 0.05f, 0.13f), back);

                // 7) Tã đơn giản (mô hình gốc không mặc đồ). Nằm dưới Visual vì chưa có animation thân dưới.
                var hipL = Find(model, "upperleg01_L").position; var hipR = Find(model, "upperleg01_R").position;
                var pelvis = Find(model, "spine05").position;
                var hipMid = (hipL + hipR) * 0.5f;
                var diaper = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                Undo.RegisterCreatedObjectUndo(diaper, "Create diaper");
                diaper.name = "Diaper";
                Object.DestroyImmediate(diaper.GetComponent<Collider>());
                diaper.transform.SetParent(visual, false);
                diaper.transform.position = new Vector3(Mathf.Lerp(hipMid.x, pelvis.x, 0.15f) + 0.01f, hipMid.y + 0.012f, hipMid.z);
                diaper.transform.localScale = new Vector3(0.125f, 0.16f, Vector3.Distance(hipL, hipR) + 0.10f);
                diaper.GetComponent<Renderer>().sharedMaterial = DiaperMaterial();

                // 8) Nối vào BabyController
                var so = new SerializedObject(ctrl);
                var skinProp = so.FindProperty("_skinRenderers");
                skinProp.arraySize = 1;
                skinProp.GetArrayElementAtIndex(0).objectReferenceValue = skin;
                so.FindProperty("_visualRoot").objectReferenceValue = visual;
                so.ApplyModifiedProperties();

                root.SetPositionAndRotation(savedPos, savedRot);
                Undo.CollapseUndoOperations(group);
                EditorSceneManager.MarkSceneDirty(root.gameObject.scene);
                Debug.Log($"[P-Ino] Baby model installed. Size {b.size}, scale {mt.localScale.x:0.000}");
            }
            catch (Exception e)
            {
                Debug.LogError("[P-Ino] Lắp mô hình thất bại, đã hoàn tác: " + e.Message);
                Undo.RevertAllDownToGroup(group);
            }
        }

        // Xoay xương để khúc xương con nghiêng về hướng 'toward' (hướng thế giới)
        static void Bone(GameObject model, string name, Vector3 toward, float amount)
        {
            var bone = Find(model, name, required: false);
            if (!bone || bone.childCount == 0) return;
            var dir = (bone.GetChild(0).position - bone.position).normalized;
            var want = Vector3.Slerp(dir, toward.normalized, amount);
            bone.rotation = Quaternion.FromToRotation(dir, want) * bone.rotation;
        }

        static Transform Find(GameObject model, string name, bool required = true)
        {
            var t = model.GetComponentsInChildren<Transform>(true).FirstOrDefault(x => x.name == name);
            if (!t && required) throw new Exception("Không thấy xương " + name);
            return t;
        }

        // Độ dài của mô hình đo dọc một trục
        static float Extent(GameObject go, Vector3 axis)
        {
            float min = float.MaxValue, max = float.MinValue;
            foreach (var p in BakedPoints(go)) { float d = Vector3.Dot(p, axis); min = Mathf.Min(min, d); max = Mathf.Max(max, d); }
            return max - min;
        }

        // Mặt da trước (max Y) hoặc sau (min Y) quanh điểm (x, z), từ mesh đã bake
        static float SurfaceY(List<Vector3> points, float x, float z, bool front)
        {
            var near = points.Where(p => Mathf.Abs(p.x - x) < 0.025f && Mathf.Abs(p.z - z) < 0.035f).Select(p => p.y).ToList();
            if (near.Count == 0) throw new Exception($"Không dò được bề mặt da tại x={x:0.000}, z={z:0.000}");
            return front ? near.Max() : near.Min();
        }

        static IEnumerable<Vector3> BakedPoints(GameObject go)
        {
            foreach (var smr in go.GetComponentsInChildren<SkinnedMeshRenderer>())
            {
                var mesh = new Mesh();
                try
                {
                    smr.BakeMesh(mesh, true); // chỉ gồm localScale của SMR; scale của cha nằm trong localToWorld
                    var m = smr.transform.localToWorldMatrix;
                    foreach (var v in mesh.vertices) yield return m.MultiplyPoint3x4(v);
                }
                finally { Object.DestroyImmediate(mesh); }
            }
        }

        static Bounds Bounds(GameObject go) => BoundsOf(BakedPoints(go));

        static Bounds BoundsOf(IEnumerable<Vector3> points)
        {
            Bounds? total = null;
            foreach (var p in points)
            {
                if (total == null) total = new Bounds(p, Vector3.zero);
                else { var t = total.Value; t.Encapsulate(p); total = t; }
            }
            return total ?? new Bounds(Vector3.zero, Vector3.zero);
        }

        // Đặt vùng tại vị trí thế giới, gắn làm con của xương, giữ kích thước thật dù xương bị scale
        static void PlaceZone(Transform root, BabyZoneType type, Vector3 worldPos, Vector3 size, Transform bone)
        {
            var zone = root.GetComponentsInChildren<BabyZone>(true).FirstOrDefault(z => z.Type == type);
            if (!zone) return;
            Undo.SetTransformParent(zone.transform, bone, "Attach zone");
            Undo.RecordObject(zone.transform, "Place zone");
            zone.transform.SetPositionAndRotation(worldPos, root.rotation);
            zone.transform.localScale = Vector3.one / bone.lossyScale.x;
            var box = zone.GetComponent<BoxCollider>();
            Undo.RecordObject(box, "Size zone");
            box.center = Vector3.zero;
            box.size = size;
        }

        static Material DiaperMaterial()
        {
            const string path = "Assets/PIno/Materials/Diaper.mat";
            var dm = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (dm) return dm;
            dm = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            dm.SetColor("_BaseColor", new Color(0.97f, 0.97f, 0.97f));
            dm.SetFloat("_Smoothness", 0.15f);
            AssetDatabase.CreateAsset(dm, path);
            return dm;
        }
    }
}
