// Dựng scene MainRoom: rig tay XR, simulator, căn phòng mẫu, em bé tạm (hình khối).
// Chạy lại được bất cứ lúc nào (ghi đè scene). Đồ đạc và em bé thật sẽ thay sau.
using PIno.Baby;
using PIno.Debugging;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.XR.Interaction.Toolkit;
using UnityEngine.XR.Interaction.Toolkit.Interactables;
using UnityEngine.XR.Interaction.Toolkit.Locomotion.Teleportation;

namespace PIno.EditorTools
{
    public static class SceneBuilder
    {
        const string Root = "Assets/PIno";
        const string ScenePath = Root + "/Scenes/MainRoom.unity";
        const string MatDir = Root + "/Materials";
        // Tìm theo tên trong Assets/Samples, không phụ thuộc số phiên bản XRI
        const string HandRigPrefab = "XR Origin Hands (XR Rig)";
        const string SimulatorPrefab = "XR Interaction Simulator";

        [MenuItem("P-Ino/Setup/3. Build MainRoom scene")]
        public static void Build()
        {
            // Kiểm tra đủ prefab trước khi đụng vào scene
            var rigPrefab = FindSamplePrefab(HandRigPrefab);
            var simPrefab = FindSamplePrefab(SimulatorPrefab);

            if (!Application.isBatchMode && AssetDatabase.LoadAssetAtPath<SceneAsset>(ScenePath) &&
                !EditorUtility.DisplayDialog("P-Ino", "MainRoom.unity đã có. Dựng lại sẽ GHI ĐÈ mọi thay đổi trong scene này. Tiếp tục?", "Ghi đè", "Hủy"))
                return;

            EnsureFolder(Root + "/Scenes");
            EnsureFolder(MatDir);

            var scene = EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects, NewSceneMode.Single);
            var cam = GameObject.Find("Main Camera");
            if (cam) Object.DestroyImmediate(cam); // rig XR có camera riêng

            // --- Rig + simulator ---
            var rig = (GameObject)PrefabUtility.InstantiatePrefab(rigPrefab);
            rig.transform.position = new Vector3(0f, 0f, -0.8f);

            // Tag EditorOnly: Unity tự loại khỏi bản build, simulator không đụng tới kính thật
            var sim = (GameObject)PrefabUtility.InstantiatePrefab(simPrefab);
            sim.tag = "EditorOnly";

            // --- Căn phòng ---
            var room = new GameObject("Room").transform;
            var floorMat = Mat("Floor", new Color(0.78f, 0.68f, 0.55f));
            var wallMat = Mat("Wall", new Color(0.93f, 0.91f, 0.86f));
            var woodMat = Mat("Wood", new Color(0.62f, 0.45f, 0.30f));
            var fabricMat = Mat("Fabric", new Color(0.70f, 0.82f, 0.92f));
            var whiteMat = Mat("White", new Color(0.96f, 0.96f, 0.96f));

            const float W = 5f, D = 5f, H = 2.7f;
            var floor = Box("Floor", room, new Vector3(0, -0.05f, 0), new Vector3(W, 0.1f, D), floorMat);
            // Interactor teleport của rig mẫu chỉ nhận layer "Teleport"
            var teleport = floor.AddComponent<TeleportationArea>();
            int teleportMask = InteractionLayerMask.GetMask("Teleport");
            teleport.interactionLayers = teleportMask != 0 ? teleportMask : (1 << 31);
            Box("Wall_N", room, new Vector3(0, H / 2, D / 2), new Vector3(W, H, 0.1f), wallMat);
            Box("Wall_S", room, new Vector3(0, H / 2, -D / 2), new Vector3(W, H, 0.1f), wallMat);
            Box("Wall_E", room, new Vector3(W / 2, H / 2, 0), new Vector3(0.1f, H, D), wallMat);
            Box("Wall_W", room, new Vector3(-W / 2, H / 2, 0), new Vector3(0.1f, H, D), wallMat);

