using System;
using System.Collections.Generic;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace PIno.UI
{
    /// <summary>
    /// Màn hướng dẫn dạng thẻ (hình + tiêu đề + 1–2 câu), bấm Tiếp/Trước/Đóng.
    /// Tự hiện lần đầu mở app; bấm nút "Hướng dẫn" để xem lại.
    /// </summary>
    public class TutorialPanel : MonoBehaviour
    {
        [Serializable]
        public class Card
        {
            public string title;
            [TextArea] public string body;
            public Sprite image;
        }

        [SerializeField] GameObject _root;
        [SerializeField] Image _image;
        [SerializeField] TMP_Text _title;
        [SerializeField] TMP_Text _body;
        [SerializeField] TMP_Text _counter;
        [SerializeField] Button _prev, _next, _close;
        [SerializeField] List<Card> _cards = new List<Card>();
        [SerializeField] bool _showOnFirstLaunch = true;

        const string SeenKey = "pino_tutorial_seen_v2";   // đổi số khi nội dung hướng dẫn đổi → hiện lại cho người đã xem bản cũ
        int _index;

        public bool IsOpen => _root && _root.activeSelf;
        public event Action Closed;

        void Awake()
        {
            if (_prev) _prev.onClick.AddListener(() => Go(_index - 1));
            if (_next) _next.onClick.AddListener(() => { if (_index >= _cards.Count - 1) Hide(); else Go(_index + 1); });
            if (_close) _close.onClick.AddListener(Hide);
        }

        void Start()
        {
            if (_showOnFirstLaunch && PlayerPrefs.GetInt(SeenKey, 0) == 0) Show();
            else if (_root) _root.SetActive(false);
        }

        public void Show()
        {
            if (!_root || _cards.Count == 0) return;
            _root.SetActive(true);
            Go(0);
        }

        public void Hide()
        {
            if (_root) _root.SetActive(false);
            PlayerPrefs.SetInt(SeenKey, 1);
            PlayerPrefs.Save();
            Closed?.Invoke();
        }

        void Go(int i)
        {
            _index = Mathf.Clamp(i, 0, _cards.Count - 1);
            var c = _cards[_index];
            if (_title) _title.text = c.title;
            if (_body) _body.text = c.body;
            if (_image)
            {
                _image.sprite = c.image;
                _image.enabled = c.image;
                _image.preserveAspect = true;
            }
            if (_counter) _counter.text = $"{_index + 1} / {_cards.Count}";
            if (_prev) _prev.interactable = _index > 0;
            var nextLabel = _next ? _next.GetComponentInChildren<TMP_Text>() : null;
            if (nextLabel) nextLabel.text = _index >= _cards.Count - 1 ? "Xong" : "Tiếp";
        }

        /// <summary>Cho editor: gán hình cho thẻ theo thứ tự.</summary>
        public void SetCards(List<Card> cards) => _cards = cards;
    }
}
