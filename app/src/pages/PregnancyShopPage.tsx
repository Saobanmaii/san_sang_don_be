import React, { useMemo, useState } from 'react';
import type { GenderTheme, ShopCategory } from '../types';
import { getThemeTokens } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import {
  NO_BUY_ITEMS,
  SHOP_ESSENTIALS,
  type BudgetTier,
} from '../data/pregnancyData';
import { normalizeVn } from '../data/smartLookupEngine';

interface PregnancyShopPageProps {
  gender: GenderTheme;
  checkedIds: string[];
  onToggleChecked: (id: string) => void;
}

const BUDGET_TABS: { id: BudgetTier; label: string; hint: string }[] = [
  { id: 'saving', label: 'Tiết kiệm', hint: 'Cốt lõi đủ dùng' },
  { id: 'standard', label: 'Vừa phải', hint: 'Phổ biến nhất' },
  { id: 'full', label: 'Đầy đủ', hint: 'Cao cấp êm ái' },
];

type ShopFilterTab = 'all' | ShopCategory | 'no_buy';

const GROUP_CHIPS: { id: ShopFilterTab; label: string }[] = [
  { id: 'all', label: 'Tất cả đồ cần' },
  { id: 'hospital_bag', label: 'Đi sinh (Túi viện)' },
  { id: 'baby_care', label: 'Tã & Vệ sinh' },
  { id: 'sleep_safety', label: 'Ngủ & Y tế' },
  { id: 'no_buy', label: 'Không cần mua' },
];

const ND100_QUERY_KEYWORDS = ['sua cong thuc', 'sua bot', 'binh sua', 'binh bu', 'num vu', 'ti gia', 'num ti', 'bot an dam'];

function formatVnd(amount: number): string {
  if (amount <= 0) return '0đ';
  return `${Math.round(amount / 1000).toLocaleString('vi-VN')}k`;
}

