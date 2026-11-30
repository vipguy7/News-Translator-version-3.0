import React, { useState } from 'react';
import {
  Copy,
  Newspaper,
  LayoutGrid,
  Sparkles,
  Bookmark,
  Link as LinkIcon,
  Check,
  TrendingUp,
  Tag,
  BarChart3,
  Info,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { GroundingChunk, SEOData, ReportStatistic, ReportChartData } from '../types';
import { UI_STRINGS_MY } from '../constants';

const COLORS = ['#2563eb', '#059669', '#4f46e5', '#d97706', '#dc2626', '#7c3aed', '#0d9488'];

interface ScriptDisplayProps {
  script: string | null;
  sources?: GroundingChunk[] | null;
  seoData?: SEOData[] | SEOData | null;
  category?: string | null;
  wasServedFromCache?: boolean;
  statistics?: ReportStatistic[] | null;
  chartData?: ReportChartData[] | null;
  chartTitle?: string | null;
  chartType?: string | null;
}

const ScriptDisplay: React.FC<ScriptDisplayProps> = ({
  script,
  sources,
  seoData,
  category,
  wasServedFromCache = false,
  statistics = null,
  chartData = null,
  chartTitle = null,
  chartType = null,
}) => {
  const [activeLayout, setActiveLayout] = useState<'newspaper' | 'bento'>('newspaper');
  const [copied, setCopied] = useState<boolean>(false);

  if (!script) {
    return (
      <div className="p-8 bg-stone-50 rounded-2xl border border-stone-200 text-center text-stone-500 font-sans text-sm">
        {UI_STRINGS_MY.NO_SCRIPT_YET}
      </div>
    );
  }

  const singleSeoData: SEOData | null = seoData
    ? ((Array.isArray(seoData) ? seoData[0] : seoData) as SEOData)
    : null;

  const scriptParts = script.split(/\n\n---\n/);
  const mainScriptContent = scriptParts[0];
  const additionalInfo = scriptParts.length > 1 ? scriptParts[1] : null;

  const paragraphs = mainScriptContent
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const cleanParagraphText = (text: string) => {
    return text
      .replace(
        /^(နိဒါန်း|အဓိက အကြောင်းအရာ|နိဂုံး|နိဂုံးနှင့် တိုက်တွန်းချက်|သတင်းခေါင်းစဉ်|နိဒါန်း \(Opening Hook\)|အဓိက အကြောင်းအရာ \(Narration Body\)|နိဂုံး \(Conclusion & Call-to-Action\)|Lead:|Body:|Conclusion:)\s*:\s*/i,
        ''
      )
      .trim();
  };

  const getSectionHeader = (originalText: string, index: number, total: number) => {
    const lower = originalText.toLowerCase();

    if (lower.startsWith('နိဒါန်း') || lower.startsWith('lead') || lower.startsWith('intro')) {
      return 'နိဒါန်း (Lead Hook)';
    }
    if (
      lower.startsWith('နိဂုံး') ||
      lower.startsWith('conclusion') ||
      lower.startsWith('outro') ||
      lower.startsWith('call-to-action')
    ) {
      return 'နိဂုံးနှင့် တိုက်တွန်းချက် (Closing Summary)';
    }
    if (lower.startsWith('အဓိက') || lower.startsWith('body') || lower.startsWith('narration')) {
      return 'အဓိကသတင်းအချက်အလက် (Core Highlights)';
    }

    if (index === 0) return 'နိဒါန်း (Lead Hook)';
    if (index === total - 1 && total > 1) return 'နိဂုံးနှင့် နိဂုံးချုပ် (Concluding Take)';
    return `သတင်းအချက်အလက် အပိုင်း (${index + 1})`;
  };

  const handleCopy = () => {
    const stripFormat = (text: string) => {
      return text
        .replace(/^#+\s+/gm, '')
        .replace(/\*\*/g, '')
        .replace(/\*/g, '')
        .replace(
          /^(နိဒါန်း|အဓိက အကြောင်းအရာ|နိဂုံး|နိဂုံးနှင့် တိုက်တွန်းချက်|သတင်းခေါင်းစဉ်|နိဒါန်း \(Opening Hook\)|အဓိက အကြောင်းအရာ \(Narration Body\)|နိဂုံး \(Conclusion & Call-to-Action\)):/gm,
          ''
        )
        .trim();
    };

    let textToCopy = singleSeoData ? `${singleSeoData.optimizedTitle}\n\n` : '';
    textToCopy += stripFormat(mainScriptContent || '');

    if (additionalInfo) {
      textToCopy += `\n\n---\n${stripFormat(additionalInfo)}`;
    }

    if (singleSeoData) {
      textToCopy += `\n\n${UI_STRINGS_MY.SEO_TITLE_LABEL} ${singleSeoData.optimizedTitle}`;
      textToCopy += `\n${UI_STRINGS_MY.SEO_META_DESCRIPTION_LABEL} ${singleSeoData.metaDescription}`;
      textToCopy += `\n${UI_STRINGS_MY.SEO_HASHTAGS_LABEL} ${singleSeoData.hashtags
        .map((t) => `#${t.replace(/^#/, '')}`)
        .join(' ')}`;
    }

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-200 pb-4 gap-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-stone-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-700 shrink-0" />
            <span>{UI_STRINGS_MY.GENERATED_SCRIPT_HEADING}</span>
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600 font-sans mt-1">
            <span>မဇ္ဈိမစံနှုန်းနှင့်အညီ ပြင်ဆင်ထားသော သတင်းစာမူ</span>
            {wasServedFromCache && (
              <>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <span className="text-emerald-700 font-semibold">Cached Result</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center bg-stone-100 border border-stone-200 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setActiveLayout('newspaper')}
              aria-pressed={activeLayout === 'newspaper'}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-sans font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeLayout === 'newspaper'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-stone-700 hover:text-stone-900'
              }`}
            >
              <Newspaper className="w-3.5 h-3.5 shrink-0" />
              <span>သတင်းစာပုံစံ</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveLayout('bento')}
              aria-pressed={activeLayout === 'bento'}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-sans font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeLayout === 'bento'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-stone-700 hover:text-stone-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span>ကတ်ပြားပုံစံ</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className={`min-h-[40px] text-xs font-sans font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${
              copied
                ? 'bg-emerald-700 text-white'
                : 'bg-stone-900 hover:bg-stone-800 text-white'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>ကူးယူပြီး</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span>စာမူကူးယူရန်</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Article + Metadata Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Editorial Article */}
        <div className="lg:col-span-8 space-y-5 min-w-0">
          {activeLayout === 'newspaper' ? (
            <article className="bg-[#FAF8F5] text-stone-900 border border-stone-200 rounded-2xl p-5 sm:p-8 select-text">
              {/* Editorial Masthead */}
              <div className="border-b-2 border-stone-900 pb-3 mb-6 text-center space-y-1">
                <p className="text-xs tracking-widest font-sans font-semibold text-stone-600 uppercase">
                  Mizzima Newsroom Dispatch · Editorial Copy
                </p>
                <div className="text-xl sm:text-2xl font-bold text-stone-950 font-serif">
                  မြန်မာသတင်းစာမူ အချော
                </div>
                <div className="flex justify-between items-center text-xs text-stone-600 font-sans border-t border-stone-200 pt-2 mt-2">
                  <span>Mizzima House Style</span>
                  <span className="tabular-nums">{mainScriptContent.length.toLocaleString()} chars</span>
                </div>
              </div>

              {singleSeoData?.optimizedTitle && (
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-950 leading-snug mb-5 pb-4 border-b border-stone-200">
                  {singleSeoData.optimizedTitle}
                </h3>
              )}

              <div className="space-y-5 max-w-prose">
                {paragraphs.map((p, idx) => {
                  const cleaned = cleanParagraphText(p);
                  if (idx === 0) {
                    return (
                      <p
                        key={idx}
                        className="myanmar-prose text-[16px] sm:text-[17px] font-medium text-stone-950 pb-4 border-b border-stone-200"
                      >
                        {cleaned}
                      </p>
                    );
                  }
                  return (
                    <p key={idx} className="myanmar-prose text-[15px] sm:text-[16px] text-stone-800">
                      {cleaned}
                    </p>
                  );
                })}
              </div>
            </article>
          ) : (
            <div className="space-y-4">
              {paragraphs.map((p, idx) => {
                const cleaned = cleanParagraphText(p);
                const header = getSectionHeader(p, idx, paragraphs.length);

                return (
                  <div
                    key={idx}
                    className="bg-stone-50/70 border border-stone-200 rounded-2xl overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-stone-200 bg-white">
                      <h4 className="font-serif text-sm font-bold text-stone-900">{header}</h4>
                      <span className="text-xs font-mono font-semibold text-stone-500 tabular-nums shrink-0">
                        Part {idx + 1} of {paragraphs.length}
                      </span>
                    </div>
                    <div className="p-5 sm:p-6">
                      <p className="myanmar-prose text-[15px] sm:text-[16px] text-stone-900 whitespace-pre-wrap max-w-prose">
                        {cleaned}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {additionalInfo && (
            <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm text-stone-700 font-sans whitespace-pre-wrap flex items-start gap-3">
              <Info className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                {additionalInfo.split('\n').map((line, index) => (
                  <p key={index}>{line}</p>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Metadata & Grounding Sources */}
        <aside className="lg:col-span-4 space-y-5 min-w-0">
          {category && (
            <div className="p-5 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
                <span className="text-xs font-sans font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>{UI_STRINGS_MY.CATEGORIZATION_LABEL}</span>
                </span>
                <span className="text-xs font-sans font-bold text-blue-800">{category}</span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600 font-sans tabular-nums">
                <span>
                  စာလုံးအရေအတွက် -{' '}
                  <strong className="text-stone-900">{mainScriptContent.length.toLocaleString()}</strong>
                </span>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <span>Mizzima Unicode</span>
              </div>
            </div>
          )}

          {singleSeoData && (
            <div className="p-5 bg-stone-50 border border-stone-200 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 border-b border-stone-200 pb-2.5">
                <TrendingUp className="w-4 h-4 text-emerald-700 shrink-0" />
                <h3 className="font-serif text-sm font-bold text-stone-900">SEO Optimizations</h3>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-xs font-sans font-semibold text-stone-600">
                    {UI_STRINGS_MY.SEO_TITLE_LABEL}
                  </span>
                  <div className="bg-white border border-stone-200 p-3 rounded-xl">
                    <p className="text-xs sm:text-sm text-stone-900 font-serif font-medium leading-relaxed">
                      {singleSeoData.optimizedTitle}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-sans font-semibold text-stone-600">
                    {UI_STRINGS_MY.SEO_META_DESCRIPTION_LABEL}
                  </span>
                  <div className="bg-white border border-stone-200 p-3 rounded-xl">
                    <p className="text-xs sm:text-sm text-stone-700 font-sans leading-relaxed">
                      "{singleSeoData.metaDescription}"
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-sans font-semibold text-stone-600">
                    {UI_STRINGS_MY.SEO_HASHTAGS_LABEL}
                  </span>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-sans">
                    {singleSeoData.hashtags.map((tag, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => navigator.clipboard.writeText(`#${tag.replace(/^#/, '')}`)}
                        title="ကူးယူရန်"
                        className="text-blue-700 hover:text-blue-900 hover:underline font-medium cursor-pointer"
                      >
                        #{tag.replace(/^#/, '')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {sources && sources.length > 0 && (
            <div className="p-5 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 border-b border-stone-200 pb-2.5">
                <Bookmark className="w-4 h-4 text-blue-700 shrink-0" />
                <h3 className="font-serif text-sm font-bold text-stone-900">
                  {UI_STRINGS_MY.SOURCES_HEADING}
                </h3>
              </div>

              <ul className="space-y-2.5 font-sans text-xs">
                {sources.map((source, index) =>
                  source.web && source.web.uri ? (
                    <li key={index} className="flex items-start gap-2">
                      <LinkIcon className="w-3.5 h-3.5 text-stone-400 mt-0.5 shrink-0" />
                      <a
                        href={source.web.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 hover:text-blue-900 hover:underline break-all font-medium transition-colors"
                        title={source.web.title || source.web.uri}
                      >
                        {source.web.title || source.web.uri}
                      </a>
                    </li>
                  ) : null
                )}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Report Statistics & Charts */}
      {((statistics && statistics.length > 0) || (chartData && chartData.length > 0)) && (
        <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 sm:p-6 space-y-6">
          <div className="flex items-start gap-3 border-b border-stone-200 pb-4">
            <BarChart3 className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif text-base sm:text-lg font-bold text-stone-900">
                ဆန်းစစ်ချက် ကိန်းဂဏန်းများနှင့် ဇယားများ (Statistical Analysis)
              </h3>
              <p className="text-xs text-stone-600 font-sans mt-0.5">
                အစီရင်ခံစာအပေါ် အခြေခံ၍ ထုတ်နုတ်ထားသော အဓိကကိန်းဂဏန်းများ
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {statistics && statistics.length > 0 && (
              <div className="lg:col-span-5 space-y-3">
                <h4 className="font-sans text-xs font-bold text-stone-700 uppercase tracking-wider">
                  ကောက်နုတ်ချက် ကိန်းဂဏန်းများ (Key Metrics)
                </h4>
                <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                  {statistics.map((stat, i) => (
                    <div
                      key={i}
                      className="p-3.5 bg-white border border-stone-200 rounded-xl space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-1.5">
                        <span className="font-sans text-xs font-semibold text-stone-800">
                          {stat.metric}
                        </span>
                        <span className="font-mono text-xs font-bold text-blue-700 tabular-nums shrink-0 select-all">
                          {stat.value}
                        </span>
                      </div>
                      <p className="font-sans text-xs text-stone-600 leading-relaxed select-text">
                        {stat.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {chartData && chartData.length > 0 && (
              <div
                className={`${
                  statistics && statistics.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
                } space-y-3 min-w-0`}
              >
                <h4 className="font-sans text-xs font-bold text-stone-700 uppercase tracking-wider">
                  အချက်အလက်ပြဇယား - {chartTitle || 'Visual Chart'}
                </h4>
                <div className="bg-white border border-stone-200 rounded-2xl p-4">
                  <div className="w-full h-72 sm:h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      {chartType === 'line' ? (
                        <LineChart data={chartData} margin={{ top: 15, right: 16, left: -10, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                          <XAxis dataKey="label" tick={{ fill: '#57534e', fontSize: 11 }} />
                          <YAxis tick={{ fill: '#57534e', fontSize: 11 }} />
                          <Tooltip
                            contentStyle={{
                              background: '#ffffff',
                              borderRadius: '12px',
                              border: '1px solid #e7e5e4',
                              fontSize: '12px',
                            }}
                          />
                          <Legend wrapperStyle={{ fontSize: '12px' }} />
                          <Line
                            type="monotone"
                            dataKey="value"
                            name="Value"
                            stroke="#2563eb"
                            strokeWidth={2.5}
                            activeDot={{ r: 6 }}
                          />
                        </LineChart>
                      ) : chartType === 'pie' ? (
                        <PieChart>
                          <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            labelLine={true}
                            label={({ label, percent }) => `${label} (${(percent * 100).toFixed(0)}%)`}
                            outerRadius={88}
                            fill="#2563eb"
                            dataKey="value"
                            nameKey="label"
                          >
                            {chartData.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              background: '#ffffff',
                              borderRadius: '12px',
                              border: '1px solid #e7e5e4',
                              fontSize: '12px',
                            }}
                          />
                          <Legend wrapperStyle={{ fontSize: '12px' }} />
                        </PieChart>
                      ) : (
                        <BarChart data={chartData} margin={{ top: 15, right: 16, left: -10, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                          <XAxis dataKey="label" tick={{ fill: '#57534e', fontSize: 11 }} />
                          <YAxis tick={{ fill: '#57534e', fontSize: 11 }} />
                          <Tooltip
                            contentStyle={{
                              background: '#ffffff',
                              borderRadius: '12px',
                              border: '1px solid #e7e5e4',
                              fontSize: '12px',
                            }}
                          />
                          <Legend wrapperStyle={{ fontSize: '12px' }} />
                          <Bar dataKey="value" name="Value" fill="#2563eb" radius={[5, 5, 0, 0]}>
                            {chartData.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      )}
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ScriptDisplay;
