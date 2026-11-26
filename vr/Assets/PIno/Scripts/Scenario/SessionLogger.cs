using System;
using System.IO;
using UnityEngine;

namespace PIno.Scenario
{
    /// <summary>
    /// Lưu kết quả mỗi lượt tập ra file JSON trong máy.
    /// Trên Quest: /sdcard/Android/data/&lt;tên gói&gt;/files/sessions/ (lấy ra bằng SideQuest → Files).
    /// Trong Editor: %USERPROFILE%/AppData/LocalLow/&lt;công ty&gt;/&lt;tên app&gt;/sessions/
    /// </summary>
    public class SessionLogger : MonoBehaviour
    {
        [SerializeField] ScenarioRunner _runner;

        public static string Folder => Path.Combine(Application.persistentDataPath, "sessions");

        void Awake()
        {
            if (!_runner) _runner = FindFirstObjectByType<ScenarioRunner>();
        }

        void OnEnable() { if (_runner) { _runner.Finished += Save; _runner.Aborted += Save; } }
        void OnDisable() { if (_runner) { _runner.Finished -= Save; _runner.Aborted -= Save; } }

        void Save(SessionResult r)
        {
            try
            {
                Directory.CreateDirectory(Folder);
                var name = $"{DateTime.Now:yyyyMMdd-HHmmss}_{r.scenarioId}_{(r.aborted ? "bodo" : r.success ? "dat" : "chuadat")}.json";
                var wrapper = new SavedSession { appVersion = Application.version, device = SystemInfo.deviceModel, result = r };
                File.WriteAllText(Path.Combine(Folder, name), JsonUtility.ToJson(wrapper, true));
                Debug.Log("[SessionLogger] Saved " + Path.Combine(Folder, name));
            }
            catch (Exception e)
            {
                Debug.LogWarning("[SessionLogger] Không lưu được kết quả: " + e.Message);
            }
        }

        [Serializable]
        class SavedSession
        {
            public string appVersion;
            public string device;
            public SessionResult result;
        }
    }
}
