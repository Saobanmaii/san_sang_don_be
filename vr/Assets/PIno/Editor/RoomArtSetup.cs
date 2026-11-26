// Áp hình Codex vẽ vào phòng em bé: sàn gỗ, giấy dán tường, 2 tranh treo tường có khung, thảm tròn.
// Hình đặt ở Assets/PIno/Art/Room/. Chạy lại được (thay đồ trang trí cũ).
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace PIno.EditorTools
{
    public static class RoomArtSetup
    {
        const string RoomDir = "Assets/PIno/Art/Room";
        const string MatDir = "Assets/PIno/Materials";

        [MenuItem("P-Ino/Setup/8. Apply room art")]
        public static void Apply()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode) { Debug.LogWarning("[P-Ino] Thoát Play mode trước."); return; }
            var room = GameObject.Find("Room");
            if (!room) { Debug.LogError("[P-Ino] Không thấy đối tượng Room."); return; }

            int applied = 0;
            // Sàn: 5 m, mỗi ô texture 1,25 m
            if (Tex("tex_floor_wood", repeat: true) is Texture2D floor) { SetTex("Floor", floor, new Vector2(4, 4)); applied++; }
            // Tường: 5 x 2,7 m
            if (Tex("tex_wall_pastel", repeat: true) is Texture2D wall) { SetTex("Wall", wall, new Vector2(4, 2.2f)); applied++; }

            var deco = room.transform.Find("Decor");
            if (deco) Undo.DestroyObjectImmediate(deco.gameObject);
            deco = new GameObject("Decor").transform;
            Undo.RegisterCreatedObjectUndo(deco.gameObject, "Create decor");
            deco.SetParent(room.transform, false);

            // Tranh trên tường phía trước (tường N ở z = 2,5; mặt trong ở z ≈ 2,45)
            if (Tex("art_wall_1", repeat: false) is Texture2D a1) { Frame(deco, "Art1", a1, new Vector3(-0.85f, 1.65f, 2.44f), 0.62f); applied++; }
            if (Tex("art_wall_2", repeat: false) is Texture2D a2) { Frame(deco, "Art2", a2, new Vector3(0.85f, 1.65f, 2.44f), 0.62f); applied++; }

            // Thảm tròn dưới chỗ người dùng đứng
            if (Tex("rug_round", repeat: false, alpha: true) is Texture2D rug)
            {
                var q = GameObject.CreatePrimitive(PrimitiveType.Quad);
                q.name = "Rug";
                Object.DestroyImmediate(q.GetComponent<Collider>());
                q.transform.SetParent(deco, false);
                q.transform.position = new Vector3(0f, 0.004f, -0.35f);
                q.transform.rotation = Quaternion.Euler(90f, 0f, 0f);
                q.transform.localScale = new Vector3(1.8f, 1.8f, 1f);
                q.GetComponent<Renderer>().sharedMaterial = Mat("Rug", rug, cutout: true);
                applied++;
            }

            EditorSceneManager.MarkSceneDirty(room.scene);
            Debug.Log($"[P-Ino] Room art applied: {applied} mục (hình lấy từ {RoomDir})");
        }

        static void Frame(Transform parent, string name, Texture2D tex, Vector3 pos, float size)
        {
            var root = new GameObject(name).transform;
            root.SetParent(parent, false);
            root.position = pos;
            root.rotation = Quaternion.Euler(0f, 180f, 0f);   // quay vào trong phòng

            var frame = GameObject.CreatePrimitive(PrimitiveType.Cube);
            frame.name = "Frame";
            frame.transform.SetParent(root, false);
            frame.transform.localScale = new Vector3(size + 0.06f, size + 0.06f, 0.03f);
            frame.GetComponent<Renderer>().sharedMaterial = AssetDatabase.LoadAssetAtPath<Material>(MatDir + "/White.mat");

            var pic = GameObject.CreatePrimitive(PrimitiveType.Quad);
            pic.name = "Picture";
            Object.DestroyImmediate(pic.GetComponent<Collider>());
            pic.transform.SetParent(root, false);
            pic.transform.localPosition = new Vector3(0, 0, -0.017f);
            pic.transform.localScale = new Vector3(size, size, 1f);
            pic.GetComponent<Renderer>().sharedMaterial = Mat(name, tex, cutout: false);
        }

        static Texture2D Tex(string name, bool repeat, bool alpha = false)
        {
            var path = $"{RoomDir}/{name}.png";
            if (!File.Exists(path)) { Debug.LogWarning("[P-Ino] Chưa có hình " + path); return null; }
            var ti = (TextureImporter)AssetImporter.GetAtPath(path);
            if (ti)
            {
                ti.textureType = TextureImporterType.Default;
                ti.wrapMode = repeat ? TextureWrapMode.Repeat : TextureWrapMode.Clamp;
                ti.mipmapEnabled = true;
                ti.alphaIsTransparency = alpha;
                ti.anisoLevel = 4;
                ti.SaveAndReimport();
            }
            return AssetDatabase.LoadAssetAtPath<Texture2D>(path);
        }

        static void SetTex(string matName, Texture2D tex, Vector2 tiling)
        {
            var m = AssetDatabase.LoadAssetAtPath<Material>($"{MatDir}/{matName}.mat");
            if (!m) return;
            m.SetTexture("_BaseMap", tex);
            m.SetTextureScale("_BaseMap", tiling);
            m.SetColor("_BaseColor", Color.white);
            EditorUtility.SetDirty(m);
        }

        static Material Mat(string name, Texture2D tex, bool cutout)
        {
            var path = $"{MatDir}/Art_{name}.mat";
            var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (!m)
            {
                m = new Material(Shader.Find("Universal Render Pipeline/Lit"));
                AssetDatabase.CreateAsset(m, path);
            }
            m.SetTexture("_BaseMap", tex);
            m.SetColor("_BaseColor", Color.white);
            m.SetFloat("_Smoothness", 0.1f);
            if (cutout)
            {
                m.SetFloat("_AlphaClip", 1f);
                m.SetFloat("_Cutoff", 0.5f);
                m.EnableKeyword("_ALPHATEST_ON");
            }
            EditorUtility.SetDirty(m);
            return m;
        }
    }
}
