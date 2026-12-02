import React, { useMemo, useState } from 'react';
import type { GenderTheme, ShopCategory } from '../types';
import { getThemeTokens } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import {
  NO_BUY_ITEMS,
  SHOP_ESSENTIALS,
  estimateShopTotalVnd,
  type BudgetTier,
} from '../data/pregnancyData';
import { normalizeVn } from '../data/smartLookupEngine';
import { idleChip, NIGHT_TONES, pickNight } from '../utils/nightTone';

interface PregnancyShopPageProps {
  gender: GenderTheme;
  nightMode?: boolean;
  checkedIds: string[];
  onToggleChecked: (id: string) => void;
}

const BUDGET_TABS: { id: BudgetTier; label: string; hint: string }[] = [
  { id: 'saving', label: 'Tiết kiệm', hint: 'Cốt lõi đủ dùng' },
  { id: 'standard', label: 'Vừa phải', hint: 'Phổ biến nhất' },
  { id: 'full', label: 'Đầy đủ', hint: 'Cao cấp êm ái' },
];

type ShopFilterTab = 'all' | ShopCategory;

const GROUP_CHIPS: { id: ShopFilterTab; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'baby_care', label: 'Chăm bé' },
  { id: 'hospital_bag', label: 'Túi đi sinh' },
  { id: 'sleep_safety', label: 'Ngủ & Y tế' },
];

const ND100_QUERY_KEYWORDS = ['sua cong thuc', 'sua bot', 'binh sua', 'binh bu', 'num vu', 'ti gia', 'num ti', 'bot an dam'];

function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')} ₫`;
}

