// マイク録音（MediaRecorder）と音声認識（対応ブラウザのみ）
export const micAvailable = () => typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
type SR = { new (): { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null } };
const SRClass = (): SR | null => (typeof window === 'undefined' ? null : (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition ?? null);
export const recognitionAvailable = () => !!SRClass();

export interface Recording { stop(): Promise<{ url: string | null; transcript: string }> }
export async function startRecording(onInterim?: (t: string) => void): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const chunks: Blob[] = [];
  const mr = new MediaRecorder(stream);
  mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  mr.start();
  let transcript = '';
  let rec: InstanceType<SR> | null = null;
  const C = SRClass();
  if (C) {
    try {
      rec = new C(); rec.lang = 'en-GB'; rec.interimResults = true; rec.continuous = true;
      rec.onresult = (e: any) => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + ' '; transcript = t.trim(); onInterim?.(transcript); };
      rec.onerror = () => {}; rec.start();
    } catch { rec = null; }
  }
  return {
    stop: () => new Promise((res) => {
      mr.onstop = () => { stream.getTracks().forEach((t) => t.stop()); res({ url: chunks.length ? URL.createObjectURL(new Blob(chunks, { type: mr.mimeType })) : null, transcript }); };
      try { rec?.stop(); } catch { /* noop */ }
      mr.stop();
    }),
  };
}
