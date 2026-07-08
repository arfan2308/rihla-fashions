interface CMSPageRendererProps {
  content: string;
  className?: string;
}

export default function CMSPageRenderer({ content, className }: CMSPageRendererProps) {
  return (
    <div
      className={`prose dark:prose-invert prose-headings:font-display prose-headings:font-normal prose-a:text-primary prose-a:no-underline hover:prose-a:underline max-w-none ${className ?? ""}`}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
