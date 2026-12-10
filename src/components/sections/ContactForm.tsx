'use client';
import { useState } from 'react';
import styles from './Contact.module.css';

// 送信は Web3Forms（無料・月 250 件）。キーは公開してよい種類のもの
const KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
const API = 'https://api.web3forms.com/submit';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>('idle');
  if (!KEY) return null;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus('sending');
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: KEY, subject: `ポートフォリオからのお問い合わせ（${data.name}）`, from_name: 'Portfolio', ...data }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error('failed');
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className={styles.card} data-testid="contact-card">
        <p className={`jp ${styles.done}`} role="status">送信しました。ありがとうございます。<br />内容を確認して、メールでお返事します。</p>
      </div>
    );
  }

  return (
    <div className={styles.card} data-testid="contact-card">
    <h3 className={`jp ${styles.formTitle}`}>お問い合わせフォーム</h3>
    <form className={styles.form} onSubmit={submit}>
      <label className={styles.field}>
        <span>お名前</span>
        <input name="name" required autoComplete="name" />
      </label>
      <label className={styles.field}>
        <span>メールアドレス</span>
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label className={styles.field}>
        <span>お問い合わせ内容</span>
        <textarea name="message" required rows={5} />
      </label>
      {/* 迷惑メール対策（人には見えない欄。入っていたら Web3Forms が弾く） */}
      <input type="checkbox" name="botcheck" className={styles.bot} tabIndex={-1} autoComplete="off" aria-hidden />
      {status === 'error' && (
        <p className={`jp ${styles.err}`} role="alert">
          送信できませんでした。お手数ですが <a href={`mailto:${email}`}>{email}</a> までメールでご連絡ください。
        </p>
      )}
      <button type="submit" className={styles.send} disabled={status === 'sending'} data-cursor="big" data-cursor-label="SAY HI">
        {status === 'sending' ? '送信中…' : '送信する'}
      </button>
    </form>
    </div>
  );
}
