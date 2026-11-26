// Dựng bảng hướng dẫn trong kính (world-space) + màn hướng dẫn dạng thẻ + font tiếng Việt + EventSystem cho XR.
// Hình (icon, logo, hình tay) lấy từ Assets/PIno/Art/ nếu có — chạy lại menu sau khi chép hình mới vào.
using System.Collections.Generic;
using System.IO;
using PIno.Scenario;
using PIno.UI;
using TMPro;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.TextCore.LowLevel;
using UnityEngine.UI;
using UnityEngine.XR.Interaction.Toolkit.UI;

namespace PIno.EditorTools
{
    public static class TrainingPanelSetup
    {
        const string FontTtf = "Assets/PIno/Fonts/BeVietnamPro-Regular.ttf";
        const string FontAssetPath = "Assets/PIno/Fonts/BeVietnamPro-Regular SDF.asset";
        const string ArtDir = "Assets/PIno/Art";
        const string RoundedPath = ArtDir + "/UI/rounded.png";
        const string CirclePath = ArtDir + "/UI/circle.png";
        const float W = 900, H = 640;

        [MenuItem("P-Ino/Setup/7. Add training panel (in-headset UI)")]
        public static void Build()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode) { Debug.LogWarning("[P-Ino] Thoát Play mode trước."); return; }
            var runner = Object.FindFirstObjectByType<ScenarioRunner>();
            if (!runner) { Debug.LogError("[P-Ino] Chạy menu 5 (Add scenario runner) trước."); return; }

            var font = GetOrCreateFontAsset();
            ImportArtAsSprites();
            var rounded = GetOrCreateShapeSprite(RoundedPath, 128, 48, true);
            var circle = GetOrCreateShapeSprite(CirclePath, 64, 32, false);
            EnsureEventSystem();
            if (!runner.GetComponent<SessionLogger>()) Undo.AddComponent<SessionLogger>(runner.gameObject);

            // Người dùng đứng sát bàn thay tã (với tới bé); bảng chếch bên trái trong tầm tay để chạm nút được
            var origin = Object.FindFirstObjectByType<Unity.XR.CoreUtils.XROrigin>();
            if (origin)
            {
                Undo.RecordObject(origin.transform, "Move rig");
                origin.transform.position = new Vector3(0f, 0f, -0.35f);
            }
            var old = Object.FindFirstObjectByType<TrainingPanel>();
            if (old) Undo.DestroyObjectImmediate(old.gameObject);
            // Bên trái bàn, thấp hơn mắt, cách vai ~0,6 m (với tay chạm được), không che bé
            var pos = new Vector3(-0.58f, 1.15f, 0.02f);
            var rot = Quaternion.LookRotation(pos - new Vector3(0f, 1.6f, -0.35f));   // mặt bảng quay về phía mắt người dùng

            // Canvas W x H px, 1 px = 1 mm
            var go = new GameObject("TrainingPanel", typeof(RectTransform), typeof(Canvas), typeof(TrackedDeviceGraphicRaycaster));
            Undo.RegisterCreatedObjectUndo(go, "Create TrainingPanel");
            go.GetComponent<Canvas>().renderMode = RenderMode.WorldSpace;
            var rt = (RectTransform)go.transform;
            rt.sizeDelta = new Vector2(W, H);
            rt.localScale = Vector3.one * 0.0006f;   // bảng ~54 x 38 cm
            rt.SetPositionAndRotation(pos, rot);
            var root = go.transform;

            // Bóng đổ + nền
            var shadow = Rounded("Shadow", root, rounded, new Color(0, 0, 0, 0.25f), Vector2.zero, Vector2.one, new Vector2(-6, -14), new Vector2(6, -2));
            var bg = Rounded("Background", root, rounded, UIPalette.Cream, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);

            // Thanh tiêu đề
            var header = Rounded("Header", root, rounded, UIPalette.Teal, new Vector2(0, 1), new Vector2(1, 1), new Vector2(14, -104), new Vector2(-14, -14));
            var logo = Img("Logo", header.transform, Sprite("logo"), new Vector2(0, 0.5f), new Vector2(0, 0.5f), new Vector2(18, -34), new Vector2(86, 34));
            var title = Text("Title", header.transform, font, 34, FontStyles.Bold, TextAlignmentOptions.MidlineLeft, Color.white, new Vector2(0, 0), new Vector2(1, 1), new Vector2(100, 0), new Vector2(-120, 0));
            title.textWrappingMode = TextWrappingModes.NoWrap; title.overflowMode = TextOverflowModes.Truncate;
            title.enableAutoSizing = true; title.fontSizeMin = 20; title.fontSizeMax = 34;
            var version = Text("Version", header.transform, font, 20, FontStyles.Normal, TextAlignmentOptions.MidlineRight, new Color(1, 1, 1, 0.7f), new Vector2(1, 0), new Vector2(1, 1), new Vector2(-120, 0), new Vector2(-20, 0));

