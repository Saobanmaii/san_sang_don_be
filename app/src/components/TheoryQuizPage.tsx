import React, { useEffect, useMemo, useState } from 'react';
import type { GenderTheme, TheoryQuizRecord } from '../types';
import {
  getImageSafetyNote,
  getTheoryPassTarget,
  type QuizOption,
  type QuizQuestionItem,
  type TheoryLesson,
} from '../data/learningCurriculum';
import { getThemeTokens } from './BaloomIcons';
import { SmartIllustration } from './SmartIllustration';
import { idleChip, NIGHT, NIGHT_TONES, pickNight } from '../utils/nightTone';

export type QuizEntryMode = 'exam' | 'retry_wrong' | 'review_saved';

interface TheoryQuizPageProps {
  lesson: TheoryLesson;
  displayNo: string;
  topicTitle?: string;
  gender: GenderTheme;
  nightMode: boolean;
  entryMode: QuizEntryMode;
  savedRecord?: TheoryQuizRecord;
  nextLessonLabel: string | null;
  onBackToLesson: () => void;
  onGoNextLesson?: () => void;
  onSaveQuizResult: (lessonId: string, record: TheoryQuizRecord, passed: boolean) => void;
  onScrollToTop: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

/** Đảo thứ tự đáp án có hạt giống ổn định để khi "Làm lại từ đầu" không học vẹt vị trí A/B/C. */
function shuffleOptionsWithSeed(options: QuizOption[], seed: number): QuizOption[] {
  if (seed <= 0 || options.length <= 1) return options;
  const arr = [...options];
  let s = (seed * 9301 + 49297) % 233280;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export const TheoryQuizPage: React.FC<TheoryQuizPageProps> = ({
  lesson,
  displayNo,
  topicTitle,
  gender,
  nightMode,
  entryMode,
  savedRecord,
  nextLessonLabel,
  onBackToLesson,
  onGoNextLesson,
  onSaveQuizResult,
  onScrollToTop,
}) => {
  const t = getThemeTokens(gender);
  const night = nightMode;
  const allQuestions = lesson.quizzes;
  const passTarget = getTheoryPassTarget(allQuestions.length);

  // Chế độ chạy hiện tại: 'full' (toàn bộ đề) hoặc 'retry_wrong' (chỉ các câu sai)
  const initialWrongSubset = useMemo(() => {
    if (entryMode !== 'retry_wrong' || !savedRecord?.wrongQuestionIds.length) return null;
    const set = new Set(savedRecord.wrongQuestionIds);
    const filtered = allQuestions.filter((q) => set.has(q.id));
    return filtered.length > 0 ? filtered : null;
  }, [allQuestions, entryMode, savedRecord]);

  const [runKind, setRunKind] = useState<'full' | 'retry_wrong'>(
    initialWrongSubset ? 'retry_wrong' : 'exam' === entryMode ? 'full' : 'full',
  );
  const [phase, setPhase] = useState<'taking' | 'summary'>(
    entryMode === 'review_saved' && savedRecord ? 'summary' : 'taking',
  );
  const [subsetIds, setSubsetIds] = useState<string[] | null>(
    initialWrongSubset ? initialWrongSubset.map((q) => q.id) : null,
  );
  const [shuffleSeed, setShuffleSeed] = useState<number>(savedRecord && savedRecord.attempts > 0 && entryMode === 'exam' ? savedRecord.attempts : 0);
  const [currentIndex, setCurrentIndex] = useState(0);
  // Lưu đáp án đã chọn trong lượt hiện tại: questionId -> label đáp án (dùng label để vẫn đúng khi đảo vị trí)
  const [chosenByQId, setChosenByQId] = useState<Record<string, string>>(() =>
    entryMode === 'review_saved' && savedRecord?.lastChosenLabels
      ? { ...savedRecord.lastChosenLabels }
      : {},
  );
  const [reviewFilter, setReviewFilter] = useState<'wrong' | 'all'>('wrong');

  useEffect(() => {
    onScrollToTop();
  }, [phase, currentIndex, onScrollToTop]);

  const activeQuestions: QuizQuestionItem[] = useMemo(() => {
    const base = subsetIds
      ? allQuestions.filter((q) => subsetIds.includes(q.id))
      : allQuestions;
    return base.map((q, idx) => ({
      ...q,
      options: shuffleOptionsWithSeed(q.options, shuffleSeed === 0 ? 0 : shuffleSeed * 31 + idx + 1),
    }));
  }, [allQuestions, subsetIds, shuffleSeed]);

  const currentQ = activeQuestions[currentIndex] ?? activeQuestions[0];
  const answeredCount = activeQuestions.filter((q) => chosenByQId[q.id] !== undefined).length;
  const progressPct =
    activeQuestions.length > 0 ? Math.round((answeredCount / activeQuestions.length) * 100) : 0;

  const handlePickOption = (q: QuizQuestionItem, opt: QuizOption) => {
    if (chosenByQId[q.id] !== undefined) return;
    setChosenByQId((prev) => ({ ...prev, [q.id]: opt.label }));
  };

  /** Bắt đầu làm lại toàn bộ đề từ câu 1 (tăng seed để đảo vị trí đáp án chống học vẹt) */
  const handleStartFreshFullExam = (shouldShuffle = true) => {
    setRunKind('full');
    setSubsetIds(null);
    setShuffleSeed((s) => (shouldShuffle ? s + 1 : 0));
    setChosenByQId({});
    setCurrentIndex(0);
    setPhase('taking');
  };

  /** Bắt đầu lượt ôn riêng danh sách các câu vừa sai */
  const handleStartRetryWrong = (wrongIds: string[]) => {
    if (wrongIds.length === 0) return;
    setRunKind('retry_wrong');
    setSubsetIds(wrongIds);
    setShuffleSeed((s) => s + 1);
    setChosenByQId({});
    setCurrentIndex(0);
    setPhase('taking');
  };

  /** Chấm điểm & lưu kết quả vào hồ sơ máy */
  const handleFinishAttempt = () => {
    const wrongInRun: string[] = [];
    let correctInRun = 0;
    activeQuestions.forEach((q) => {
      const pickedLabel = chosenByQId[q.id];
      const matched = q.options.find((o) => o.label === pickedLabel);
      if (matched?.isCorrect) {
        correctInRun += 1;
      } else {
        wrongInRun.push(q.id);
      }
    });

    const prevChosen = savedRecord?.lastChosenLabels ?? {};
    const mergedChosen: Record<string, string> = { ...prevChosen, ...chosenByQId };

    if (runKind === 'full') {
      const nextBest = Math.max(savedRecord?.bestScore ?? 0, correctInRun);
      const passed = nextBest >= passTarget;
      const nextRecord: TheoryQuizRecord = {
        bestScore: nextBest,
        total: allQuestions.length,
        lastScore: correctInRun,
        attempts: (savedRecord?.attempts ?? 0) + 1,
        wrongQuestionIds: wrongInRun,
        lastChosenLabels: mergedChosen,
        updatedAt: new Date().toISOString(),
      };
      onSaveQuizResult(lesson.id, nextRecord, passed);
      setReviewFilter(wrongInRun.length > 0 ? 'wrong' : 'all');
      setPhase('summary');
      return;
    }

    // Chế độ ôn riêng câu sai: cập nhật lại danh sách câu còn sai sau khi sửa
    const prevWrong = new Set(savedRecord?.wrongQuestionIds ?? []);
    activeQuestions.forEach((q) => {
      const pickedLabel = chosenByQId[q.id];
      const matched = q.options.find((o) => o.label === pickedLabel);
      if (matched?.isCorrect) prevWrong.delete(q.id);
      else prevWrong.add(q.id);
    });
    const remainingWrong = allQuestions.filter((q) => prevWrong.has(q.id)).map((q) => q.id);
    const totalCorrectNow = allQuestions.length - remainingWrong.length;
    const nextBest = Math.max(savedRecord?.bestScore ?? 0, totalCorrectNow);
    const passed = nextBest >= passTarget;

    const nextRecord: TheoryQuizRecord = {
      bestScore: nextBest,
      total: allQuestions.length,
      lastScore: savedRecord?.lastScore ?? totalCorrectNow,
      attempts: (savedRecord?.attempts ?? 0) + 1,
      wrongQuestionIds: remainingWrong,
      lastChosenLabels: mergedChosen,
      updatedAt: new Date().toISOString(),
    };
    onSaveQuizResult(lesson.id, nextRecord, passed);
    setReviewFilter(wrongInRun.length > 0 ? 'wrong' : 'all');
    setPhase('summary');
  };

  const renderSafetyNote = (src?: string) => {
    const note = getImageSafetyNote(src);
    if (!note) return null;
    return (
      <p className="rounded-xl px-2.5 py-1.5 bg-[#FFF8E6] border border-[#F0D79A] text-[11px] font-semibold text-[#7A5200] leading-snug">
        ⚠ {note}
      </p>
    );
  };

  // ==================== MÀN 1: ĐANG LÀM BÀI KIỂM TRA (1 CÂU / MÀN HÌNH) ====================
  if (phase === 'taking' && currentQ) {
    const pickedLabel = chosenByQId[currentQ.id];
    const hasAnswered = pickedLabel !== undefined;
    const pickedOpt = currentQ.options.find((o) => o.label === pickedLabel);
    const isLastQuestion = currentIndex === activeQuestions.length - 1;

    const optIdle = idleChip(night, { bg: '#FFFFFF', fg: '#3A313D', border: '#E8DCE5' });

    return (
      <div className="space-y-3.5 detail-enter">
        {/* Thanh đầu phòng kiểm tra */}
        <div className="baloom-card baloom-surface p-3.5 border border-[#EFE1EA] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBackToLesson}
              className="font-mali min-h-10 text-xs font-bold px-3 py-1.5 rounded-full bg-[#F4EDF2] text-[#4C4250] border border-[#E4D6E0] flex items-center gap-1.5 active:scale-95 transition-transform"
            >
              <span aria-hidden="true">←</span>
              <span>Về Bài {displayNo}</span>
            </button>

            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              {runKind === 'retry_wrong' && (
                <span className="font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF0F3] text-[#C62849] border border-[#F2BAC8]">
                  Ôn riêng câu sai
                </span>
              )}
              <span className="font-mali text-xs font-bold px-3 py-1 rounded-full bg-[#FFF0F6] text-[#C95A8A] border border-[#F2C8DC]">
                Câu {currentIndex + 1}/{activeQuestions.length}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-mali font-bold text-[#352F36] truncate">{lesson.title}</span>
              <span className="font-semibold text-[#7A6F7D] flex-shrink-0">{progressPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-[#F3E9F0] overflow-hidden">
              <div
                className="h-full rounded-full transition-[width] duration-300 ease-out"
                style={{ width: `${Math.max(8, progressPct)}%`, background: t.ctaGradient }}
              />
            </div>
          </div>

          {/* Dải nút nhảy nhanh giữa các câu trong đề */}
          <div className="flex items-center gap-1.5 flex-wrap pt-0.5" role="navigation" aria-label="Danh sách câu hỏi">
            {activeQuestions.map((q, idx) => {
              const ansLabel = chosenByQId[q.id];
              const ansOpt = ansLabel !== undefined ? q.options.find((o) => o.label === ansLabel) : undefined;
              const isCurrent = idx === currentIndex;
              const dotStyle = ansOpt
                ? ansOpt.isCorrect
                  ? { background: '#247A59', color: '#FFFFFF', borderColor: '#247A59' }
                  : { background: '#D9385A', color: '#FFFFFF', borderColor: '#D9385A' }
                : isCurrent
                  ? { background: '#C95A8A', color: '#FFFFFF', borderColor: '#C95A8A' }
                  : pickNight(
                      night,
                      { background: '#F8F5F8', color: '#6E6372', borderColor: '#E5D8E2' },
                      { background: NIGHT.raised, color: NIGHT.muted, borderColor: NIGHT_TONES.neutral.border },
                    );
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Câu ${idx + 1}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`font-mali w-7 h-7 rounded-full text-[11px] font-bold border transition-transform ${
                    isCurrent ? 'scale-110 shadow-xs' : 'active:scale-95'
                  }`}
                  style={dotStyle}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Thẻ câu hỏi chính */}
        <div
          key={`${currentQ.id}-${shuffleSeed}`}
          className="baloom-card baloom-surface p-4 border-2 border-[#EEDCE8] space-y-3.5 sos-swap"
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#EBF6FC] text-[#357CA3] border border-[#C6E2F3]">
              {currentQ.kindTag ?? 'Kiểm tra kiến thức'}
            </span>
            {topicTitle && (
              <span className="text-[10.5px] font-semibold text-[#857A88] truncate">{topicTitle}</span>
            )}
          </div>

          {currentQ.image && (
            <figure className="space-y-1.5">
              <div className="illus-frame rounded-2xl bg-[#FCFAF2] border border-[#F0E4EC] px-3 py-2 flex justify-center">
                <SmartIllustration
                  src={currentQ.image}
                  fallbackSrc={currentQ.imageFallback}
                  alt={currentQ.imageCaption ?? currentQ.question}
                  priority
                  className="w-full max-w-[310px] h-44 object-contain"
                />
              </div>
              {currentQ.imageCaption && (
                <figcaption className="text-[11px] text-[#756A78] leading-snug text-center">
                  {currentQ.imageCaption}
                </figcaption>
              )}
              {renderSafetyNote(currentQ.image)}
            </figure>
          )}

          <h2 className="font-mali text-sm sm:text-[15px] font-bold text-[#352F36] leading-snug">
            {currentQ.question}
          </h2>

          {/* Các phương án lựa chọn */}
          <div className="space-y-2">
            {currentQ.options.map((opt, idx) => {
              const isPicked = pickedLabel === opt.label;
              const letter = OPTION_LETTERS[idx] ?? String(idx + 1);

              let boxStyle: React.CSSProperties = {
                background: optIdle.bg,
                color: optIdle.fg,
                borderColor: optIdle.border,
              };
              let badgeStyle: React.CSSProperties = pickNight(
                night,
                { background: '#F4EDF2', color: '#5E5361' },
                { background: '#323E5A', color: '#EDF1FA' },
              );

              if (hasAnswered) {
                if (opt.isCorrect) {
                  const p = pickNight(
                    night,
                    { bg: '#EAF8F1', border: '#2E9B73', fg: '#1E6B50' },
                    { bg: NIGHT_TONES.green.bg, border: '#3EA37D', fg: NIGHT_TONES.green.fg },
                  );
                  boxStyle = { background: p.bg, color: p.fg, borderColor: p.border };
                  badgeStyle = { background: '#247A59', color: '#FFFFFF' };
                } else if (isPicked) {
                  const p = pickNight(
                    night,
                    { bg: '#FFF0F3', border: '#E85B78', fg: '#8E3A52' },
                    { bg: NIGHT_TONES.red.bg, border: '#E85B78', fg: NIGHT_TONES.red.fg },
                  );
                  boxStyle = { background: p.bg, color: p.fg, borderColor: p.border };
                  badgeStyle = { background: '#D9385A', color: '#FFFFFF' };
                } else {
                  boxStyle = {
                    ...boxStyle,
                    opacity: 0.62,
                  };
                }
              }

              return (
                <button
                  key={opt.label}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handlePickOption(currentQ, opt)}
                  className="w-full min-h-12 rounded-2xl p-3 border-2 text-left flex items-start gap-2.5 transition-[background-color,border-color,transform,opacity] duration-200 active:scale-[0.99] disabled:cursor-default"
                  style={boxStyle}
                >
                  <span
                    className="font-mali w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={badgeStyle}
                  >
                    {hasAnswered ? (opt.isCorrect ? '✓' : isPicked ? '✕' : letter) : letter}
                  </span>
                  <span className="text-xs font-semibold leading-relaxed min-w-0 flex-1">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Khung giải thích mở mượt ngay sau khi chọn */}
          {hasAnswered && pickedOpt && (
            <div className="reveal-rows">
              <div
                className="rounded-2xl p-3 border space-y-1"
                style={
                  pickedOpt.isCorrect
                    ? pickNight(
                        night,
                        { background: '#EDF9F4', borderColor: '#9ADBC0', color: '#1E6B50' },
                        { background: NIGHT_TONES.green.bg, borderColor: NIGHT_TONES.green.border, color: NIGHT_TONES.green.fg },
                      )
                    : pickNight(
                        night,
                        { background: '#FFF1F4', borderColor: '#F0A4B8', color: '#8E3A52' },
                        { background: NIGHT_TONES.red.bg, borderColor: NIGHT_TONES.red.border, color: NIGHT_TONES.red.fg },
                      )
                }
              >
                <div className="font-mali text-xs font-bold">
                  {pickedOpt.isCorrect ? '✓ Chính xác!' : '✕ Chưa đúng — Ghi nhớ ngay:'}
                </div>
                <p className="text-xs leading-relaxed font-semibold">{pickedOpt.explain}</p>
                {!pickedOpt.isCorrect && (
                  <p className="text-xs leading-relaxed pt-1 border-t border-[#F2C6D2]">
                    <strong>Đáp án đúng:</strong>{' '}
                    {currentQ.options.find((o) => o.isCorrect)?.explain}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Điều hướng Câu trước / Câu tiếp / Chấm điểm */}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="font-mali min-h-11 px-3.5 py-2.5 rounded-full text-xs font-bold bg-[#F4EDF2] text-[#5E5361] border border-[#E4D6E0] disabled:opacity-40 active:scale-95 transition-transform"
            >
              ← Câu trước
            </button>

            {!isLastQuestion ? (
              <button
                type="button"
                disabled={!hasAnswered}
                onClick={() => setCurrentIndex((i) => Math.min(activeQuestions.length - 1, i + 1))}
                className="font-mali flex-1 min-h-11 py-2.5 px-4 rounded-full text-xs font-bold text-white shadow-xs disabled:opacity-45 active:scale-[0.98] transition-transform"
                style={{ background: t.ctaGradient }}
              >
                {hasAnswered
                  ? `Câu tiếp theo (${currentIndex + 2}/${activeQuestions.length}) →`
                  : 'Chọn 1 đáp án để tiếp tục'}
              </button>
            ) : (
              <button
                type="button"
                disabled={answeredCount < activeQuestions.length}
                onClick={handleFinishAttempt}
                className="font-mali flex-1 min-h-11 py-2.5 px-4 rounded-full text-xs font-bold text-white shadow-sm disabled:opacity-45 active:scale-[0.98] transition-transform"
                style={{ background: 'linear-gradient(90deg, #247A59 0%, #3EA37D 100%)' }}
              >
                {answeredCount < activeQuestions.length
                  ? `Còn ${activeQuestions.length - answeredCount} câu chưa chọn`
                  : 'Nộp bài & Xem kết quả →'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== MÀN 2: TỔNG KẾT ĐIỂM & XEM CHI TIẾT LỖI SAI ====================
  const reviewedQuestions =
    entryMode === 'review_saved' && Object.keys(chosenByQId).length > 0 && subsetIds === null
      ? allQuestions
      : activeQuestions;

  const reviewItems = reviewedQuestions.map((q) => {
    const originalIdx = allQuestions.findIndex((orig) => orig.id === q.id);
    const chosenLabel = chosenByQId[q.id] ?? savedRecord?.lastChosenLabels?.[q.id];
    const chosenOpt = q.options.find((o) => o.label === chosenLabel);
    const correctOpt = q.options.find((o) => o.isCorrect) ?? q.options[0];
    const isCorrect = Boolean(chosenOpt?.isCorrect);
    return {
      question: q,
      questionNumber: originalIdx >= 0 ? originalIdx + 1 : 1,
      chosenOpt,
      correctOpt,
      isCorrect,
    };
  });

  const wrongItems = reviewItems.filter((it) => !it.isCorrect);
  const correctCount = reviewItems.length - wrongItems.length;
  const scorePct = reviewItems.length > 0 ? Math.round((correctCount / reviewItems.length) * 100) : 0;
  const fullPassed =
    runKind === 'full'
      ? correctCount >= passTarget
      : (savedRecord?.bestScore ?? 0) >= passTarget || wrongItems.length === 0;

  const visibleReviewItems =
    reviewFilter === 'wrong' && wrongItems.length > 0 ? wrongItems : reviewItems;

  return (
    <div className="space-y-3.5 detail-enter">
      {/* Thẻ Tổng kết điểm số */}
      <div className="baloom-card baloom-surface p-4 border-2 border-[#EEDCE8] space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToLesson}
            className="font-mali min-h-10 text-xs font-bold px-3 py-1.5 rounded-full bg-[#F4EDF2] text-[#4C4250] border border-[#E4D6E0] flex items-center gap-1.5 active:scale-95 transition-transform"
          >
            <span aria-hidden="true">←</span>
            <span>Về Bài {displayNo}</span>
          </button>

          <span className="font-mali text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-[#EBF6FC] text-[#357CA3] border border-[#C6E2F3]">
            Chuẩn đạt: ≥ {passTarget}/{allQuestions.length} câu
          </span>
        </div>

        <div
          className="rounded-2xl p-4 border-2 flex items-center gap-3.5"
          style={
            wrongItems.length === 0 || (runKind === 'full' && correctCount >= passTarget)
              ? pickNight(
                  night,
                  { background: '#EDF9F4', borderColor: '#68C39F' },
                  { background: NIGHT_TONES.green.bg, borderColor: '#3EA37D' },
                )
              : pickNight(
                  night,
                  { background: '#FFF4F7', borderColor: '#F2BAC9' },
                  { background: NIGHT_TONES.pink.bg, borderColor: NIGHT_TONES.pink.border },
                )
          }
        >
          <div
            className="w-16 h-16 rounded-full flex flex-col items-center justify-center flex-shrink-0 font-mali font-bold text-white shadow-sm check-circle-pop"
            style={{
              background:
                wrongItems.length === 0 || (runKind === 'full' && correctCount >= passTarget)
                  ? 'linear-gradient(135deg, #247A59 0%, #3EA37D 100%)'
                  : 'linear-gradient(135deg, #D9385A 0%, #EB8DB5 100%)',
            }}
          >
            <span className="text-base leading-none">
              {correctCount}/{reviewItems.length}
            </span>
            <span className="text-[10px] opacity-90 mt-0.5">{scorePct}%</span>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="font-mali text-sm font-bold text-[#352F36] leading-snug">
              {runKind === 'retry_wrong'
                ? wrongItems.length === 0
                  ? 'Đã sửa đúng toàn bộ câu từng nhầm!'
                  : `Đã sửa được ${correctCount}/${reviewItems.length} câu — còn ${wrongItems.length} câu cần nhớ`
                : correctCount >= passTarget
                  ? `Đạt chuẩn Bài ${displayNo}! (${correctCount}/${reviewItems.length} câu đúng)`
                  : `Chưa đạt chuẩn (${correctCount}/${reviewItems.length} câu đúng)`}
            </h2>
            <p className="text-xs text-[#5E5361] baloom-subtext leading-snug">
              {wrongItems.length === 0
                ? 'Bạn đã nắm vững toàn bộ kiến thức trọng tâm của bài học này.'
                : `Có ${wrongItems.length} câu chưa chính xác. Bạn hãy xem lời giải bên dưới rồi bấm "Ôn lại riêng câu sai" nhé!`}
            </p>
          </div>
        </div>

        {/* Các nút luyện tập lại */}
        <div className="space-y-2">
          {wrongItems.length > 0 && (
            <button
              type="button"
              onClick={() => handleStartRetryWrong(wrongItems.map((it) => it.question.id))}
              className="font-mali w-full min-h-11 py-2.5 px-4 rounded-full text-xs font-bold text-white shadow-xs active:scale-[0.98] transition-transform"
              style={{ background: 'linear-gradient(90deg, #D9385A 0%, #EB8DB5 100%)' }}
            >
              Ôn lại riêng {wrongItems.length} câu vừa sai →
            </button>
          )}

          <button
            type="button"
            onClick={() => handleStartFreshFullExam(true)}
            className="font-mali w-full min-h-11 py-2.5 px-4 rounded-full text-xs font-bold bg-[#EBF6FC] text-[#357CA3] border-2 border-[#B9DDF2] active:scale-[0.98] transition-transform"
          >
            ↻ Làm lại từ đầu ({allQuestions.length} câu · Đảo vị trí đáp án)
          </button>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={onBackToLesson}
              className="font-mali min-h-10 py-2 px-3 rounded-full text-xs font-bold bg-[#F4EDF2] text-[#4C4250] border border-[#E4D6E0] active:scale-95 transition-transform"
            >
              ← Đọc lại lý thuyết
            </button>
            {fullPassed && nextLessonLabel && onGoNextLesson ? (
              <button
                type="button"
                onClick={onGoNextLesson}
                className="font-mali min-h-10 py-2 px-3 rounded-full text-xs font-bold text-white active:scale-95 transition-transform"
                style={{ background: t.ctaGradient }}
              >
                {nextLessonLabel} →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleStartFreshFullExam(false)}
                className="font-mali min-h-10 py-2 px-3 rounded-full text-xs font-bold bg-[#FFF0F6] text-[#C95A8A] border border-[#F2C8DC] active:scale-95 transition-transform"
              >
                Thi lại đề gốc
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Khu vực Xem lại lỗi sai & Giải thích chi tiết */}
      <div className="baloom-card baloom-surface p-4 border border-[#EFE1EA] space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-mali text-sm font-bold text-[#352F36]">
            Xem lại đáp án &amp; giải thích
          </h3>
          <div className="flex items-center gap-1.5">
            {wrongItems.length > 0 && (
              <button
                type="button"
                onClick={() => setReviewFilter('wrong')}
                className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full border transition-colors"
                style={
                  reviewFilter === 'wrong'
                    ? { background: '#D9385A', color: '#FFFFFF', borderColor: '#D9385A' }
                    : idleChip(night, { bg: '#FFF0F3', fg: '#C62849', border: '#F2BAC8' })
                }
              >
                Câu sai ({wrongItems.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => setReviewFilter('all')}
              className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full border transition-colors"
              style={
                reviewFilter === 'all' || wrongItems.length === 0
                  ? { background: '#357CA3', color: '#FFFFFF', borderColor: '#357CA3' }
                  : idleChip(night, { bg: '#F2F9FD', fg: '#357CA3', border: '#CBE4F4' })
              }
            >
              Tất cả ({reviewItems.length})
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {visibleReviewItems.map((item) => {
            const { question: q, questionNumber, chosenOpt, correctOpt, isCorrect } = item;
            return (
              <div
                key={q.id}
                className="rounded-2xl p-3.5 border space-y-2.5"
                style={
                  isCorrect
                    ? pickNight(
                        night,
                        { background: '#F6FCF9', borderColor: '#B8E4D3' },
                        { background: NIGHT.raised, borderColor: NIGHT_TONES.green.border },
                      )
                    : pickNight(
                        night,
                        { background: '#FFF7F9', borderColor: '#F2BAC9' },
                        { background: NIGHT.raised, borderColor: NIGHT_TONES.red.border },
                      )
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mali text-[11px] font-bold text-[#357CA3]">
                    Câu {questionNumber}/{allQuestions.length}
                    {q.kindTag ? ` · ${q.kindTag}` : ''}
                  </span>
                  <span
                    className={`font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full ${
                      isCorrect
                        ? 'bg-[#247A59] text-white'
                        : 'bg-[#D9385A] text-white'
                    }`}
                  >
                    {isCorrect ? '✓ Đúng' : '✕ Sai'}
                  </span>
                </div>

                {q.image && (
                  <div className="illus-frame rounded-xl bg-[#FCFAF2] border border-[#F0E4EC] p-2 flex justify-center">
                    <SmartIllustration
                      src={q.image}
                      fallbackSrc={q.imageFallback}
                      alt={q.question}
                      className="w-full max-w-[240px] h-32 object-contain"
                    />
                  </div>
                )}

                <p className="font-mali text-xs font-bold text-[#352F36] leading-snug">
                  {q.question}
                </p>

                {!isCorrect && (
                  <div className="rounded-xl p-2.5 bg-[#FFF0F3] border border-[#F2BAC8] text-xs space-y-1">
                    <div className="font-mali font-bold text-[#C62849]">
                      ✕ Bạn đã chọn: {chosenOpt ? chosenOpt.label : '(Chưa chọn đáp án)'}
                    </div>
                    {chosenOpt && (
                      <p className="text-[#6D3545] leading-snug">{chosenOpt.explain}</p>
                    )}
                  </div>
                )}

                <div className="rounded-xl p-2.5 bg-[#EAF8F1] border border-[#9ADBC0] text-xs space-y-1">
                  <div className="font-mali font-bold text-[#1E6B50]">
                    ✓ Đáp án đúng: {correctOpt.label}
                  </div>
                  <p className="text-[#23634B] leading-snug">{correctOpt.explain}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