export const PregnancyShopPage: React.FC<PregnancyShopPageProps> = ({
  gender,
  checkedIds,
  onToggleChecked,
}) => {
  const t = getThemeTokens(gender);
  const [budget, setBudget] = useState<BudgetTier>('standard');
  const [groupFilter, setGroupFilter] = useState<ShopFilterTab>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = useMemo(() => normalizeVn(searchQuery), [searchQuery]);

  const isSearchingNd100 = useMemo(
    () =>
      normalizedQuery.length >= 3 &&
      ND100_QUERY_KEYWORDS.some((kw) => normalizedQuery.includes(kw)),
    [normalizedQuery]
  );

  const totalEstimate = useMemo(
    () => SHOP_ESSENTIALS.reduce((sum, it) => sum + (it.estimatedVnd[budget] ?? 0), 0),
    [budget]
  );
  const remainingEstimate = useMemo(
    () =>
      SHOP_ESSENTIALS.filter((it) => !checkedIds.includes(it.id)).reduce(
        (sum, it) => sum + (it.estimatedVnd[budget] ?? 0),
        0
      ),
    [budget, checkedIds]
  );

  const filteredEssentials = useMemo(() => {
    if (groupFilter === 'no_buy') return [];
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

  const filteredNoBuy = useMemo(() => {
    if (groupFilter !== 'all' && groupFilter !== 'no_buy') return [];
    if (!normalizedQuery) return NO_BUY_ITEMS;
    return NO_BUY_ITEMS.filter((nb) =>
      normalizeVn(`${nb.title} ${nb.whyAvoid}`).includes(normalizedQuery)
    );
  }, [groupFilter, normalizedQuery]);

  return (
    <div className="px-4 pt-2 pb-8 space-y-3.5">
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
                Đã có {checkedIds.length}/{SHOP_ESSENTIALS.length} món · Còn cần ~{formatVnd(remainingEstimate)} (Tổng ~{formatVnd(totalEstimate)})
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
                    background: active ? t.ctaGradient : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#5E5361',
                    borderColor: active ? 'transparent' : '#EDE1EA',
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

      {/* 2. THANH TÌM KIẾM KHÔNG DẤU + CHIA NHÓM TIÊU CHÍ LOGIC (KHÔNG PHẢI CUỘN DÀI!) */}
      <div className="baloom-card baloom-surface p-3.5 border border-[#ECE0E9] space-y-2.5">
        <div className="flex gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm nhanh không dấu: tã nb, nhiệt kế, túi ngủ, gối lõm..."
            className="baloom-input flex-1 px-3 py-2 text-xs text-[#352F36]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="font-mali text-xs font-bold px-3 py-2 rounded-2xl bg-[#F4EDF2] text-[#6A5F6E]"
            >
              Xóa
            </button>
          )}
        </div>

        {/* Chip chia theo mục đích / thời điểm cần dùng (tự xuống dòng gọn đẹp, không bị cắt chữ trên laptop/mobile) */}
        <div className="flex flex-wrap gap-1.5">
          {GROUP_CHIPS.map((chip) => {
            const active = groupFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setGroupFilter(chip.id)}
                className="font-mali text-[11.5px] font-bold px-3 py-1.5 rounded-full border transition-all active:scale-95"
                style={{
                  background:
                    active
                      ? chip.id === 'no_buy'
                        ? '#D9385A'
                        : '#4B96BD'
                      : '#FCFAF2',
                  color: active ? '#FFFFFF' : '#584E5C',
                  borderColor: active ? 'transparent' : '#E7DAE4',
                }}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Bộ lọc phụ: Tất cả / Chưa mua / Đã có */}
        {groupFilter !== 'no_buy' && (
          <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
            <span className="text-[#7D7180] font-semibold">
              Đang hiện {filteredEssentials.length} món thiết yếu
            </span>
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'todo', label: 'Chưa mua' },
                  { id: 'done', label: 'Đã có' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  className={`font-mali font-bold px-2.5 py-0.5 rounded-full border ${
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
          {filteredEssentials.map((item) => {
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
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-mali text-sm font-bold leading-snug">{item.title}</h3>
                      <button
                        type="button"
                        onClick={() => onToggleChecked(item.id)}
                        className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full flex-shrink-0 transition-all active:scale-95"
                        style={{
                          background: checked ? '#45A582' : '#FFF0F6',
                          color: checked ? '#FFFFFF' : '#C95A8A',
                        }}
                      >
                        {checked ? '✓ Đã có' : 'Đã mua'}
                      </button>
                    </div>
                    <div className="text-[11px] font-bold text-[#468BB0]">{item.quantity}</div>
                    <p className="text-xs baloom-subtext text-[#675D6B] leading-snug">{item.tip}</p>
                  </div>
                </div>

                {offer && (
                  <div className="rounded-2xl p-2.5 bg-[#F7FBFE] border border-[#D4E8F5] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mali text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EBF6FC] text-[#357CA3]">
                          {offer.partnerName}
                        </span>
                        <span className="font-mali text-xs font-bold text-[#C95A8A]">{offer.priceRange}</span>
                      </div>
                      <div className="text-xs font-semibold text-[#423A46] mt-0.5 truncate">{offer.productName}</div>
                    </div>
                    <a
                      href={offer.productUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mali text-[11px] font-bold px-3 py-1.5 rounded-full text-white flex-shrink-0 active:scale-95"
                      style={{ background: '#74B4D8' }}
                    >
                      Xem nơi bán ↗
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 4. MỤC ĐỒ KHÔNG CẦN MUA (HIỆN KHI CHỌN CHIP "KHÔNG CẦN MUA" HOẶC "TẤT CẢ") */}
      {filteredNoBuy.length > 0 && (
        <div className="baloom-card baloom-surface p-4 border-2 border-[#F5CAD9] space-y-3">
          <div className="flex items-center gap-3">
            <SmartIllustration
              src="/images/app/baloom/item-no-buy-pillow.png"
              fallbackSrc="/images/app/lesson-ngu-an-toan.png"
              alt="Đồ không nên mua cho trẻ sơ sinh"
              className="w-16 h-16 rounded-2xl object-contain bg-[#FCFAF2] p-1 border border-[#F5D6E2] flex-shrink-0"
            />
            <div>
              <h3 className="font-mali text-sm font-bold text-[#C6385C]">
                Đồ KHÔNG cần mua (Tiết kiệm &amp; Phòng rủi ro)
              </h3>
              <p className="text-[11px] baloom-subtext text-[#6D5660]">
                Khuyến cáo an toàn từ AAP &amp; Bộ Y tế khuyên tránh dùng cho trẻ sơ sinh:
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {filteredNoBuy.map((nb) => (
              <div key={nb.id} className="rounded-2xl p-3 bg-[#FFF4F7] border border-[#F6CEDC] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mali text-xs font-bold text-[#B8375A]">{nb.title}</span>
                  <span className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-white text-[#2E8565] flex-shrink-0">
                    {nb.saveAmount}
                  </span>
                </div>
                <p className="text-xs text-[#5E444D] leading-snug">{nb.whyAvoid}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cam kết NĐ 100 gọn cuối trang */}
      <div className="rounded-2xl p-3 bg-[#EDF9F4] border border-[#B8E4D3] text-[11px] text-[#2B664F]">
        <strong>Tuân thủ NĐ 100/2014:</strong> Sữa mẹ là thức ăn tốt nhất cho trẻ sơ sinh và trẻ nhỏ. Trang sắm đồ chỉ gợi ý vật dụng chăm sóc an toàn, không kinh doanh trực tiếp và không quảng cáo sữa công thức (&lt; 24 tháng), bình bú hay núm vú giả.
      </div>
    </div>
  );
};
