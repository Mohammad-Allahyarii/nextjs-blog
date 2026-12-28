import PostContent from "@/src/components/common/post-content";

type ArticleBodyProps = {
  source: string;
  cloudName: string | undefined;
};

export default function ArticleBody({ source, cloudName }: ArticleBodyProps) {
  // The wrapper carries the article font and size, so the max-w-article token
  // measures 66ch in the article typography. The published body matches the
  // editor writing surface without touching the shared PostContent defaults.
  return (
    <div className="mx-auto w-full min-w-0 max-w-article font-article text-body-article">
      <PostContent
        source={source}
        cloudName={cloudName}
        className="text-body-article"
      />
    </div>
  );
}
