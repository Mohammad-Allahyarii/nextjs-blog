import PostContent from "@/src/components/common/post-content";

type ArticleBodyProps = {
  source: string;
  cloudName: string | undefined;
};

export default function ArticleBody({ source, cloudName }: ArticleBodyProps) {
  return (
    <div className="mx-auto w-full max-w-reading">
      <PostContent source={source} cloudName={cloudName} />
    </div>
  );
}