            // Thân: icon trái, nội dung phải
            var iconBg = Rounded("IconBg", root, rounded, UIPalette.Butter, new Vector2(0, 1), new Vector2(0, 1), new Vector2(30, -360), new Vector2(270, -120));
            var stepIcon = Img("StepIcon", iconBg.transform, Sprite("logo"), Vector2.zero, Vector2.one, new Vector2(14, 14), new Vector2(-14, -14));

            var step = Text("Step", root, font, 28, FontStyles.Bold, TextAlignmentOptions.MidlineLeft, UIPalette.Teal, new Vector2(0, 1), new Vector2(1, 1), new Vector2(300, -168), new Vector2(-220, -122));
            var dots = new GameObject("Dots", typeof(RectTransform), typeof(HorizontalLayoutGroup)).GetComponent<RectTransform>();
            dots.SetParent(root, false);
            dots.anchorMin = new Vector2(0, 1); dots.anchorMax = new Vector2(1, 1);
            dots.offsetMin = new Vector2(300, -200); dots.offsetMax = new Vector2(-220, -172);
            var hl = dots.GetComponent<HorizontalLayoutGroup>();
            hl.spacing = 10; hl.childAlignment = TextAnchor.MiddleLeft; hl.childControlWidth = hl.childControlHeight = false; hl.childForceExpandWidth = hl.childForceExpandHeight = false;

            var timerPill = Rounded("TimerPill", root, rounded, UIPalette.Teal, new Vector2(1, 1), new Vector2(1, 1), new Vector2(-196, -190), new Vector2(-30, -122));
            var timerIcon = Img("TimerIcon", timerPill.transform, Sprite("icon_timer"), new Vector2(0, 0.5f), new Vector2(0, 0.5f), new Vector2(10, -24), new Vector2(58, 24));
            var timer = Text("Timer", timerPill.transform, font, 38, FontStyles.Bold, TextAlignmentOptions.MidlineRight, Color.white, Vector2.zero, Vector2.one, new Vector2(56, 0), new Vector2(-16, 0));

            var headline = Text("Headline", root, font, 36, FontStyles.Normal, TextAlignmentOptions.TopLeft, UIPalette.Ink, new Vector2(0, 1), new Vector2(1, 1), new Vector2(300, -380), new Vector2(-30, -215));
            headline.enableAutoSizing = true; headline.fontSizeMin = 24; headline.fontSizeMax = 38;
            var feed = Text("Feed", root, font, 24, FontStyles.Normal, TextAlignmentOptions.TopLeft, UIPalette.Ink, new Vector2(0, 0), new Vector2(1, 1), new Vector2(300, 120), new Vector2(-30, -395));
            feed.overflowMode = TextOverflowModes.Truncate;
            var result = Text("Result", root, font, 24, FontStyles.Normal, TextAlignmentOptions.TopLeft, UIPalette.Ink, new Vector2(0, 0), new Vector2(1, 1), new Vector2(300, 115), new Vector2(-30, -330));
            result.enableAutoSizing = true; result.fontSizeMin = 16; result.fontSizeMax = 24;   // nhiều lỗi thì thu chữ, không cắt mất

            // Nút
            var help = Button("HelpButton", root, rounded, font, "Hướng dẫn", UIPalette.Butter, UIPalette.Ink, new Vector2(-420, 24), new Vector2(-150, 100));
            var start = Button("StartButton", root, rounded, font, "Bắt đầu", UIPalette.Teal, Color.white, new Vector2(-135, 24), new Vector2(135, 100));
            var reset = Button("ResetButton", root, rounded, font, "Làm lại", UIPalette.Pending, UIPalette.Ink, new Vector2(150, 24), new Vector2(420, 100));

            // Màn hướng dẫn (phủ lên toàn bảng)
            var tutorial = BuildTutorial(root, rounded, font);

