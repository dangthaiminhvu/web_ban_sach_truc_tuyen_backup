// src/components/common/Blog/BlogCardGrid.tsx
import { Grid, Box } from "@mui/material";
import PostCard from "../PostCard/PostCard";
import type { Post } from "../../../types/Post";
import { format } from "date-fns";

type Props = {
  items: Post[];
  onPostClick: (slug: string) => void;
};

export default function BlogCardGrid({ items, onPostClick }: Props) {
  return (
    <Grid container spacing={4}>
      {items.map((post) => (
        <Grid key={post._id} size={{ xs: 12, sm: 6, md: 6 }}>
          <Box
            onClick={() => post.slug && onPostClick(post.slug)}
            sx={{
              cursor: post.slug ? "pointer" : "default",
              transition: "transform 0.2s",
              "&:hover": post.slug
                ? { transform: "translateY(-4px)" }
                : undefined,
            }}
          >
            <PostCard
              imageUrl={
                post.thumbnailUrl ||
                "https://via.placeholder.com/400x300.png?text=Post"
              }
              title={post.title}
              author={
                post.author?.lastName && post.author?.firstName
                  ? `${post.author.lastName} ${post.author.firstName}`
                  : post.author?.username ||
                    post.authorId?.userName ||
                    "Mùi Mực"
              }
              content={post.content}
              date={
                post.createdAt
                  ? format(new Date(post.createdAt), "dd/MM/yyyy")
                  : ""
              }
            />
          </Box>
        </Grid>
      ))}
    </Grid>
  );
}
