import { ChatWindow } from '@/components/chat/chat-window';

export default function Home() {
  return (
    <main className="flex h-dvh min-h-0 items-center justify-center bg-zinc-100 p-3 sm:p-6">
      <ChatWindow />
    </main>
  );
}