            var panel = go.AddComponent<TrainingPanel>();
            var so = new SerializedObject(panel);
            so.FindProperty("_runner").objectReferenceValue = runner;
            so.FindProperty("_tutorial").objectReferenceValue = tutorial;
            Ref(so, "_title", title); Ref(so, "_version", version); Ref(so, "_headline", headline);
            Ref(so, "_timer", timer); Ref(so, "_step", step); Ref(so, "_feed", feed); Ref(so, "_result", result);
            Ref(so, "_header", header); Ref(so, "_timerPill", timerPill); Ref(so, "_stepIcon", stepIcon);
            Ref(so, "_dotsRoot", dots); Ref(so, "_dotSprite", circle);
            Ref(so, "_logo", Sprite("logo")); Ref(so, "_iconSuccess", Sprite("icon_success"));
            Ref(so, "_iconWarning", Sprite("icon_warning")); Ref(so, "_iconTimer", Sprite("icon_timer"));
            Ref(so, "_startButton", start); Ref(so, "_resetButton", reset); Ref(so, "_helpButton", help);
            var icons = so.FindProperty("_actionIcons");
            var map = new[] { ("turn_prone", "icon_turn_prone"), ("back_blow", "icon_back_blow"), ("turn_supine", "icon_turn_supine"), ("chest_thrust", "icon_chest_press") };
            icons.arraySize = map.Length;
            for (int i = 0; i < map.Length; i++)
            {
                var e = icons.GetArrayElementAtIndex(i);
                e.FindPropertyRelative("action").stringValue = map[i].Item1;
                e.FindPropertyRelative("sprite").objectReferenceValue = Sprite(map[i].Item2);
            }
            so.ApplyModifiedPropertiesWithoutUndo();