export const PregnancyShopPage: React.FC<PregnancyShopPageProps> = ({
  gender,
  nightMode = false,
  checkedIds,
  onToggleChecked,
}) => {
  const t = getThemeTokens(gender);
  const night = nightMode;
  const shopChipIdle = idleChip(night, { bg: '#FCFAF2', fg: '#584E5C', border: '#E7DAE4' });
  const budgetIdle = idleChip(night, { bg: '#FFFFFF', fg: '#5E5361', border: '#EDE1EA' });
  const [budget, setBudget] = useState<BudgetTier>('standard');
  const [groupFilter, setGroupFilter] = useState<ShopFilterTab>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const activeFilterCount = (groupFilter !== 'all' ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0);
  const activeGroupLabel = GROUP_CHIPS.find((c) => c.id === groupFilter)?.label;
  const activeStatusLabel =
    statusFilter === 'todo' ? 'Còn thiếu' : statusFilter === 'done' ? 'Đã mua' : null;

  const normalizedQuery = useMemo(() => normalizeVn(searchQuery), [searchQuery]);

  const isSearchingNd100 = useMemo(
    () =>
      normalizedQuery.length >= 3 &&
      ND100_QUERY_KEYWORDS.some((kw) => normalizedQuery.includes(kw)),
    [normalizedQuery]
  );

  const totalEstimate = estimateShopTotalVnd(budget);
  const remainingEstimate = useMemo(
    () =>
      SHOP_ESSENTIALS.filter((it) => !checkedIds.includes(it.id)).reduce(
        (sum, it) => sum + (it.estimatedVnd[budget] ?? 0),
        0
      ),
    [budget, checkedIds]
  );

  const filteredEssentials = useMemo(() => {
    return SHOP_ESSENTIALS.filter((item) => {
      if (groupFilter !== 'all' && item.group !== groupFilter) return false;
      const isDone = checkedIds.includes(item.id);
      if (statusFilter === 'todo' && isDone) return false;
      if (statusFilter === 'done' && !isDone) return false;
      if (!normalizedQuery) return true;
      const hay = normalizeVn(`${item.title} ${item.tip} ${item.quantity}`);
      return hay.includes(normalizedQuery);
    });
  }, [groupFilter, statusFilter, checkedIds, normalizedQuery]);

  return (
    <div className="nm-scope px-4 pt-2 pb-8 space-y-3.5">
      {/* 1. BỘ CHỌN NGÂN SÁCH + DỰ TOÁN THÔNG MINH */}
      <div className="tilted-card-wrap">
        <div className="tilted-backing tilted-backing-right" style={{ background: t.tiltedGradientB }} />
        <div className="baloom-card baloom-surface p-4 border border-[#EFE1EA] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-mali text-sm font-bold text-[#352F36]">
                Sắm đồ đón bé theo ngân sách
              </h2>
              <p className="text-[11px] baloom-subtext text-[#756A78]">
                Đã có {checkedIds.length}/{SHOP_ESSENTIALS.length} món · Còn cần {formatVnd(remainingEstimate)}
              </p>
              <p className="font-mali text-xs font-bold text-[#352F36]">
                Tổng dự toán · Khoảng {formatVnd(totalEstimate)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {BUDGET_TABS.map((b) => {
              const active = budget === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBudget(b.id)}
                  className="rounded-2xl py-2 px-2 text-center border transition-all active:scale-95"
                  style={{
                    background: active ? t.ctaGradient : budgetIdle.bg,
                    color: active ? '#FFFFFF' : budgetIdle.fg,
                    borderColor: active ? 'transparent' : budgetIdle.border,
                  }}
                >
                  <div className="font-mali text-xs font-bold">{b.label}</div>
                  <div className="text-[10px] opacity-85">{b.hint}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <details className="group baloom-card baloom-surface border-2 border-[#F5CAD9]">
        <summary className="flex cursor-pointer items-center justify-between gap-2 rounded-2xl bg-[#FFF4F7] p-3 font-mali text-xs font-bold text-[#B8375A]">
          <span>5 món KHÔNG cần mua (Tiết kiệm ~1,5 – 3,6 triệu &amp; Phòng rủi ro)</span>
          <span aria-hidden="true" className="transition-transform group-open:rotate-180">▾</span>
        </summary>
        <ul className="space-y-2 p-3">
          {NO_BUY_ITEMS.map((nb) => (
            <li key={nb.id} className="rounded-2xl p-3 bg-[#FFF4F7] border border-[#F6CEDC] space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mali text-xs font-bold text-[#B8375A]">{nb.title}</span>
                <span className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-white text-[#2E8565]">
                  {nb.saveAmount}
                </span>
              </div>
              <p className="text-xs text-[#5E444D] leading-snug">{nb.whyAvoid}</p>
            </li>
          ))}
        </ul>
      </details>

      <div className="baloom-card baloom-surface p-3 border border-[#ECE0E9] space-y-2.5">
        <div className="flex items-center gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm nhanh: tã NB, nhiệt kế, túi ngủ..."
            className="baloom-input flex-1 min-w-0 px-3 py-2 text-xs text-[#352F36]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="font-mali text-xs font-bold px-2.5 py-2 rounded-2xl bg-[#F4EDF2] text-[#6A5F6E] flex-shrink-0"
            >
              Xóa
            </button>
          )}
          <button
            type="button"
            aria-expanded={showFilters}
            onClick={() => setShowFilters((v) => !v)}
            className="font-mali text-xs font-bold px-3 py-2 rounded-2xl border flex items-center gap-1.5 flex-shrink-0 transition-all active:scale-95"
            style={{
              background: showFilters || activeFilterCount > 0 ? '#4B96BD' : shopChipIdle.bg,
              color: showFilters || activeFilterCount > 0 ? '#FFFFFF' : shopChipIdle.fg,
              borderColor: showFilters || activeFilterCount > 0 ? 'transparent' : shopChipIdle.border,
            }}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" d="M3 5h14M6 10h8M9 15h2" />
            </svg>
            <span>Lọc{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            <span aria-hidden="true" className={`text-[10px] transition-transform ${showFilters ? 'rotate-180' : ''}`}>
              ▾
            </span>
          </button>
        </div>

        {/* Thanh trạng thái gọn 1 dòng + chip bộ lọc đang bật */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] px-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[#7D7180]">
              Hiện {filteredEssentials.length}/{SHOP_ESSENTIALS.length} món thiết yếu
            </span>
            {groupFilter !== 'all' && activeGroupLabel && (
              <button
                type="button"
                onClick={() => setGroupFilter('all')}
                className="font-mali font-bold px-2 py-0.5 rounded-full bg-[#EBF6FC] text-[#357CA3] border border-[#C9E3F3] flex items-center gap-1"
              >
                <span>{activeGroupLabel}</span>
                <span aria-hidden="true">✕</span>
              </button>
            )}
            {statusFilter !== 'all' && activeStatusLabel && (
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="font-mali font-bold px-2 py-0.5 rounded-full bg-[#FFF0F6] text-[#C95A8A] border border-[#F2CEE0] flex items-center gap-1"
              >
                <span>{activeStatusLabel}</span>
                <span aria-hidden="true">✕</span>
              </button>
            )}
          </div>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setGroupFilter('all');
                setStatusFilter('all');
              }}
              className="font-mali font-bold text-[#C95A8A] underline"
            >
              Bỏ lọc
            </button>
          )}
        </div>

        {/* Khung bộ lọc chỉ bung ra khi bấm nút Lọc */}
        {showFilters && (
          <div className="pt-2.5 border-t border-[#F0E5EC] space-y-2.5 panel-fade-in">
            <div className="space-y-1.5" role="group" aria-label="Loại đồ">
              <div className="text-[11px] font-bold text-[#6E6273]">Loại đồ</div>
              <div className="grid grid-cols-2 gap-1.5">
                {GROUP_CHIPS.map((chip) => {
                  const active = groupFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setGroupFilter(chip.id)}
                      className="font-mali text-xs font-bold px-3 py-1.5 rounded-xl border text-center transition-all active:scale-95"
                      style={{
                        background: active ? '#4B96BD' : shopChipIdle.bg,
                        color: active ? '#FFFFFF' : shopChipIdle.fg,
                        borderColor: active ? 'transparent' : shopChipIdle.border,
                      }}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5" role="group" aria-label="Tình trạng">
              <div className="text-[11px] font-bold text-[#6E6273]">Tình trạng mua sắm</div>
              <div className="grid grid-cols-3 gap-1.5 text-xs">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'todo', label: 'Còn thiếu' },
                    { id: 'done', label: 'Đã mua' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    aria-pressed={statusFilter === st.id}
                    onClick={() => setStatusFilter(st.id)}
                    className={`font-mali font-bold py-1.5 px-2 rounded-xl border text-center transition-all active:scale-95 ${
                      statusFilter === st.id
                        ? 'bg-[#EB8DB5] text-white border-[#EB8DB5]'
                        : 'bg-white text-[#6C6170] border-[#E7DAE4]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-0.5">
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="font-mali text-[11.5px] font-bold px-3 py-1 rounded-full bg-[#F4EDF2] text-[#5E5361]"
              >
                Thu gọn bộ lọc ▴
              </button>
            </div>
          </div>
        )}
      </div>

      {/* THẺ GIẢI THÍCH NGAY KHI GÕ TÌM SỮA CÔNG THỨC / BÌNH BÚ (ĐIỂM CỘNG PHÁP LÝ NĐ 100!) */}
      {isSearchingNd100 && (
        <div className="rounded-2xl p-3.5 bg-[#EDF9F4] border-2 border-[#68C39F] text-xs text-[#23634B] space-y-1 panel-fade-in">
          <div className="font-mali font-bold text-[#1E7554]">
            Vì sao không hiện link mua sữa công thức / bình bú / ti giả?
          </div>
          <p className="leading-relaxed">
            Theo <strong>Nghị định 100/2014/NĐ-CP &amp; Luật Quảng cáo Điều 7</strong>, ứng dụng tuân thủ nghiêm quy định bảo vệ nuôi con bằng sữa mẹ: không quảng cáo hay gợi ý thương mại sữa thay thế sữa mẹ cho trẻ dưới 24 tháng, thức ăn bổ sung dưới 6 tháng, bình bú và vú ngậm nhân tạo. Nếu mẹ cần tư vấn dinh dưỡng y khoa riêng, hãy trao đổi trực tiếp với bác sĩ nhi/sản khoa nhé!
          </p>
        </div>
      )}

      {/* 3. DANH SÁCH ĐỒ THIẾT YẾU ĐÃ LỌC */}
      {filteredEssentials.length > 0 && (
        <div className="space-y-2.5">
          {filteredEssentials.map((item, idx) => {
            const checked = checkedIds.includes(item.id);
            const offer = item.partnerOffers?.find((o) => o.tier === budget);
            return (
              <div
                key={item.id}
                className="baloom-card baloom-surface p-3.5 border transition-colors space-y-2.5"
                style={{ borderColor: checked ? '#9ED8C1' : '#EFE2EC', opacity: checked ? 0.84 : 1 }}
              >
                <div className="flex items-start gap-3">
                  <SmartIllustration
                    src={item.image}
                    fallbackSrc={item.fallbackImage}
                    alt={item.title}
                    className="w-15 h-15 rounded-2xl object-contain bg-[#FCFAF2] p-1 border border-[#F2E6EC] flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-mali text-sm font-bold leading-snug">{item.title}</h3>
                      <button
                        type="button"
                        aria-pressed={checked}
                        onClick={() => onToggleChecked(item.id)}
                        className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full flex-shrink-0 transition-all active:scale-95"
                        style={
                          checked
                            ? { background: '#45A582', color: '#FFFFFF' }
                            : pickNight(
                                night,
                                { background: '#FFF0F6', color: '#C95A8A' },
                                { background: NIGHT_TONES.pink.bg, color: NIGHT_TONES.pink.fg },
                              )
                        }
                      >
                        {checked ? '✓ Đã có' : 'Đánh dấu đã có'}
                      </button>
                    </div>
                    <div className="text-[11px] font-bold text-[#468BB0]">{item.quantity}</div>
                    <p className="text-xs baloom-subtext text-[#675D6B] leading-snug">
                      <strong>Lưu ý chọn:</strong> {item.tip}
                    </p>
                  </div>
                </div>

                {offer && (
                  <details open={idx === 0} className="group rounded-2xl bg-[#F7FBFE] border border-[#D4E8F5]">
                    <summary className="flex cursor-pointer items-center justify-between gap-2 px-2.5 py-2 font-mali text-[11px] font-bold text-[#357CA3]">
                      <span className="group-open:hidden">Xem giá tham khảo ({offer.priceRange}) &amp; nơi bán</span>
                      <span className="hidden group-open:inline">Thu gọn giá tham khảo &amp; nơi bán</span>
                      <span aria-hidden="true" className="transition-transform group-open:rotate-180">▾</span>
                    </summary>
                    <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 pb-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mali text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EBF6FC] text-[#357CA3]">
                            {offer.partnerName}
                          </span>
                          <span className="font-mali text-xs font-bold text-[#C95A8A]">{offer.priceRange}</span>
                        </div>
                        <div className="text-xs font-semibold text-[#423A46] mt-0.5 break-words">{offer.productName}</div>
                      </div>
                      <a
                        href={offer.productUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mali text-[11px] font-bold px-3 py-1.5 rounded-full text-white flex-shrink-0 active:scale-95"
                        style={{ background: '#74B4D8' }}
                      >
                        Xem nơi bán
                      </a>
                    </div>
                  </details>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="rounded-2xl p-3 bg-[#EDF9F4] border border-[#B8E4D3] text-[11px] text-[#2B664F]">
        <strong>Tuân thủ Nghị định 100/2014:</strong> Trang sắm đồ chỉ gợi ý vật dụng chăm sóc an toàn, không kinh doanh trực tiếp và không quảng cáo sữa công thức (&lt; 24 tháng), bình bú hay ti giả.
      </div>
    </div>
  );
};