            // Bàn thay tã: chỗ đặt bé, ngang tầm tay khi đứng
            var table = new GameObject("ChangingTable").transform;
            table.SetParent(room);
            table.position = new Vector3(0f, 0f, 0.2f);
            Box("Top", table, new Vector3(0, 0.85f, 0), new Vector3(1.0f, 0.06f, 0.6f), woodMat);
            Box("Pad", table, new Vector3(0, 0.90f, 0), new Vector3(0.8f, 0.04f, 0.5f), fabricMat);
            foreach (var (x, z) in new[] { (-0.45f, -0.25f), (0.45f, -0.25f), (-0.45f, 0.25f), (0.45f, 0.25f) })
                Box("Leg", table, new Vector3(x, 0.41f, z), new Vector3(0.05f, 0.82f, 0.05f), woodMat);

            // Cũi
            var crib = new GameObject("Crib").transform;
            crib.SetParent(room);
            crib.position = new Vector3(1.6f, 0f, 1.6f);
            Box("Mattress", crib, new Vector3(0, 0.45f, 0), new Vector3(1.2f, 0.12f, 0.65f), whiteMat);
            Box("Rail_Back", crib, new Vector3(0, 0.75f, 0.33f), new Vector3(1.2f, 0.5f, 0.04f), woodMat);
            Box("Rail_Front", crib, new Vector3(0, 0.75f, -0.33f), new Vector3(1.2f, 0.5f, 0.04f), woodMat);
            Box("Rail_L", crib, new Vector3(-0.6f, 0.75f, 0), new Vector3(0.04f, 0.5f, 0.65f), woodMat);
            Box("Rail_R", crib, new Vector3(0.6f, 0.75f, 0), new Vector3(0.04f, 0.5f, 0.65f), woodMat);

            // Giường người lớn + ghế cho bú
            var bed = Box("Bed", room, new Vector3(-1.5f, 0.25f, 1.4f), new Vector3(1.6f, 0.5f, 2.0f), fabricMat).transform;
            Box("Chair_Seat", room, new Vector3(1.6f, 0.45f, -1.4f), new Vector3(0.6f, 0.1f, 0.6f), woodMat);
            Box("Chair_Back", room, new Vector3(1.6f, 0.85f, -1.12f), new Vector3(0.6f, 0.7f, 0.08f), woodMat);

            // --- Em bé tạm (hình khối) ---
            var baby = BuildPlaceholderBaby(new Vector3(0f, 1.0f, 0.2f));

            // --- Bảng debug ---
            var dbg = new GameObject("DebugInputPanel") { tag = "EditorOnly" };
            var panel = dbg.AddComponent<DebugInputPanel>();
            SetPrivate(panel, "_baby", baby);

            // Ánh sáng ấm hơn chút cho phòng ngủ
            var light = Object.FindFirstObjectByType<Light>();
            if (light)
            {
                light.transform.rotation = Quaternion.Euler(50f, -30f, 0f);
                light.color = new Color(1f, 0.96f, 0.88f);
            }
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.75f, 0.75f, 0.78f);
            RenderSettings.ambientEquatorColor = new Color(0.55f, 0.52f, 0.48f);
            RenderSettings.ambientGroundColor = new Color(0.30f, 0.27f, 0.24f);

            EditorSceneManager.SaveScene(scene, ScenePath);
            // Thêm vào danh sách build nếu chưa có, giữ nguyên các scene khác
            var list = new System.Collections.Generic.List<EditorBuildSettingsScene>(EditorBuildSettings.scenes);
            if (!list.Exists(s => s.path == ScenePath)) list.Insert(0, new EditorBuildSettingsScene(ScenePath, true));
            EditorBuildSettings.scenes = list.ToArray();
            AssetDatabase.SaveAssets();
            Debug.Log($"[P-Ino] Scene built: {ScenePath}");

