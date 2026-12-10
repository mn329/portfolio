import styles from './WorkGag.module.css';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** 作品ごとの小さな hover 演出。対応する slug がなければ何も出さない（CMS で足した作品など） */
const GAGS: Record<string, () => React.ReactNode> = {
  // 星がまたたく
  nostargia: () => range(6).map((i) => <i key={i} className={styles.star} style={{ '--i': i } as React.CSSProperties}>✦</i>),
  // フットサルボールが跳ねて転がる
  forest: () => <i className={styles.ball} />,
  // チケットの半券が切れる
  recolle: () => (
    <span className={styles.ticket}>
      <i className={styles.body}>ADMIT ONE</i>
      <i className={styles.stub}>No.03</i>
    </span>
  ),
  // 泡が上がる
  beercheers: () => range(8).map((i) => <i key={i} className={styles.bubble} style={{ '--i': i } as React.CSSProperties} />),
};

export function WorkGag({ slug }: { slug: string }) {
  const gag = GAGS[slug];
  if (!gag) return null;
  return <span className={styles.gag} data-gag={slug} aria-hidden>{gag()}</span>;
}