            EditorSceneManager.MarkSceneDirty(go.scene);
            Debug.Log($"[P-Ino] TrainingPanel ready (art found: {CountArt()} hình trong {ArtDir})");
        }

        static TutorialPanel BuildTutorial(Transform root, Sprite rounded, TMP_FontAsset font)
        {
            var holder = new GameObject("Tutorial", typeof(RectTransform), typeof(TutorialPanel));
            holder.transform.SetParent(root, false);
            Stretch((RectTransform)holder.transform);
            var tut = holder.GetComponent<TutorialPanel>();

            var overlay = Rounded("TutorialRoot", holder.transform, rounded, UIPalette.Cream, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero).gameObject;
            var band = Rounded("Band", overlay.transform, rounded, UIPalette.Mint, new Vector2(0, 1), new Vector2(1, 1), new Vector2(14, -104), new Vector2(-14, -14));
            Text("Heading", band.transform, font, 34, FontStyles.Bold, TextAlignmentOptions.MidlineLeft, UIPalette.Teal, Vector2.zero, Vector2.one, new Vector2(30, 0), new Vector2(-150, 0)).text = "Hướng dẫn thao tác";
            var counter = Text("Counter", band.transform, font, 24, FontStyles.Bold, TextAlignmentOptions.MidlineRight, UIPalette.Teal, new Vector2(1, 0), new Vector2(1, 1), new Vector2(-140, 0), new Vector2(-24, 0));

            var imgBg = Rounded("ImageBg", overlay.transform, rounded, Color.white, new Vector2(0, 1), new Vector2(0, 1), new Vector2(30, -440), new Vector2(350, -120));
            var image = Img("Image", imgBg.transform, null, Vector2.zero, Vector2.one, new Vector2(12, 12), new Vector2(-12, -12));
            var title = Text("Title", overlay.transform, font, 36, FontStyles.Bold, TextAlignmentOptions.TopLeft, UIPalette.Teal, new Vector2(0, 1), new Vector2(1, 1), new Vector2(380, -190), new Vector2(-30, -125));
            var body = Text("Body", overlay.transform, font, 30, FontStyles.Normal, TextAlignmentOptions.TopLeft, UIPalette.Ink, new Vector2(0, 1), new Vector2(1, 1), new Vector2(380, -450), new Vector2(-30, -200));
            body.enableAutoSizing = true; body.fontSizeMin = 22; body.fontSizeMax = 30;

            var prev = Button("Prev", overlay.transform, rounded, font, "Trước", UIPalette.Pending, UIPalette.Ink, new Vector2(-420, 24), new Vector2(-150, 100));
            var next = Button("Next", overlay.transform, rounded, font, "Tiếp", UIPalette.Teal, Color.white, new Vector2(-135, 24), new Vector2(135, 100));
            var close = Button("Close", overlay.transform, rounded, font, "Đóng", UIPalette.Butter, UIPalette.Ink, new Vector2(150, 24), new Vector2(420, 100));

            tut.SetCards(new List<TutorialPanel.Card>
            {
                Card("Bấm nút", "Đưa ngón trỏ chạm vào nút trên bảng, giống bấm nút thang máy.\nỞ xa: giơ tay chỉ vào nút rồi <b>chụm ngón cái với ngón trỏ</b>.", "hand_poke_button"),
                Card("Bế bé", "<b>Luồn cẳng tay xuống dưới lưng bé</b> rồi nhấc lên: bé nằm dọc cẳng tay, đầu ở bàn tay.\nGiữ cẳng tay nằm ngang, nghiêng dốc quá bé sẽ trượt rơi.\nCách khác: nắm tay vào người bé để bế.", "hand_grab"),
                Card("Bước 1: Úp bé lên cẳng tay", "<b>Kẹp</b>: áp tay còn lại dọc lên ngực bé, hai cẳng tay kẹp bé ở giữa.\nXoay cả hai tay để lật úp bé, <b>đầu bé thấp hơn ngực</b>, rồi rút tay trên ra.", "icon_turn_prone"),
                Card("Bước 2: Vỗ lưng 5 cái", "Xòe tay, vỗ dứt khoát vào <b>giữa hai bả vai</b>.\nVỗ xong nhấc tay lên rồi vỗ cái tiếp theo.", "hand_open_palm"),
                Card("Bước 3: Lật ngửa bé", "Kẹp lại: áp tay kia dọc lên lưng bé, xoay hai tay lật ngửa bé, rút tay trên ra.\nVẫn giữ đầu bé thấp.", "icon_turn_supine"),
                Card("Bước 4: Ấn ngực 5 lần", "Dùng <b>2 ngón tay</b> (trỏ + giữa) đặt giữa ngực bé.\nẤn xuống rồi nhả ra, làm 5 lần.", "hand_two_fingers"),
                Card("Lưu ý", "Có đồng hồ đếm ngược 60 giây.\nSẽ có người khuyên sai (ví dụ cho bé uống nước): <b>đừng làm theo!</b>\nBấm <b>Bắt đầu</b> để thử.", "icon_timer"),
            });

            var so = new SerializedObject(tut);
            Ref(so, "_root", overlay); Ref(so, "_image", image); Ref(so, "_title", title); Ref(so, "_body", body);
            Ref(so, "_counter", counter); Ref(so, "_prev", prev); Ref(so, "_next", next); Ref(so, "_close", close);
            so.ApplyModifiedPropertiesWithoutUndo();
            return tut;
        }

        static TutorialPanel.Card Card(string t, string b, string img) => new TutorialPanel.Card { title = t, body = b, image = Sprite(img) };

        // ---------- Hình ----------
        static Sprite Sprite(string name)
        {
            foreach (var guid in AssetDatabase.FindAssets($"{name} t:Texture2D", new[] { ArtDir }))
            {
                var path = AssetDatabase.GUIDToAssetPath(guid);
                if (Path.GetFileNameWithoutExtension(path) == name) return AssetDatabase.LoadAssetAtPath<Sprite>(path);
            }
            return null;
        }

        static int CountArt() => AssetDatabase.FindAssets("t:Texture2D", new[] { ArtDir }).Length;

        // Mọi PNG trong Art/Icons, Art/Hands, Art/Logo được import thành Sprite (có mipmap cho đỡ nhòe trong VR)
        static void ImportArtAsSprites()
        {
            if (!AssetDatabase.IsValidFolder(ArtDir)) return;
            foreach (var guid in AssetDatabase.FindAssets("t:Texture2D", new[] { ArtDir }))
            {
                var path = AssetDatabase.GUIDToAssetPath(guid);
                if (path.Contains("/UI/") || path.Contains("/Room/")) continue;
                var ti = (TextureImporter)AssetImporter.GetAtPath(path);
                if (ti == null || (ti.textureType == TextureImporterType.Sprite && ti.spriteImportMode == SpriteImportMode.Single)) continue;
                ti.textureType = TextureImporterType.Sprite;
                ti.spriteImportMode = SpriteImportMode.Single;   // Unity 6 mặc định Multiple → không sinh sprite
                ti.alphaIsTransparency = true;
                ti.mipmapEnabled = true;
                ti.SaveAndReimport();
            }
        }

        // Sprite bo góc (9-slice) hoặc hình tròn, tự sinh bằng code
        static Sprite GetOrCreateShapeSprite(string path, int size, int radius, bool sliced)
        {
            var existing = AssetDatabase.LoadAssetAtPath<Sprite>(path);
            if (existing) return existing;
            if (File.Exists(path) && AssetImporter.GetAtPath(path) is TextureImporter fix)
            {
                fix.textureType = TextureImporterType.Sprite;
                fix.spriteImportMode = SpriteImportMode.Single;
                if (sliced) fix.spriteBorder = new Vector4(radius, radius, radius, radius);
                fix.SaveAndReimport();
                existing = AssetDatabase.LoadAssetAtPath<Sprite>(path);
                if (existing) return existing;
            }
            Directory.CreateDirectory(Path.GetDirectoryName(path));
            var tex = new Texture2D(size, size, TextureFormat.RGBA32, false);
            float r = radius;
            for (int y = 0; y < size; y++)
            for (int x = 0; x < size; x++)
            {
                float cx = Mathf.Clamp(x + 0.5f, r, size - r), cy = Mathf.Clamp(y + 0.5f, r, size - r);
                float d = Vector2.Distance(new Vector2(x + 0.5f, y + 0.5f), new Vector2(cx, cy));
                tex.SetPixel(x, y, new Color(1, 1, 1, Mathf.Clamp01(r - d + 0.5f)));
            }
            File.WriteAllBytes(path, tex.EncodeToPNG());
            Object.DestroyImmediate(tex);
            AssetDatabase.ImportAsset(path);
            var ti = (TextureImporter)AssetImporter.GetAtPath(path);
            ti.textureType = TextureImporterType.Sprite;
            ti.spriteImportMode = SpriteImportMode.Single;
            ti.alphaIsTransparency = true;
            ti.mipmapEnabled = false;
            if (sliced) ti.spriteBorder = new Vector4(radius, radius, radius, radius);
            ti.SaveAndReimport();
            return AssetDatabase.LoadAssetAtPath<Sprite>(path);
        }

        static TMP_FontAsset GetOrCreateFontAsset()
        {
            var fa = AssetDatabase.LoadAssetAtPath<TMP_FontAsset>(FontAssetPath);
            if (!fa)
            {
                var ttf = AssetDatabase.LoadAssetAtPath<Font>(FontTtf);
                if (!ttf) throw new System.Exception("[P-Ino] Thiếu font " + FontTtf);
                fa = TMP_FontAsset.CreateFontAsset(ttf, 72, 7, GlyphRenderMode.SDFAA, 1024, 1024, AtlasPopulationMode.Dynamic, true);
                fa.name = "BeVietnamPro-Regular SDF";
                AssetDatabase.CreateAsset(fa, FontAssetPath);
                fa.material.name = fa.name + " Material";
                AssetDatabase.AddObjectToAsset(fa.material, fa);
                fa.atlasTextures[0].name = fa.name + " Atlas";
                AssetDatabase.AddObjectToAsset(fa.atlasTextures[0], fa);
            }
            // Giữ atlas đã nạp sẵn khi build → chữ hiện ngay lần đầu trên kính, không giật
            var faSo = new SerializedObject(fa);
            var clearProp = faSo.FindProperty("m_ClearDynamicDataOnBuild");
            if (clearProp != null) { clearProp.boolValue = false; faSo.ApplyModifiedPropertiesWithoutUndo(); }
            fa.TryAddCharacters("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;!?()/-+•·\"'%" +
                                "àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ" +
                                "ÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ", out _);
            EditorUtility.SetDirty(fa);
            AssetDatabase.SaveAssets();
            return fa;
        }

        [MenuItem("P-Ino/Debug/Check Vietnamese font")]
        static void CheckFont()
        {
            var fa = AssetDatabase.LoadAssetAtPath<TMP_FontAsset>(FontAssetPath);
            const string sample = "giữa hai núm vú Bạn đã làm đúng ngực";
            var missing = new System.Text.StringBuilder();
            foreach (var ch in sample)
                if (!fa.HasCharacter(ch, false, true)) missing.Append($"{ch}(U+{(int)ch:X4}) ");
            Debug.Log($"[P-Ino] Font {fa.name}: atlasMode={fa.atlasPopulationMode}, source={(fa.sourceFontFile ? fa.sourceFontFile.name : "NULL")}, missing: {(missing.Length == 0 ? "none" : missing.ToString())}");
        }

        static void EnsureEventSystem()
        {
            var es = Object.FindFirstObjectByType<EventSystem>();
            if (!es)
            {
                var go = new GameObject("EventSystem", typeof(EventSystem), typeof(XRUIInputModule));
                Undo.RegisterCreatedObjectUndo(go, "Create EventSystem");
                return;
            }
            // Chỉ giữ đúng một XRUIInputModule, bật và nhận input XR
            foreach (var m in es.GetComponents<BaseInputModule>())
                if (!(m is XRUIInputModule)) Undo.DestroyObjectImmediate(m);
            var xr = es.GetComponent<XRUIInputModule>() ?? Undo.AddComponent<XRUIInputModule>(es.gameObject);
            Undo.RecordObject(xr, "Enable XR UI");
            xr.enabled = true;
            xr.enableXRInput = true;
            foreach (var other in Object.FindObjectsByType<EventSystem>(FindObjectsSortMode.None))
                if (other != es) Undo.DestroyObjectImmediate(other.gameObject);
        }

        // ---------- Dựng khối UI ----------
        static void Ref(SerializedObject so, string field, Object value) => so.FindProperty(field).objectReferenceValue = value;

        static void Stretch(RectTransform rt) { rt.anchorMin = Vector2.zero; rt.anchorMax = Vector2.one; rt.offsetMin = rt.offsetMax = Vector2.zero; }

        static RectTransform Rect(string name, Transform parent, Vector2 aMin, Vector2 aMax, Vector2 oMin, Vector2 oMax, params System.Type[] comps)
        {
            var types = new List<System.Type> { typeof(RectTransform) }; types.AddRange(comps);
            var go = new GameObject(name, types.ToArray());
            var rt = (RectTransform)go.transform;
            rt.SetParent(parent, false);
            rt.anchorMin = aMin; rt.anchorMax = aMax; rt.offsetMin = oMin; rt.offsetMax = oMax;
            return rt;
        }

        static Image Rounded(string name, Transform parent, Sprite rounded, Color color, Vector2 aMin, Vector2 aMax, Vector2 oMin, Vector2 oMax)
        {
            var img = Rect(name, parent, aMin, aMax, oMin, oMax, typeof(Image)).GetComponent<Image>();
            img.sprite = rounded;
            img.type = UnityEngine.UI.Image.Type.Sliced;
            img.pixelsPerUnitMultiplier = 1.6f;   // bán kính bo ~30 mm
            img.color = color;
            img.raycastTarget = false;
            return img;
        }

        static Image Img(string name, Transform parent, Sprite sprite, Vector2 aMin, Vector2 aMax, Vector2 oMin, Vector2 oMax)
        {
            var img = Rect(name, parent, aMin, aMax, oMin, oMax, typeof(Image)).GetComponent<Image>();
            img.sprite = sprite;
            img.enabled = sprite;
            img.preserveAspect = true;
            img.raycastTarget = false;
            return img;
        }

        static TextMeshProUGUI Text(string name, Transform parent, TMP_FontAsset font, float size, FontStyles style,
            TextAlignmentOptions align, Color color, Vector2 aMin, Vector2 aMax, Vector2 oMin, Vector2 oMax)
        {
            var t = Rect(name, parent, aMin, aMax, oMin, oMax, typeof(TextMeshProUGUI)).GetComponent<TextMeshProUGUI>();
            t.font = font; t.fontSize = size; t.fontStyle = style; t.alignment = align; t.color = color;
            t.textWrappingMode = TextWrappingModes.Normal;
            t.richText = true; t.raycastTarget = false; t.text = "";
            return t;
        }

        static Button Button(string name, Transform parent, Sprite rounded, TMP_FontAsset font, string label, Color bg, Color fg, Vector2 oMin, Vector2 oMax)
        {
            var img = Rounded(name, parent, rounded, bg, new Vector2(0.5f, 0), new Vector2(0.5f, 0), oMin, oMax);
            img.raycastTarget = true;
            var btn = img.gameObject.AddComponent<Button>();
            var colors = btn.colors;
            colors.highlightedColor = new Color(0.92f, 0.92f, 0.92f);
            colors.pressedColor = new Color(0.75f, 0.75f, 0.75f);
            colors.disabledColor = new Color(1, 1, 1, 0.4f);
            btn.colors = colors;
            Text("Label", img.transform, font, 32, FontStyles.Bold, TextAlignmentOptions.Center, fg, Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero).text = label;
            return btn;
        }
    }
}