            if (Application.isBatchMode) EditorApplication.Exit(0);
        }

        static BabyController BuildPlaceholderBaby(Vector3 pos)
        {
            var skin = Mat("BabySkin", new Color(1f, 0.82f, 0.70f));
            var cloth = Mat("BabyCloth", new Color(0.98f, 0.92f, 0.60f));

            // Bé ~ 55 cm, nằm ngửa dọc theo trục X
            var root = new GameObject("Baby");
            root.transform.position = pos;

            var rb = root.AddComponent<Rigidbody>();
            rb.mass = 3.5f;
            rb.interpolation = RigidbodyInterpolation.Interpolate;
            rb.collisionDetectionMode = CollisionDetectionMode.ContinuousSpeculative;

            var body = new GameObject("Body").transform;  // collider vật lý
            body.SetParent(root.transform, false);
            var bodyCol = body.gameObject.AddComponent<CapsuleCollider>();
            bodyCol.direction = 0; // trục X
            bodyCol.radius = 0.09f;
            bodyCol.height = 0.55f;

            var visual = new GameObject("Visual").transform; // phần hình, rung khi co giật
            visual.SetParent(root.transform, false);
            var torso = Prim(PrimitiveType.Capsule, "Torso", visual, new Vector3(0.05f, 0, 0), new Vector3(0.17f, 0.14f, 0.15f), cloth, Quaternion.Euler(0, 0, 90));
            var head = Prim(PrimitiveType.Sphere, "Head", visual, new Vector3(-0.2f, 0.01f, 0), Vector3.one * 0.15f, skin);
            var armL = Prim(PrimitiveType.Capsule, "Arm_L", visual, new Vector3(-0.03f, 0, 0.1f), new Vector3(0.045f, 0.07f, 0.045f), skin, Quaternion.Euler(0, 0, 90));
            var armR = Prim(PrimitiveType.Capsule, "Arm_R", visual, new Vector3(-0.03f, 0, -0.1f), new Vector3(0.045f, 0.07f, 0.045f), skin, Quaternion.Euler(0, 0, 90));
            Prim(PrimitiveType.Capsule, "Leg_L", visual, new Vector3(0.25f, 0, 0.045f), new Vector3(0.055f, 0.08f, 0.055f), cloth, Quaternion.Euler(0, 0, 90));
            Prim(PrimitiveType.Capsule, "Leg_R", visual, new Vector3(0.25f, 0, -0.045f), new Vector3(0.055f, 0.08f, 0.055f), cloth, Quaternion.Euler(0, 0, 90));
            foreach (var c in visual.GetComponentsInChildren<Collider>()) Object.DestroyImmediate(c);

            // Vùng chạm (trigger): ngửa thì ngực ở +Y, lưng ở -Y
            var zones = new GameObject("Zones").transform;
            zones.SetParent(root.transform, false);
            Zone(zones, BabyZoneType.Head, new Vector3(-0.21f, 0.02f, 0), new Vector3(0.14f, 0.13f, 0.14f));
            Zone(zones, BabyZoneType.Face, new Vector3(-0.21f, 0.07f, 0), new Vector3(0.08f, 0.04f, 0.10f));
            Zone(zones, BabyZoneType.Mouth, new Vector3(-0.19f, 0.07f, 0), new Vector3(0.03f, 0.03f, 0.04f));
            Zone(zones, BabyZoneType.Neck, new Vector3(-0.12f, 0, 0), new Vector3(0.04f, 0.09f, 0.09f));
            Zone(zones, BabyZoneType.Chest, new Vector3(-0.03f, 0.07f, 0), new Vector3(0.10f, 0.04f, 0.14f));
            Zone(zones, BabyZoneType.Back, new Vector3(0.0f, -0.07f, 0), new Vector3(0.16f, 0.04f, 0.14f));

            var grab = root.AddComponent<XRGrabInteractable>();
            grab.colliders.Clear();
            grab.colliders.Add(bodyCol);
            grab.movementType = XRBaseInteractable.MovementType.VelocityTracking; // bị bàn, cũi chặn lại, không xuyên qua
            grab.useDynamicAttach = true;      // cầm ở đâu giữ ở đó, không giật về tâm
            grab.throwOnDetach = false;        // thả ra không bị ném

            var ctrl = root.AddComponent<BabyController>();
            SetPrivate(ctrl, "_skinRenderers", new Renderer[]
            {
                head.GetComponent<Renderer>(), armL.GetComponent<Renderer>(), armR.GetComponent<Renderer>(),
            });
            SetPrivate(ctrl, "_visualRoot", visual);
            var voice = root.AddComponent<AudioSource>();
            voice.spatialBlend = 1f;
            voice.playOnAwake = false;
            SetPrivate(ctrl, "_voice", voice);
            return ctrl;
        }

        // ---------- helpers ----------
        static void Zone(Transform parent, BabyZoneType type, Vector3 pos, Vector3 size)
        {
            var go = new GameObject("Zone_" + type);
            go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;
            var col = go.AddComponent<BoxCollider>();
            col.size = size;
            col.isTrigger = true;
            go.AddComponent<BabyZone>().Init(type);
        }

        static GameObject Box(string name, Transform parent, Vector3 pos, Vector3 size, Material mat)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Cube);
            go.name = name;
            go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;
            go.transform.localScale = size;
            go.GetComponent<Renderer>().sharedMaterial = mat;
            go.isStatic = true;
            return go;
        }

        static GameObject Prim(PrimitiveType t, string name, Transform parent, Vector3 pos, Vector3 scale, Material mat, Quaternion? rot = null)
        {
            var go = GameObject.CreatePrimitive(t);
            go.name = name;
            go.transform.SetParent(parent, false);
            go.transform.localPosition = pos;
            go.transform.localRotation = rot ?? Quaternion.identity;
            go.transform.localScale = scale;
            go.GetComponent<Renderer>().sharedMaterial = mat;
            return go;
        }

        static Material Mat(string name, Color color)
        {
            var path = $"{MatDir}/{name}.mat";
            var mat = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (!mat)
            {
                mat = new Material(Shader.Find("Universal Render Pipeline/Lit"));
                AssetDatabase.CreateAsset(mat, path);
            }
            mat.SetColor("_BaseColor", color);
            mat.SetFloat("_Smoothness", 0.2f);
            EditorUtility.SetDirty(mat);
            return mat;
        }

        static GameObject FindSamplePrefab(string name)
        {
            foreach (var guid in AssetDatabase.FindAssets($"\"{name}\" t:Prefab", new[] { "Assets/Samples" }))
            {
                var path = AssetDatabase.GUIDToAssetPath(guid);
                if (System.IO.Path.GetFileNameWithoutExtension(path) == name)
                    return AssetDatabase.LoadAssetAtPath<GameObject>(path);
            }
            throw new System.Exception($"[P-Ino] Prefab not found: {name}. Chạy P-Ino/Setup/2. Import XR samples trước.");
        }

        static void SetPrivate(Object target, string field, object value)
        {
            var so = new SerializedObject(target);
            var p = so.FindProperty(field);
            if (p == null) throw new System.Exception($"[P-Ino] Field {field} not found on {target}");
            if (value is Object o) p.objectReferenceValue = o;
            else if (value is Object[] arr)
            {
                p.arraySize = arr.Length;
                for (int i = 0; i < arr.Length; i++) p.GetArrayElementAtIndex(i).objectReferenceValue = arr[i];
            }
            so.ApplyModifiedPropertiesWithoutUndo();
        }

        static void EnsureFolder(string path)
        {
            if (AssetDatabase.IsValidFolder(path)) return;
            var parent = System.IO.Path.GetDirectoryName(path).Replace('\\', '/');
            EnsureFolder(parent);
            AssetDatabase.CreateFolder(parent, System.IO.Path.GetFileName(path));
        }
    }
}
