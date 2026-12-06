import React from 'react';
import DiffMatchPatch from 'diff-match-patch';
import { UI_STRINGS_MY } from '../constants';

interface ProofreadDiffViewProps {
  originalScript: string;
  proofreadScript: string;
}

type Diff = [number, string];

const ProofreadDiffView: React.FC<ProofreadDiffViewProps> = ({
  originalScript,
  proofreadScript,
}) => {
  const dmp = new DiffMatchPatch();
  const diffs: Diff[] = dmp.diff_main(originalScript, proofreadScript);
  dmp.diff_cleanupSemantic(diffs);

  const renderDiff = (part: Diff, type: 'original' | 'proofread') => {
    const op = part[0];
    const text = part[1];

    let style = 'bg-transparent';
    let decoration = '';

    if (type === 'original' && op === -1) {
      style = 'bg-red-100 text-red-900 px-0.5 rounded';
      decoration = 'line-through';
    } else if (type === 'proofread' && op === 1) {
      style = 'bg-emerald-100 text-emerald-900 px-0.5 rounded';
    } else if (op !== 0) {
      return null;
    }

    return <span className={`${style} ${decoration}`}>{text}</span>;
  };

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#1a1a1a] pb-3 border-b border-[#1a1a1a]/12">
        {UI_STRINGS_MY.PROOFREAD_COMPARISON_HEADING}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-2 flex flex-col">
          <h3 className="font-sans text-xs sm:text-sm font-semibold text-[#1a1a1a]/75">
            {UI_STRINGS_MY.ORIGINAL_SCRIPT_LABEL}
          </h3>
          <div className="myanmar-prose text-[15px] text-[#1a1a1a] whitespace-pre-wrap p-4 sm:p-5 bg-[#f9f7f3] border border-[#1a1a1a]/12 rounded-[12px] flex-1">
            {diffs.map((part, index) => (
              <React.Fragment key={index}>{renderDiff(part, 'original')}</React.Fragment>
            ))}
          </div>
        </div>

        <div className="space-y-2 flex flex-col">
          <h3 className="font-sans text-xs sm:text-sm font-semibold text-blue-800">
            {UI_STRINGS_MY.EDITED_SCRIPT_LABEL}
          </h3>
          <div className="myanmar-prose text-[15px] text-[#1a1a1a] whitespace-pre-wrap p-4 sm:p-5 bg-blue-50/40 border border-blue-200 rounded-[12px] flex-1">
            {diffs.map((part, index) => (
              <React.Fragment key={index}>{renderDiff(part, 'proofread')}</React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProofreadDiffView;