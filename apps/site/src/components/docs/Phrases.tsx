import { Fragment } from 'react';

/** A title that only breaks at its comma or a written `\n`. */
export function Phrases({ text }: { text: string }) {
  // The heading face has no narrow middle dot: a list of Chinese words is set with 、
  const lines = text.replace(/(\p{Script=Han}) · (?=\p{Script=Han})/gu, '$1、').split('\n');
  return (
    <span className="phrases">
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {(line.match(/[^，、： ]+[，、：]?| /gu) ?? [line]).map((piece, j) => (piece === ' ' ? ' ' : <span key={j}>{piece}</span>))}
        </Fragment>
      ))}
    </span>
  );
}
