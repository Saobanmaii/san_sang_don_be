// Thêm ScenarioRunner vào scene đang mở và nối với em bé + kịch bản mẫu.
using PIno.Baby;
using PIno.Scenario;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace PIno.EditorTools
{
    public static class ScenarioSetup
    {
        const string DefaultScenario = "Assets/PIno/Scenarios/choking_demo.json";

        [MenuItem("P-Ino/Setup/5. Add scenario runner")]
        public static void Add()
        {
            var runner = Object.FindFirstObjectByType<ScenarioRunner>();
            if (!runner)
            {
                var go = new GameObject("ScenarioRunner");
                Undo.RegisterCreatedObjectUndo(go, "Add ScenarioRunner");
                runner = go.AddComponent<ScenarioRunner>();
            }

            var so = new SerializedObject(runner);
            so.FindProperty("_baby").objectReferenceValue = Object.FindFirstObjectByType<BabyController>();
            so.FindProperty("_scenarioJson").objectReferenceValue = AssetDatabase.LoadAssetAtPath<TextAsset>(DefaultScenario);
            so.ApplyModifiedProperties();

            EditorSceneManager.MarkSceneDirty(runner.gameObject.scene);
            Debug.Log("[P-Ino] ScenarioRunner ready with " + DefaultScenario);
        }

        [MenuItem("P-Ino/Setup/6. Add hand recognition")]
        public static void AddHands()
        {
            var tracker = Object.FindFirstObjectByType<PIno.Hands.HandTracker>();
            GameObject go;
            if (tracker) go = tracker.gameObject;
            else
            {
                go = new GameObject("HandInput");
                Undo.RegisterCreatedObjectUndo(go, "Add HandInput");
                tracker = go.AddComponent<PIno.Hands.HandTracker>();
            }
            var rec = go.GetComponent<PIno.Hands.BabyActionRecognizer>() ?? go.AddComponent<PIno.Hands.BabyActionRecognizer>();
            var so = new SerializedObject(rec);
            so.FindProperty("_hands").objectReferenceValue = tracker;
            so.FindProperty("_baby").objectReferenceValue = Object.FindFirstObjectByType<BabyController>();
            so.ApplyModifiedProperties();
            EditorSceneManager.MarkSceneDirty(go.scene);
            Debug.Log("[P-Ino] HandInput ready");
        }
    }
}
