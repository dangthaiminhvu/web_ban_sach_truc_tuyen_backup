import React from "react";
import { Grid, Typography, Box, Divider } from "@mui/material";
import PostCard from "../../common/PostCard/PostCard";
import type { Post } from "../../../types/Post";
import Logo1 from "../../../assets/LOGO_DHXD.png";
import ScrollReveal from "../ScrollReveal/ScrollReveal";

interface HomePostsSectionProps {
  posts: Post[];
}

const HomePostsSection: React.FC<HomePostsSectionProps> = ({ posts }) => {
  if (posts.length === 0) return null;

  return (
    <Box sx={{ mt: 6, mb: 4 }}>
      <ScrollReveal>
        <Box sx={{ mb: 3, display: "flex", alignItems: "center", gap: 2 }}>
          <Typography
            variant="h5"
            fontWeight={700}
            sx={{ textTransform: "uppercase", color: "primary.main" }}
          >
            Tin tức & Đánh giá sách
          </Typography>
          <Divider
            sx={{ flex: 1, bgcolor: "primary.main", height: 2, opacity: 0.3 }}
          />
        </Box>
      </ScrollReveal>

      <Grid container spacing={2}>
        {posts.map((p) => (
          // 12 cột / 5 cái = 2.4 mỗi cái
          <Grid
            key={p._id}
            sx={{ width: "20%", flexBasis: "20%", maxWidth: "20%" }}
          >
            <ScrollReveal>
              {/* Bạn có thể thêm delay nhẹ cho từng cái nếu muốn, 
                   nhưng ở đây bọc ScrollReveal là đủ đẹp rồi */}
              <PostCard
                imageUrl={p.thumbnailUrl || Logo1}
                title={p.title}
                slug={p.slug}
                author={`${p.author.firstName} ${p.author.lastName}`}
                content={p.content || ""}
                date={new Date(p.createdAt ?? "").toLocaleDateString("vi-VN")}
              />
            </ScrollReveal>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default HomePostsSection;
