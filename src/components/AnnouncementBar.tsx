interface AnnouncementBarProps {
  text: string;
}

export default function AnnouncementBar({ text }: AnnouncementBarProps) {
  if (!text.trim()) return null;

  return (
    <div className="bg-mang-brown text-mang-cream text-center px-5 py-2 text-xs font-medium tracking-[0.18em] uppercase">
      {text}
    </div>
  );
}
